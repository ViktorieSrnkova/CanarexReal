import sharp from "sharp";
import path from "node:path";

const pagesDir = path.resolve(import.meta.dirname, "../../public/pages");

const input = path.join(pagesDir, "hero4.webp");
const widths = [480, 768, 1120, 1672];

for (const width of widths) {
  const output = path.join(pagesDir, `hero4-${width}.webp`);

  const result = await sharp(input)
    .resize({
      width,
      withoutEnlargement: true,
    })
    .webp({
      quality: 78,
      effort: 6,
    })
    .toFile(output);

  console.log(
    `${result.width}x${result.height}: ${(result.size / 1024).toFixed(1)} KiB`,
  );
}
const metadata = await sharp(input).metadata();

const cropHeight = metadata.height;
const cropWidth = Math.round(cropHeight * 1.15);

const left = Math.round((metadata.width - cropWidth) * 0.83);

for (const width of [480, 768, 1120]) {
  const result = await sharp(input)
    .extract({
      left,
      top: 0,
      width: cropWidth,
      height: cropHeight,
    })
    .resize({
      width,
      withoutEnlargement: true,
    })
    .webp({
      quality: 78,
      effort: 6,
    })
    .toFile(path.join(pagesDir, `hero4-mobile-${width}.webp`));

  console.log(
    `Mobile ${result.width}x${result.height}: ${(result.size / 1024).toFixed(
      1,
    )} KiB`,
  );
}
