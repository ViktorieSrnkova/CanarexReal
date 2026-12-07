import type { CookieOptions } from "express";

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
export const REFRESH_TOKEN_TTL_SECONDS = 4 * 60 * 60;

export const JWT_ALGORITHM = "HS256";

export const REFRESH_COOKIE_NAME = "refresh_token";

export const REFRESH_COOKIE_BASE_OPTIONS: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  path: "/",
};

export const REFRESH_COOKIE_OPTIONS: CookieOptions = {
  ...REFRESH_COOKIE_BASE_OPTIONS,
  maxAge: REFRESH_TOKEN_TTL_SECONDS * 1000,
};
