import type { Request, RequestHandler } from "express";

import { CZECH_LANG_ID, isLangId } from "../config/languages.js";

export type PublicRequest = Request;

export const detectLang: RequestHandler = (req, res, next) => {
  const rawLang = req.query.lang;

  if (rawLang === undefined) {
    req.langId = req.langId ?? CZECH_LANG_ID;
    return next();
  }

  if (typeof rawLang !== "string" || !/^[1-9]\d*$/.test(rawLang)) {
    return res.status(400).json({
      message: "Invalid language id",
    });
  }

  const langId = Number(rawLang);

  if (!isLangId(langId)) {
    return res.status(400).json({
      message: "Invalid language id",
    });
  }

  req.langId = langId;

  next();
};
