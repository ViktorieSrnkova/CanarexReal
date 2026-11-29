import "express";
import type { LangId } from "../config/languages.js";

declare global {
  namespace Express {
    interface Request {
      langId?: LangId;
    }
  }
}

export {};
