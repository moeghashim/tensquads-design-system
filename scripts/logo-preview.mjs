// The brand preview sheet of the doorway logo. Run: node scripts/logo-preview.mjs
import { chromium } from "playwright";
import { appIconSvg, faviconSvg, logoSvg, wordmarkSvg } from "./logo.mjs";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1800, height: 1110 } });
const box = (area, background, content) =>
	`<div style="grid-area:${area};background:${background};border-radius:28px;display:flex;align-items:center;justify-content:center;gap:40px">${content}</div>`;
await page.setContent(`<body style="margin:0;background:#ede4db;display:grid;box-sizing:border-box;height:1110px;padding:42px;gap:24px;grid-template:550fr 364fr / 822fr 390fr 456fr;grid-template-areas:'a a a' 'b c d'">
${box("a", "#151515", wordmarkSvg({ width: 1100, dark: true }))}
${box("b", "#fff8f1", wordmarkSvg({ width: 620 }))}
${box("c", "#e9806a", logoSvg({ size: 170, variant: "mono" }))}
${box("d", "#fff8f1", appIconSvg({ size: 160 }) + faviconSvg({ size: 32 }) + faviconSvg({ size: 16 }))}
</body>`);
await page.screenshot({ path: "logo/previews/tensquads-doorway-preview.png" });
await browser.close();
