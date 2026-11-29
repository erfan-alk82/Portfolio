/**
 * Renders src/app/icon.svg into the raster icons that browsers, iOS and search
 * engines still ask for: src/app/favicon.ico (48 and 32 px), src/app/apple-icon.png
 * (180 px) and public/icons/icon-{192,512}.png for the web manifest.
 *
 * Run after changing icon.svg: npm run icons
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "@playwright/test";

const root = process.cwd();

/** An .ico that stores PNG images (supported everywhere since Windows Vista). */
function ico(images: { size: number; png: Buffer }[]): Buffer {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, i) => {
    const entry = 6 + 16 * i;
    header.writeUInt8(size % 256, entry);
    header.writeUInt8(size % 256, entry + 1);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map((image) => image.png)]);
}

const svg = await readFile(join(root, "src", "app", "icon.svg"), "utf8");
const browser = await chromium.launch();
const page = await browser.newPage();

/** iOS paints transparent corners black, so the Apple icon gets the paper colour behind it. */
const PAPER = "#e8ece6";

async function render(size: number, opaque = false): Promise<Buffer> {
  await page.setViewportSize({ width: size, height: size });
  const sized = svg.replace("<svg ", `<svg width="${size}" height="${size}" `);
  const background = opaque ? PAPER : "transparent";
  await page.setContent(`<style>html,body{margin:0;background:${background}}svg{display:block}</style>${sized}`);
  return page.screenshot({ omitBackground: !opaque });
}

try {
  await mkdir(join(root, "public", "icons"), { recursive: true });
  await writeFile(join(root, "src", "app", "favicon.ico"), ico([
    { size: 48, png: await render(48) },
    { size: 32, png: await render(32) },
  ]));
  await writeFile(join(root, "src", "app", "apple-icon.png"), await render(180, true));
  for (const size of [192, 512]) {
    await writeFile(join(root, "public", "icons", `icon-${size}.png`), await render(size));
  }
  console.info("Wrote favicon.ico, apple-icon.png and public/icons/icon-{192,512}.png");
} finally {
  await browser.close();
}
