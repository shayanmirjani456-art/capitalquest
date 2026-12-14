const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const FILE = process.env.CQF || 'index.html';
const PORT = 8144;

const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const p = path.join(ROOT, u === '/' ? FILE : u);
  fs.readFile(p, (e, buf) => {
    if (e) { res.writeHead(404); res.end('nf'); return; }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(buf);
  });
});

const read = (page) => page.evaluate(() => {
  const q = document.getElementById('quiz');
  return {
    prompt: (q && q.querySelector('.prompt-value') || {}).textContent || '',
    chip: !!(q && q.querySelector('.cq-firststop')),
    key: localStorage.getItem('capitals-pro:firstStop:v2')
  };
});

(async () => {
  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errs.push('c:' + m.text()); });

  await page.goto(`http://127.0.0.1:${PORT}/${FILE}`, { waitUntil: 'load' });
  await page.waitForSelector('#goRegister', { timeout: 20000 });
  const beforeReg = await read(page);
  console.log('BEFORE REGISTER (gate)', JSON.stringify(beforeReg));

  await page.click('#goRegister');
  await page.waitForTimeout(350);
  await page.fill('#rgUser', 'Nova');
  await page.fill('#rgMail', 'nova@example.com');
  await page.fill('#rgPass', 'secret123');
  await page.evaluate(() => document.querySelector('#rgUser').closest('form').requestSubmit());
  await page.waitForSelector('.answer-input', { timeout: 30000 });
  await page.waitForTimeout(2500);
  const first = await read(page);
  console.log('AFTER REGISTER (1st card)', JSON.stringify(first));

  // do NOT answer. hit Restart
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button')].find(x => /Restart/i.test(x.textContent));
    if (b) b.click();
  });
  await page.waitForTimeout(1200);
  console.log('AFTER RESTART (no answer)', JSON.stringify(await read(page)));

  // reload repeatedly without ever answering
  const draws = [];
  for (let i = 0; i < 8; i++) {
    await page.reload({ waitUntil: 'load' });
    await page.waitForSelector('.answer-input', { timeout: 30000 });
    await page.waitForTimeout(1300);
    draws.push(await read(page));
  }
  console.log('8 RELOADS (never answered):', draws.map(d => d.prompt).join(', '));
  console.log('japan count', draws.filter(d => /Japan/.test(d.prompt)).length, '| chips', draws.filter(d => d.chip).length);

  // fresh device check
  const ctx2 = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const p2 = await ctx2.newPage();
  await p2.goto(`http://127.0.0.1:${PORT}/${FILE}`, { waitUntil: 'load' });
  await p2.waitForSelector('#goRegister', { timeout: 20000 });
  await p2.click('#goRegister');
  await p2.waitForTimeout(350);
  await p2.fill('#rgUser', 'Kian');
  await p2.fill('#rgMail', 'k@e.com');
  await p2.fill('#rgPass', 'secret123');
  await p2.evaluate(() => document.querySelector('#rgUser').closest('form').requestSubmit());
  await p2.waitForSelector('.answer-input', { timeout: 30000 });
  await p2.waitForTimeout(2500);
  const fresh = await p2.evaluate(() => {
    const q = document.getElementById('quiz');
    return { prompt: (q.querySelector('.prompt-value') || {}).textContent, chip: !!q.querySelector('.cq-firststop'), key: localStorage.getItem('capitals-pro:firstStop:v2') };
  });
  console.log('FRESH DEVICE 1st card', JSON.stringify(fresh));
  await p2.reload({ waitUntil: 'load' });
  await p2.waitForSelector('.answer-input', { timeout: 30000 });
  await p2.waitForTimeout(1300);
  const fresh2 = await p2.evaluate(() => {
    const q = document.getElementById('quiz');
    return { prompt: (q.querySelector('.prompt-value') || {}).textContent, chip: !!q.querySelector('.cq-firststop') };
  });
  console.log('FRESH DEVICE reload', JSON.stringify(fresh2));

  console.log('ERRORS', errs.length, JSON.stringify(errs.slice(0, 4)));
  await browser.close();
  server.close();
})().catch(e => { console.error('FATAL', e.message); server.close(); process.exit(1); });
