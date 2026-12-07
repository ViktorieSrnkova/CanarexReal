import { z } from "zod";

export const createPaginationSchema = (defaultLimit = 12, maxLimit = 200) =>
  z
    .object({
      page: z
        .string()
        .regex(/^[1-9]\d*$/)
        .transform(Number)
        .pipe(z.number().int().min(1).max(2147483647))
        .default(1),

      limit: z
        .string()
        .regex(/^[1-9]\d*$/)
        .transform(Number)
        .pipe(z.number().int().min(1).max(maxLimit))
        .default(defaultLimit),
    })
    .refine(({ page, limit }) => (page - 1) * limit <= 2147483647, {
      path: ["page"],
      message: "Pagination offset is too large",
    });
