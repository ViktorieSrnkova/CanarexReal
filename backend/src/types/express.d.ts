import "express";
import type { LangId } from "../config/languages";

declare global {
  namespace Express {
    interface Request {
      langId?: LangId;
    }
  }
}

export {};
