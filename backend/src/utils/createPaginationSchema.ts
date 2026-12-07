import { z } from "zod";
import { MAX_INT } from "../constants.js";
import {
  FULL_PUBLIC_LIMIT,
  MAX_PUBLIC_LIMIT,
} from "../constants/pagination.js";

export const createPaginationSchema = (
  defaultLimit = FULL_PUBLIC_LIMIT,
  maxLimit = MAX_PUBLIC_LIMIT,
) =>
  z
    .object({
      page: z
        .string()
        .regex(/^[1-9]\d*$/)
        .transform(Number)
        .pipe(z.number().int().min(1).max(MAX_INT))
        .default(1),

      limit: z
        .string()
        .regex(/^[1-9]\d*$/)
        .transform(Number)
        .pipe(z.number().int().min(1).max(maxLimit))
        .default(defaultLimit),
    })
    .refine(({ page, limit }) => (page - 1) * limit <= MAX_INT, {
      path: ["page"],
      message: "Pagination offset is too large",
    });
