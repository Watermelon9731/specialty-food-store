import sharp from "sharp";
import { WATERMARK_PNG_BASE64 } from "./watermark-png";

const WATERMARK = Buffer.from(WATERMARK_PNG_BASE64, "base64");
const MAX_WIDTH = 2000;

/**
 * Resizes to at most 2000px wide, stamps the watermark in the bottom-right corner
 * (about 28% of the image width) and returns a WebP.
 */
export async function watermarkImage(input: Buffer): Promise<Buffer> {
  const base = await sharp(input)
    .rotate() // apply EXIF orientation from phone photos
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .toBuffer({ resolveWithObject: true });
  const { width, height } = base.info;

  const markWidth = Math.round(width * 0.28);
  const mark = await sharp(WATERMARK).resize({ width: markWidth }).toBuffer();
  const markHeight = (await sharp(mark).metadata()).height ?? 0;
  const margin = Math.round(width * 0.02);

  return sharp(base.data)
    .composite([
      {
        input: mark,
        left: width - markWidth - margin,
        top: Math.max(0, height - markHeight - margin),
      },
    ])
    .webp({ quality: 85 })
    .toBuffer();
}
