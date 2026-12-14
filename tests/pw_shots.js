const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const FILE = process.env.CQF || 'index.html';
const OUT = path.join(ROOT, 'docs', 'screenshots');
const PORT = 8150;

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

const shot = (page, name) => page.screenshot({ path: path.join(OUT, name), type: 'jpeg', quality: 82 });

async function signIn(page) {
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
}

async function freezeDeck(page, pct) {
  await page.evaluate((pct) => {
    document.body.classList.remove('cq-ready');
    const l = document.getElementById('cqGeoLoader');
    l.setAttribute('aria-hidden', 'false');
    l.style.visibility = 'visible';
    l.style.opacity = '1';
    const p = document.getElementById('cqLoaderProgress');
    const pc = document.getElementById('cqLoaderPercent');
    const st = document.getElementById('cqLoaderStage');
    const sd = document.getElementById('cqLoaderStatus');
    const step = document.getElementById('cqLoaderStep');
    const fa = document.documentElement.lang === 'fa';
    const faNum = s => String(s).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
    if (p) p.style.width = pct + '%';
    if (pc) pc.textContent = fa ? faNum(pct) + '٪' : pct + '%';
    if (st) st.textContent = fa ? 'داده‌های محلی' : 'LOCAL ATLAS';
    if (sd) sd.textContent = fa ? 'هماهنگ‌سازی مسیرها و داده‌های نقشه' : 'Synchronising routes and map data';
    if (step) step.textContent = fa ? '۰۲' : '02';
    document.querySelectorAll('#cqGeoLoader *').forEach(el => {
      el.style.animationPlayState = 'paused';
      el.style.animationDelay = '0s';
      el.style.animationDuration = '0.001s';
    });
  }, pct);
  await page.waitForTimeout(650);
}

(async () => {
  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  const browser = await chromium.launch();

  // ---- desktop frames ----
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));

  await page.goto(`http://127.0.0.1:${PORT}/${FILE}`, { waitUntil: 'load' });
  await page.waitForSelector('#goRegister', { timeout: 20000 });
  await page.waitForTimeout(600);
  await shot(page, '01-sign-in-light.jpg');
  await signIn(page);

  // first stop card (fresh device, before answering)
  await shot(page, '05-first-stop-japan.jpg');

  // deck light
  await freezeDeck(page, 62);
  await shot(page, '02-loader-light.jpg');

  // deck dark
  await page.evaluate(() => { const b = document.querySelector('#topTheme'); if (b) b.click(); });
  await page.waitForTimeout(500);
  await freezeDeck(page, 62);
  await shot(page, '03-loader-dark.jpg');

  // game room (dark)
  await page.evaluate(() => { document.body.classList.add('cq-ready'); window.CQGame.openRoom(); });
  await page.waitForTimeout(2200);
  await shot(page, '07-game-room-dark.jpg');

  // word forge (dark)
  await page.evaluate(() => { const b = document.querySelector('[data-cq-word="start"]'); if (b) b.click(); });
  await page.waitForTimeout(900);
  await shot(page, '08-word-forge.jpg');

  // back to light for the room shot
  await page.evaluate(() => { const b = document.querySelector('#topTheme'); if (b) b.click(); });
  await page.waitForTimeout(500);
  await shot(page, '06-game-room-light.jpg');

  // persian deck
  await page.evaluate(() => { const b = document.querySelector('#topLang'); if (b) b.click(); });
  await page.waitForTimeout(500);
  await page.evaluate(() => {
    const all = [...document.querySelectorAll('button, [role="menuitem"], li')];
    const fa = all.find(e => /پارسی|Persian|fa/i.test(e.textContent || ''));
    if (fa) fa.click();
  });
  await page.waitForTimeout(900);
  const langNow = await page.evaluate(() => document.documentElement.lang);
  await freezeDeck(page, 62);
  await shot(page, '04-loader-persian.jpg');
  console.log('persian shot lang:', langNow);

  await ctx.close();

  // ---- mobile frames ----
  const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const mp = await mctx.newPage();
  await mp.goto(`http://127.0.0.1:${PORT}/${FILE}`, { waitUntil: 'load' });
  await mp.waitForSelector('#goRegister', { timeout: 20000 });
  await mp.click('#goRegister');
  await mp.waitForTimeout(350);
  await mp.fill('#rgUser', 'Nova');
  await mp.fill('#rgMail', 'nova@example.com');
  await mp.fill('#rgPass', 'secret123');
  await mp.evaluate(() => document.querySelector('#rgUser').closest('form').requestSubmit());
  await mp.waitForSelector('.answer-input', { timeout: 30000 });
  await mp.waitForTimeout(2600);
  await shot(mp, '09-mobile-first-stop.jpg');
  await freezeDeck(mp, 62);
  await shot(mp, '10-mobile-loader.jpg');
  await mctx.close();

  console.log('ERRORS', errs.length, JSON.stringify(errs.slice(0, 3)));
  await browser.close();
  server.close();
})().catch(e => { console.error('FATAL', e.message); server.close(); process.exit(1); });
