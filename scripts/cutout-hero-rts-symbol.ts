/**
 * Détourage symbole RTS (slide 2 hero) — fond brun/noir → PNG alpha, logo blanc conservé.
 * Usage : npx tsx scripts/cutout-hero-rts-symbol.ts
 */
import path from "node:path";
import sharp from "sharp";

const INPUT = path.join(process.cwd(), "public/dingry/editorial/rock-the-street-symbol.jpg");
const OUTPUT = path.join(process.cwd(), "public/dingry/editorial/rock-the-street-symbol-cutout.png");

const WHITE_KEEP = 195;
const WHITE_FLOOR = 115;

function luma(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

async function main() {
  const { data, info } = await sharp(INPUT).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  const pixels = Buffer.from(data);
  for (let i = 0; i < pixels.length; i += 4) {
    const y = luma(pixels[i]!, pixels[i + 1]!, pixels[i + 2]!);
    if (y >= WHITE_KEEP) {
      continue;
    }
    if (y < WHITE_FLOOR) {
      pixels[i + 3] = 0;
      continue;
    }
    const t = (y - WHITE_FLOOR) / (WHITE_KEEP - WHITE_FLOOR);
    pixels[i + 3] = Math.min(pixels[i + 3]!, Math.round(t * 255));
  }

  await sharp(pixels, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png({ compressionLevel: 9 })
    .toFile(OUTPUT);

  console.log(`OK ${path.basename(OUTPUT)} (${info.width}x${info.height})`);
}

void main();