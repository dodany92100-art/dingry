/**
 * Détourage fond noir → PNG alpha (bande marques RTS + FYMA).
 * Usage : npx tsx scripts/cutout-catalog-band-logos.ts
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.join(process.cwd(), "public/dingry/brand/catalog-band");

const JOBS = [
  { in: "rock-the-street.jpg", out: "rock-the-street-cutout.png" },
  { in: "fyma-mon-amour-paris.jpg", out: "fyma-mon-amour-paris-cutout.png" },
] as const;

const LUMA_CUT = 52;
const LUMA_FLOOR = 95;

function luma(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

async function keyOutNearBlack(inputPath: string, outputPath: string): Promise<void> {
  const { data, info } = await sharp(inputPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

  const pixels = Buffer.from(data);
  for (let i = 0; i < pixels.length; i += 4) {
    const r = pixels[i]!;
    const g = pixels[i + 1]!;
    const b = pixels[i + 2]!;
    const y = luma(r, g, b);
    if (y <= LUMA_CUT) {
      pixels[i + 3] = 0;
    } else if (y < LUMA_FLOOR) {
      const t = (y - LUMA_CUT) / (LUMA_FLOOR - LUMA_CUT);
      pixels[i + 3] = Math.min(pixels[i + 3]!, Math.round(t * 255));
    }
  }

  await sharp(pixels, {
    raw: { width: info.width, height: info.height, channels: 4 },
  })
    .png({ compressionLevel: 9 })
    .toFile(outputPath);
}

async function main() {
  await mkdir(ROOT, { recursive: true });
  for (const job of JOBS) {
    const input = path.join(ROOT, job.in);
    const output = path.join(ROOT, job.out);
    await keyOutNearBlack(input, output);
    console.log(`OK ${job.out}`);
  }
}

void main();