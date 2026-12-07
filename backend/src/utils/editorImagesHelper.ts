import type { Prisma } from "@prisma/client";
import prisma from "../lib/db.js";
import type { NewsTranslationInput } from "../validation/news.schema.js";
import { MAX_INT } from "../constants.js";
export async function validateEditorImages(
  mediaIds: number[],
  aktualitaId?: number,
  tx: Prisma.TransactionClient = prisma,
) {
  const ids = [...new Set(mediaIds)];

  if (ids.length === 0) return;

  const count = await tx.obrazky.count({
    where: {
      id: {
        in: ids,
      },
      inzeraty_id: null,
      mime_typ: {
        startsWith: "image/",
      },
      OR: [
        {
          docasne: true,
          aktuality_id: null,
        },
        ...(aktualitaId !== undefined
          ? [
              {
                aktuality_id: aktualitaId,
                docasne: false,
                poradi: null,
              },
            ]
          : []),
      ],
    },
  });

  if (count !== ids.length) {
    throw new Error("INVALID_EDITOR_IMAGES");
  }
}
export async function attachEditorImages(params: {
  tx: Prisma.TransactionClient;
  mediaIds: number[];
  aktualitaId: number;
}) {
  if (params.mediaIds.length === 0) return;

  await validateEditorImages(params.mediaIds, params.aktualitaId, params.tx);

  await params.tx.obrazky.updateMany({
    where: {
      id: {
        in: params.mediaIds,
      },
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
      poradi: null,
    },
  });

  const count = await params.tx.obrazky.count({
    where: {
      id: {
        in: params.mediaIds,
      },
      aktuality_id: params.aktualitaId,
      inzeraty_id: null,
      docasne: false,
      poradi: null,
    },
  });

  if (count !== new Set(params.mediaIds).size) {
    throw new Error("INVALID_EDITOR_IMAGES");
  }
}
type JsonObject = {
  [key: string]: unknown;
};

function extractEditorMediaIds(value: unknown): number[] {
  const ids = new Set<number>();

  const visit = (node: unknown): void => {
    if (Array.isArray(node)) {
      node.forEach(visit);
      return;
    }

    if (typeof node !== "object" || node === null) {
      return;
    }

    const object = node as JsonObject;

    if (object.type === "image") {
      const attrs = object.attrs;

      if (typeof attrs === "object" && attrs !== null) {
        const mediaId = (attrs as JsonObject).mediaId;

        if (
          typeof mediaId !== "number" ||
          !Number.isSafeInteger(mediaId) ||
          mediaId <= 0 ||
          mediaId > MAX_INT
        ) {
          throw new Error("INVALID_EDITOR_IMAGES");
        }

        ids.add(mediaId);
      }
    }

    Object.values(object).forEach(visit);
  };

  visit(value);

  return [...ids];
}

export function extractAllEditorMediaIds(
  translationsObj: Record<string, NewsTranslationInput>,
): number[] {
  const ids = new Set<number>();

  for (const translation of Object.values(translationsObj)) {
    const translationIds = extractEditorMediaIds(translation.text);

    translationIds.forEach((id) => ids.add(id));
  }

  return [...ids];
}
