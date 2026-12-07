import { z } from "zod";

export const pagePathSchema = z
  .string()
  .min(1)
  .max(2048)
  .refine(
    (path) =>
      path.startsWith("/") &&
      !path.startsWith("//") &&
      !path.includes("?") &&
      !path.includes("#") &&
      !path.includes("\\") &&
      !/[\u0000-\u001F\u007F]/.test(path),
    {
      message: "Invalid page path",
    },
  );
