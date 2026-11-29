export const LANG_CODE_TO_ID = {
  en: 1,
  cs: 2,
  sk: 3,
} as const;

export type Lang = keyof typeof LANG_CODE_TO_ID;

export type LangId = (typeof LANG_CODE_TO_ID)[Lang];

export const LANG_ID_TO_CODE = {
  1: "en",
  2: "cs",
  3: "sk",
} as const satisfies Record<LangId, Lang>;

export const LANGUAGES = ["cs", "en", "sk"] as const;

export const SUPPORTED_LANG_IDS = Object.values(LANG_CODE_TO_ID);

export const CZECH_LANG_ID = LANG_CODE_TO_ID.cs;

export function isLangId(value: number): value is LangId {
  return SUPPORTED_LANG_IDS.some((id) => id === value);
}

export function isLang(value: string): value is Lang {
  return Object.prototype.hasOwnProperty.call(LANG_CODE_TO_ID, value);
}

export function getLangCode(langId: LangId): Lang {
  return LANG_ID_TO_CODE[langId];
}

export function getLangId(lang: Lang): LangId {
  return LANG_CODE_TO_ID[lang];
}
