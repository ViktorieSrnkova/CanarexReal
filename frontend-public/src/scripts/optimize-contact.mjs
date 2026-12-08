import sharp from "sharp";
import path from "node:path";

const contactDir = path.resolve(import.meta.dirname, "../../public/contact");

const input = path.join(contactDir, "assistant.jpeg");

for (const width of [200, 400, 600]) {
  const height = Math.round(width * 1.2);

  const output = path.join(contactDir, `assistant-portrait-${width}.webp`);

  const result = await sharp(input)
    .resize({
      width,
      height,
      fit: "cover",
      position: "centre",
    })
    .webp({
      quality: 80,
      effort: 6,
    })
    .toFile(output);

  console.log(
    `${result.width}x${result.height}: ` +
      `${(result.size / 1024).toFixed(1)} KiB`,
  );
}
