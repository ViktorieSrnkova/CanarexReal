import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";

import prisma from "../lib/db.js";

import { getPublishedListingUrls } from "../services/SEO/publishedContent.service.js";

import type { Lang } from "../config/languages.js";

const MAX_LEGACY_INDEX = 260230;

const LEGACY_PATH_BUILDERS: Record<Lang, (index: number) => string> = {
  cs: (index) => `/properties/${index}/cz`,
  en: (index) => `/en/properties/${index}/en`,
  sk: (index) => `/sk/properties/${index}/sk`,
};

async function main() {
  const urls = await getPublishedListingUrls();

  const legacyUrls = urls.filter((item) => item.index <= MAX_LEGACY_INDEX);

  const redirects = new Map<string, string>();

  for (const item of legacyUrls) {
    const oldPath = LEGACY_PATH_BUILDERS[item.lang](item.index);

    redirects.set(oldPath, item.path);
    redirects.set(`${oldPath}/`, item.path);
  }

  if (redirects.size === 0) {
    throw new Error("No legacy redirects generated");
  }

  const lines = [...redirects.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([oldPath, newPath]) => `${oldPath} ${newPath};`);

  const outputPath = resolve(process.cwd(), "properties.map");

  await writeFile(outputPath, lines.join("\n") + "\n", "utf8");

  console.log("Published listing URLs:", urls.length);
  console.log("Legacy listing URLs:", legacyUrls.length);
  console.log("Generated redirects:", redirects.size);
  console.log("Output:", outputPath);

  console.table(
    legacyUrls.slice(0, 10).map((item) => ({
      index: item.index,
      lang: item.lang,
      old: LEGACY_PATH_BUILDERS[item.lang](item.index),
      new: item.path,
    })),
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
