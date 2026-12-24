// Renders static/og.png (needs Playwright with Chromium): node scripts/og.mjs
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');

const font = (name) => readFileSync(new URL(`../node_modules/@fontsource-variable/${name}/files/${name}-latin-wght-normal.woff2`, import.meta.url)).toString('base64');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(`<style>
@font-face{font-family:G;src:url(data:font/woff2;base64,${font('geist')});font-weight:100 900}
@font-face{font-family:M;src:url(data:font/woff2;base64,${font('geist-mono')});font-weight:100 900}
*{margin:0;box-sizing:border-box}body{background:#000;color:#fff;font-family:G;height:630px;padding:76px 80px;position:relative}
h1{font:500 138px/.95 M;letter-spacing:-.075em}i{font-style:normal;color:#ff6cb5}p{font-size:34px;color:#a1a1a1;margin-top:36px}
div{position:absolute;left:80px;right:80px;bottom:76px;display:grid;grid-template-columns:repeat(3,1fr);gap:16px;font:500 24px M}
b{padding:16px 20px;border:2px solid;font-weight:500}</style>
<h1><i>'</i>use<br>cheatsheet<i>'</i></h1><p>An unofficial Next.js 16 cheat sheet</p>
<div><b style="color:#58a6ff;background:#06182f">Static</b><b style="color:#ff6cb5;background:#2d0a1c">Cached</b><b style="color:#f9b43a;background:#281a02;border-style:dashed">Dynamic</b></div>`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: new URL('../static/og.png', import.meta.url).pathname });
await browser.close();
