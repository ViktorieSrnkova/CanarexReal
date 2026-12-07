import type { RequestHandler } from "express";

import { CZECH_LANG_ID, isLangId } from "../config/languages.js";

export const langMiddleware: RequestHandler = (req, res, next) => {
  const rawLang = req.headers["x-lang-id"];

  if (rawLang === undefined) {
    req.langId = CZECH_LANG_ID;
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
