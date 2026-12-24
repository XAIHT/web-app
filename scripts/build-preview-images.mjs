import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

// Link-preview pictures for chat apps (WhatsApp, Telegram, Slack, Discord).
// Not every app reads WebP, so these three are the one JPEG set the site ships.
// They are cut from the same masters as the WebP artwork, at the 1200 x 630
// size a preview card expects. api/lib/page-preview.ts names them per page.
const root = fileURLToPath(new URL('../', import.meta.url));
const size = { width: 1200, height: 630 };
const pictures = [
  { source: 'assets/image-sources/hero-xaiht.jpg', name: 'xaiht.jpg' },
  {
    source: 'assets/image-sources/hero-tlamatini.jpg',
    name: 'tlamatini.jpg',
    // The master has black bars above row 53 and below row 714.
    area: { left: 0, top: 53, width: 1344, height: 662 },
  },
  {
    // The first picture of the Tlachihuani page: two hands frame a window.
    source: 'assets/image-sources/tlachihuani/handgi-resize-grip.png',
    name: 'tlachihuani.jpg',
    // Keeps the head and both hands inside the wider preview shape.
    area: { left: 0, top: 50, width: 1536, height: 806 },
  },
];

await mkdir(path.join(root, 'public/og'), { recursive: true });
for (const { source, name, area } of pictures) {
  let image = sharp(await readFile(path.join(root, source))).autoOrient();
  if (area) image = image.extract(area);
  const output = await image
    .resize({ ...size, fit: 'cover', position: 'centre' })
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
  await writeFile(path.join(root, 'public/og', name), output);
  console.log(`public/og/${name}: ${output.length} bytes`);
}
