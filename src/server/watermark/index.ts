import sharp from "sharp";
import {
  WATERMARK_CARD_BASE64,
  WATERMARK_CENTER_BASE64,
} from "./watermark-png";

const CARD = Buffer.from(WATERMARK_CARD_BASE64, "base64");
const CENTER = Buffer.from(WATERMARK_CENTER_BASE64, "base64");
const MAX_WIDTH = 2000;

// Sizes are fractions of the image's shorter side, so portrait and landscape look alike.
// Keep in sync with specialty-food-store-cms/watermark.ts.
const CARD_RATIO = 0.25;
const CENTER_RATIO = 0.65;
const MARGIN_RATIO = 0.02;

/**
 * Style B (T-018): logo card in the bottom-right corner (credit) plus a faint logo in
 * the middle (so cropping the corner doesn't remove the mark). Returns a WebP.
 * stamp=false: same resize/WebP, no mark (photos the shop doesn't own).
 */
export async function watermarkImage(input: Buffer, stamp = true): Promise<Buffer> {
  const resized = sharp(input)
    .rotate() // apply EXIF orientation from phone photos
    .resize({ width: MAX_WIDTH, withoutEnlargement: true });
  if (!stamp) return resized.webp({ quality: 85 }).toBuffer();
  const base = await resized.toBuffer({ resolveWithObject: true });
  const { width, height } = base.info;
  const side = Math.min(width, height);

  const scaled = async (png: Buffer, w: number) => {
    const data = await sharp(png).resize({ width: Math.round(w) }).toBuffer();
    return { data, height: (await sharp(data).metadata()).height ?? 0 };
  };
  const card = await scaled(CARD, side * CARD_RATIO);
  const center = await scaled(CENTER, side * CENTER_RATIO);
  const cardWidth = Math.round(side * CARD_RATIO);
  const centerWidth = Math.round(side * CENTER_RATIO);
  const margin = Math.round(side * MARGIN_RATIO);

  return sharp(base.data)
    .composite([
      {
        input: center.data,
        left: Math.round((width - centerWidth) / 2),
        top: Math.round((height - center.height) / 2),
      },
      {
        input: card.data,
        left: width - cardWidth - margin,
        top: height - card.height - margin,
      },
    ])
    .webp({ quality: 85 })
    .toBuffer();
}
