import { Prisma } from "@prisma/client";

import type { NewsTranslationInput } from "../validation/news.schema.js";
import { LANG_CODE_TO_ID } from "../config/languages.js";
import { hasEditorContent } from "../validation/editor.schema.js";
import type { ListingTranslations } from "../validation/listings.schemas.js";

export async function saveTranslations(params: {
  tx: Prisma.TransactionClient;
  aktualitaId: number;
  translationsObj: Record<string, NewsTranslationInput>;
  langIdMap: Record<string, number>;
}) {
  for (const [langCode, t] of Object.entries(params.translationsObj)) {
    const jazyky_id = params.langIdMap[langCode];

    if (!jazyky_id) continue;

    if (!t.title && !t.text && !t.alt) continue;

    await params.tx.aktuality_preklady.create({
      data: {
        titulek: t.title?.trim() ?? "",
        text: t.text ?? Prisma.JsonNull,
        jazyky_id,
        aktuality_id: params.aktualitaId,
      },
    });
  }
}

export async function replaceTranslations(params: {
  tx: Prisma.TransactionClient;
  listingId: number;
  translationsObj: ListingTranslations;
}) {
  await params.tx.inzeraty_preklady.deleteMany({
    where: { inzeraty_id: params.listingId },
  });

  for (const [langCode, jazyky_id] of Object.entries(LANG_CODE_TO_ID) as [
    keyof ListingTranslations,
    number,
  ][]) {
    const t = params.translationsObj[langCode];

    if (!t) continue;

    const title = t.title.trim();
    const hasDescription = hasEditorContent(t.description);
    const hasDetails = hasEditorContent(t.details);

    if (!title && !hasDescription && !hasDetails) continue;

    await params.tx.inzeraty_preklady.create({
      data: {
        titulek: title,
        popis: t.description ?? Prisma.JsonNull,
        detaily: t.details ?? Prisma.JsonNull,
        jazyky_id,
        inzeraty_id: params.listingId,
      },
    });
  }
}
