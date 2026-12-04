// Проверка собранного веб-клиента: на каждом языке страница не запрашивает fallback-шрифты Noto
// (их нет в сборке: каждый запрос - 404, а notosanssc весит 10 МБ). Причина прошлой ошибки - незарегистрированное
// семейство шрифта в тексте с кириллицей (scripts/brand-workdesk.mjs, п. 4).
//   node tools/font-check.mjs http://127.0.0.1:8099/web/
import { chromium } from 'playwright';
const url = process.argv[2] || 'http://127.0.0.1:8099/web/';
let bad = 0;
// заодно подпись «исходный код» (AGPL-3.0) - на языке интерфейса
const SOURCE = { 'ru-RU': 'Исходный код (AGPL-3.0)', 'en-US': 'Source code (AGPL-3.0)', 'kk-KZ': 'Бастапқы код (AGPL-3.0)', 'uk-UA': 'Source code (AGPL-3.0)' };
for (const locale of Object.keys(SOURCE)) {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await (await browser.newContext({ locale, viewport: { width: 1280, height: 800 } })).newPage();
  const noto = [];
  page.on('request', (r) => { if (/\/fonts\/noto/.test(r.url())) noto.push(r.url().replace(/^.*\/fonts\//, '')); });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(15000);
  const flutter = await page.evaluate(() => !!document.querySelector('flutter-view, flt-glass-pane'));
  const label = await page.evaluate(() => document.getElementById('rd-source')?.textContent ?? '');
  await page.screenshot({ path: `font-check-${locale}.png` });
  await browser.close();
  const uniq = [...new Set(noto)];
  console.log(`${locale}: Flutter ${flutter ? 'запущен' : 'НЕ запущен'}, запросов Noto: ${noto.length}${uniq.length ? ' ' + uniq.join(', ') : ''}, подпись «${label}»`);
  if (!flutter || noto.length || label !== SOURCE[locale]) bad++;
}
process.exit(bad ? 1 : 0);
