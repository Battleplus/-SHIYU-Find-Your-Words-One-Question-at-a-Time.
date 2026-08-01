const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const inputDir = 'C:/Users/24358/Documents/Codex/2026-08-01/ce5thbknqdwp2st/work/ui-review';
const outputDir = 'C:/Users/24358/Documents/Codex/2026-08-01/ce5thbknqdwp2st/work/ui-sheets';
const columns = 5;
const rows = 4;
const thumbWidth = 190;
const thumbHeight = 285;
const labelHeight = 24;
const gap = 8;

(async () => {
  fs.mkdirSync(outputDir, { recursive: true });
  const files = fs.readdirSync(inputDir).filter((file) => file.endsWith('.png')).sort();
  const pageSize = columns * rows;

  for (let pageIndex = 0; pageIndex < Math.ceil(files.length / pageSize); pageIndex += 1) {
    const pageFiles = files.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);
    const width = columns * (thumbWidth + gap) + gap;
    const height = rows * (thumbHeight + labelHeight + gap) + gap;
    const composites = [];

    for (let index = 0; index < pageFiles.length; index += 1) {
      const file = pageFiles[index];
      const x = gap + (index % columns) * (thumbWidth + gap);
      const y = gap + Math.floor(index / columns) * (thumbHeight + labelHeight + gap);
      const image = await sharp(path.join(inputDir, file)).resize(thumbWidth, thumbHeight).png().toBuffer();
      const label = Buffer.from(`<svg width="${thumbWidth}" height="${labelHeight}"><rect width="100%" height="100%" fill="#111827"/><text x="8" y="17" font-size="13" font-family="Arial" fill="#ffffff">${file.replace('.png', '')}</text></svg>`);
      composites.push({ input: image, left: x, top: y });
      composites.push({ input: label, left: x, top: y + thumbHeight });
    }

    await sharp({ create: { width, height, channels: 3, background: '#dfe3e8' } })
      .composite(composites)
      .png()
      .toFile(path.join(outputDir, `sheet-${String(pageIndex).padStart(2, '0')}.png`));
  }
})();
