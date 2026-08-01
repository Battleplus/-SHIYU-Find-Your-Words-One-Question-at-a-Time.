const { chromium } = require('playwright');

const videoUrl = 'http://127.0.0.1:8765/4525a8a1d81324ee9a65681533e0b946.mp4';
const outputDir = 'C:/Users/24358/Documents/Codex/2026-08-01/ce5thbknqdwp2st/work';

(async () => {
  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  });
  const page = await browser.newPage({ viewport: { width: 430, height: 932 } });
  await page.setContent(`
    <html>
      <body style="margin:0;background:#111">
        <video id="v" style="width:100%;height:100%;object-fit:contain" src="${videoUrl}"></video>
      </body>
    </html>
  `);

  await page.waitForFunction(() => {
    const video = document.querySelector('video');
    return video && (video.readyState >= 1 || video.error);
  }, { timeout: 10000 }).catch(() => {});
  const info = await page.locator('video').evaluate((video) => ({
    duration: video.duration,
    width: video.videoWidth,
    height: video.videoHeight,
    readyState: video.readyState,
    error: video.error?.message,
    code: video.error?.code,
    networkState: video.networkState,
  }));
  console.log(JSON.stringify(info));

  if (!info.duration) {
    await browser.close();
    return;
  }

  const interval = Math.max(1, info.duration / 30);
  const timestamps = Array.from({ length: 31 }, (_, index) => Math.min(info.duration - 0.05, index * interval));

  for (let index = 0; index < timestamps.length; index += 1) {
    const time = timestamps[index];
    const seekInfo = await page.locator('video').evaluate((video, seekTime) => new Promise((resolve) => {
      const finish = () => resolve({ currentTime: video.currentTime, readyState: video.readyState });
      video.addEventListener('seeked', finish, { once: true });
      video.currentTime = seekTime;
      setTimeout(finish, 5000);
    }), time);
    console.log(JSON.stringify({ index, time, seekInfo }));
    await page.locator('video').evaluate((video) => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await page.screenshot({ path: `${outputDir}/frame-${String(index).padStart(2, '0')}-${time.toFixed(1)}.png` });
  }

  await browser.close();
})();
