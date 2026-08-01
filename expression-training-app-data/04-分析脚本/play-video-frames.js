const { chromium } = require('playwright');
const videoUrl = 'http://127.0.0.1:8765/4525a8a1d81324ee9a65681533e0b946.mp4';
const outputDir = 'C:/Users/24358/Documents/Codex/2026-08-01/ce5thbknqdwp2st/work/play';

(async () => {
  const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe' });
  const page = await browser.newPage({ viewport: { width: 430, height: 932 } });
  await page.setContent(`<html><body style="margin:0;background:#111"><video id="v" autoplay muted playsinline style="width:100%;height:100%;object-fit:contain" src="${videoUrl}"></video></body></html>`);
  await page.waitForFunction(() => document.querySelector('video')?.readyState >= 1, { timeout: 10000 });
  await page.locator('video').evaluate((video) => video.play());
  for (let index = 0; index < 36; index += 1) {
    await new Promise((resolve) => setTimeout(resolve, 10000));
    const state = await page.locator('video').evaluate((video) => ({ currentTime: video.currentTime, paused: video.paused, ended: video.ended }));
    console.log(JSON.stringify({ index, state }));
    await page.screenshot({ path: `${outputDir}/frame-${String(index).padStart(2, '0')}-${state.currentTime.toFixed(1)}.png` });
    if (state.ended) break;
  }
  await browser.close();
})();
