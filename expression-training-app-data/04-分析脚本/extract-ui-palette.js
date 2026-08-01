const sharp = require('sharp');
const path = require('path');

const dir = 'C:/Users/24358/Documents/Codex/2026-08-01/ce5thbknqdwp2st/work/ui-review';
const files = [
  'ui-000-3.9.png',
  'ui-002-12.5.png',
  'ui-004-21.2.png',
  'ui-006-29.6.png',
  'ui-017-76.6.png',
  'ui-054-235.2.png',
  'ui-063-273.3.png',
  'ui-070-302.8.png',
  'ui-075-324.1.png',
];

function hex(value) {
  return value.toString(16).padStart(2, '0');
}

(async () => {
  for (const file of files) {
    const { data, info } = await sharp(path.join(dir, file)).resize({ width: 272 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const counts = new Map();
    for (let i = 0; i < data.length; i += info.channels) {
      const r = Math.round(data[i] / 16) * 16;
      const g = Math.round(data[i + 1] / 16) * 16;
      const b = Math.round(data[i + 2] / 16) * 16;
      const key = `${Math.min(r, 255)},${Math.min(g, 255)},${Math.min(b, 255)}`;
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    const top = [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 14)
      .map(([key, count]) => {
        const [r, g, b] = key.split(',').map(Number);
        return { color: `#${hex(r)}${hex(g)}${hex(b)}`, share: +(count / (info.width * info.height)).toFixed(3) };
      });
    console.log(JSON.stringify({ file, top }));
  }
})();
