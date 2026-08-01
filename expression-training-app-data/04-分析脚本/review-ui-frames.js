const { chromium } = require('playwright');

const videoUrl = 'http://127.0.0.1:8765/4525a8a1d81324ee9a65681533e0b946.mp4';
const outputDir = 'C:/Users/24358/Documents/Codex/2026-08-01/ce5thbknqdwp2st/work/ui-review';

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  });
  const page = await browser.newPage({ viewport: { width: 544, height: 816 } });
  await page.setContent(`
    <html>
      <body style="margin:0;background:#111;overflow:hidden">
        <video id="v" muted playsinline style="display:block;width:544px;height:816px" src="${videoUrl}"></video>
      </body>
    </html>
  `);
  await page.waitForFunction(() => document.querySelector('video')?.readyState >= 1, { timeout: 10000 });
  const info = await page.locator('video').evaluate(async (video) => {
    video.playbackRate = 4;
    await video.play();
    return { duration: video.duration, width: video.videoWidth, height: video.videoHeight };
  });
  console.log(JSON.stringify(info));

  for (let index = 0; index < 100; index += 1) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    const state = await page.locator('video').evaluate((video) => ({
      currentTime: video.currentTime,
      ended: video.ended,
    }));
    await page.locator('video').screenshot({
      path: `${outputDir}/ui-${String(index).padStart(3, '0')}-${state.currentTime.toFixed(1)}.png`,
    });
    console.log(JSON.stringify({ index, ...state }));
    if (state.ended) break;
  }

  await browser.close();
})();
