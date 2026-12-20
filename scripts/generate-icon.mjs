// 将网页的同一份矢量标识按 Windows 图标尺寸渲染并封装成 ICO。
import { readFile, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const svg = await readFile(new URL('../frontend/src/assets/hot100.svg', import.meta.url));
const sizes = [16, 20, 24, 32, 40, 48, 64, 96, 128, 256];
const browser = await chromium.launch({
  channel: process.env.LC100_BROWSER || (process.platform === 'win32' ? 'msedge' : 'chrome'),
});
const frames = [];
try {
  const page = await browser.newPage();
  await page.setContent(`<style>body{margin:0}img{display:block;width:100vw;height:100vh}</style>
    <img src="data:image/svg+xml;base64,${svg.toString('base64')}">`);
  for (const size of sizes) {
    await page.setViewportSize({ width: size, height: size });
    frames.push(await page.screenshot({ omitBackground: true }));
  }
} finally {
  await browser.close();
}

// ICONDIR 后是每个 PNG 的 16 字节索引，宽高为 0 表示 256 像素。
const header = Buffer.alloc(6 + sizes.length * 16);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
for (const [i, size] of sizes.entries()) {
  const entry = header.subarray(6 + i * 16);
  entry[0] = entry[1] = size === 256 ? 0 : size;
  entry.writeUInt16LE(1, 4);
  entry.writeUInt16LE(32, 6);
  entry.writeUInt32LE(frames[i].length, 8);
  entry.writeUInt32LE(offset, 12);
  offset += frames[i].length;
}
await writeFile(new URL('../desktop/lc100.ico', import.meta.url), Buffer.concat([header, ...frames]));
