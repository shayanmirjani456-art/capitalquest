const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const FILE = process.env.CQF || 'index.html';
const PORT = 8142;
const OUT = path.join(ROOT, 'tests', '.out');
if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const p = path.join(ROOT, u === '/' ? FILE : u);
  fs.readFile(p, (e, buf) => {
    if (e) { res.writeHead(404); res.end('nf'); return; }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(buf);
  });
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
  await page.click('#goRegister');
  await page.waitForTimeout(350);
  await page.fill('#rgUser', 'Nova');
  await page.fill('#rgMail', 'nova@example.com');
  await page.fill('#rgPass', 'secret123');
  await page.evaluate(() => document.querySelector('#rgUser').closest('form').requestSubmit());
  await page.waitForSelector('.answer-input', { timeout: 30000 });
  await page.waitForTimeout(2400);

  // game room
  await page.evaluate(() => window.CQGame.openRoom());
  await page.waitForTimeout(2200);
  const room = await page.evaluate(() => ({
    view: window.CQGame.state().view,
    sections: [...document.querySelectorAll('.cq-room-section-title > div > span')].map(s => s.textContent.trim()),
    cards: document.querySelectorAll('[data-cq-play]').length,
    hasWord: !!document.getElementById('cqWordForge'),
    dir: document.documentElement.dir
  }));
  console.log('ROOM', JSON.stringify(room));
  await page.screenshot({ path: path.join(OUT, 'room-light.png'), fullPage: false });

  // word forge
  const started = await page.evaluate(() => {
    const b = document.querySelector('[data-cq-word="start"]');
    if (b) { b.click(); return true; } return false;
  });
  await page.waitForTimeout(900);
  console.log('word forge started', started, await page.evaluate(() => window.CQGame.state().view));
  await page.screenshot({ path: path.join(OUT, 'wordforge-light.png') });

  // play through to result screen
  await page.evaluate(() => {
    document.querySelector('[data-cq-root="ge"]').click();
    document.querySelector('[data-cq-root="graphein"]').click();
    document.querySelector('[data-cq-word="check"]').click();
  });
  await page.waitForTimeout(600);
  const answers = [['geology', 'ge'], ['geometry', 'ge'], ['photography', 'graphy'], ['biography', 'graphy'], ['cartography', 'graphy']];
  for (const [word, pick] of answers) {
    await page.evaluate(([word, pick]) => {
      const idx = [...document.querySelectorAll('.cq-wf-family-word b')].findIndex(b => b.textContent.trim() === word);
      const btn = document.querySelector('[data-cq-word="family"][data-cq-index="' + idx + '"][data-cq-pick="' + pick + '"]');
      if (btn) btn.click();
    }, [word, pick]);
    await page.waitForTimeout(260);
  }
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, 'wordforge-stage3.png') });
  // quiz: answer all three
  const opts = await page.evaluate(() => document.querySelectorAll('[data-cq-answer]').length);
  for (let q = 0; q < 3; q++) {
    for (let i = 0; i < 3; i++) {
      const ok = await page.evaluate((i) => {
        const btn = document.querySelector('[data-cq-answer="' + i + '"]');
        if (btn) { btn.click(); return true; } return false;
      }, i);
      await page.waitForTimeout(320);
      if (!ok) break;
      const done = await page.evaluate(() => !document.querySelector('[data-cq-answer="0"]'));
      if (done) break;
    }
  }
  await page.waitForTimeout(800);
  const fin = await page.evaluate(() => ({
    done: window.CQGame.state().wordForge && window.CQGame.state().wordForge.done,
    score: window.CQGame.state().wordForge && window.CQGame.state().wordForge.score,
    hasResult: !!document.querySelector('.cq-wf-result'),
    hasRecap: !!document.querySelector('.cq-wf-recap')
  }));
  console.log('FINAL', JSON.stringify(fin), 'quiz opts', opts);
  await page.screenshot({ path: path.join(OUT, 'wordforge-result.png') });

  console.log('ERRORS', errs.length, JSON.stringify(errs.slice(0, 5)));
  await browser.close();
  server.close();
})().catch(e => { console.error('FATAL', e.message); server.close(); process.exit(1); });
