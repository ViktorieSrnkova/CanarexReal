import type { Prisma } from "@prisma/client";
import type { NewsTranslationInput } from "../validation/news.schema.js";
export async function attachMainImage(params: {
  tx: Prisma.TransactionClient;
  imageId: number;
  aktualitaId: number;
}) {
  const result = await params.tx.obrazky.updateMany({
    where: {
      id: params.imageId,
      docasne: true,
      aktuality_id: null,
      inzeraty_id: null,
      mime_typ: {
        startsWith: "image/",
      },
    },
    data: {
      aktuality_id: params.aktualitaId,
      docasne: false,
      poradi: 0,
    },
  });

  if (result.count !== 1) {
    throw new Error("INVALID_MAIN_IMAGE");
  }
}

export async function saveMainImageAlts(params: {
  tx: Prisma.TransactionClient;
  imageId: number;
  translationsObj: Record<string, NewsTranslationInput>;
  langIdMap: Record<string, number>;
}) {
  for (const [langCode, translation] of Object.entries(
    params.translationsObj,
  )) {
    const jazyky_id = params.langIdMap[langCode];

    if (!jazyky_id) continue;

    await params.tx.obrazky_preklady.upsert({
      where: {
        jazyky_id_obrazky_id: {
          jazyky_id,
          obrazky_id: params.imageId,
        },
      },
      update: {
        alt_text: translation.alt ?? null,
      },
      create: {
        alt_text: translation.alt ?? null,
        jazyky_id,
        obrazky_id: params.imageId,
      },
    });
  }
}
