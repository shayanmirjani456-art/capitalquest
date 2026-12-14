const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const FILE = process.env.CQF || 'index.html';
const PORT = 8141;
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

async function signIn(page, lang, theme) {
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
  if (theme === 'dark') {
    await page.evaluate(() => { const b = document.querySelector('#topTheme'); if (b) b.click(); });
    await page.waitForTimeout(300);
  }
  if (lang === 'fa') {
    await page.evaluate(() => { const b = document.querySelector('.lm-btn'); if (b) b.click(); });
    await page.waitForTimeout(300);
    await page.evaluate(() => {
      const els = document.querySelectorAll('[data-lang="fa"], [data-cq-lang-set="fa"], .lm-opt');
      for (const e of els) { if ((e.getAttribute('data-lang') || e.textContent || '').includes('fa') || /پارسی/.test(e.textContent)) { e.click(); return; } }
      const all = document.querySelectorAll('.lang-menu button');
      if (all[1]) all[1].click();
    });
    await page.waitForTimeout(700);
  }
}

async function freezeDeck(page, pctMode) {
  await page.evaluate((pctMode) => {
    document.body.classList.remove('cq-ready');
    const l = document.getElementById('cqGeoLoader');
    l.setAttribute('aria-hidden', 'false');
    l.style.visibility = 'visible';
    l.style.opacity = '1';
    l.style.pointerEvents = 'auto';
    // pin a mid-progress frame so the still capture shows the deck working
    const p = document.getElementById('cqLoaderProgress');
    const pc = document.getElementById('cqLoaderPercent');
    const st = document.getElementById('cqLoaderStage');
    const sd = document.getElementById('cqLoaderStatus');
    const step = document.getElementById('cqLoaderStep');
    const fa = document.documentElement.lang === 'fa';
    if (p) p.style.width = pctMode + '%';
    if (pc) pc.textContent = fa ? String(pctMode).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]) + '٪' : pctMode + '%';
    if (st) st.textContent = fa ? 'بارگذاری نقشه' : 'MAP GEOMETRY';
    if (sd) sd.textContent = fa ? 'در حال چیدن خطوط ساحلی و مرزها' : 'Tracing coastlines and borders';
    if (step) step.textContent = fa ? '۰۲' : '02';
    // kill entrance animations so the still is fully composed
    document.querySelectorAll('#cqGeoLoader *').forEach(el => {
      el.style.animationPlayState = 'paused';
      el.style.animationDelay = '0s';
      el.style.animationDuration = '0.001s';
    });
  }, pctMode);
  await page.waitForTimeout(700);
}

(async () => {
  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  const browser = await chromium.launch();

  const cases = [
    ['deck-en', { width: 1440, height: 900 }, 'en', 'light', 62],
    ['deck-dark', { width: 1440, height: 900 }, 'en', 'dark', 62],
    ['deck-fa', { width: 1440, height: 900 }, 'fa', 'light', 62],
    ['deck-mob', { width: 390, height: 844 }, 'en', 'light', 62]
  ];

  for (const [tag, vp, lang, theme, pct] of cases) {
    const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: vp.width < 500 ? 2 : 1 });
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', e => errs.push(e.message));
    await signIn(page, lang, theme);
    await freezeDeck(page, pct);
    await page.screenshot({ path: path.join(OUT, `${tag}.png`) });
    const meta = await page.evaluate(() => ({
      lang: document.documentElement.lang,
      theme: document.documentElement.dataset.theme,
      pct: (document.getElementById('cqLoaderPercent') || {}).textContent,
      stage: (document.getElementById('cqLoaderStage') || {}).textContent,
      overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
      title: (document.querySelector('.cqboot-title') || {}).textContent
    }));
    console.log(tag, JSON.stringify(meta), 'errors', errs.length);
    await ctx.close();
  }

  await browser.close();
  server.close();
})().catch(e => { console.error('FATAL', e.message); server.close(); process.exit(1); });
