import { z } from "zod";
import { emailSchema, newPasswordSchema } from "./auth.schema.js";

export const profileSchema = z.object({
  jmeno: z.string().trim().min(1).max(100).optional(),

  prijmeni: z.string().trim().max(100).optional(),

  email: emailSchema.optional(),

  telefon: z
    .string()
    .transform((value) => value.replace(/\s/g, ""))
    .pipe(z.string().regex(/^(\+?[0-9]{9,15})?$/))
    .optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: newPasswordSchema,
  confirmPassword: z.string().min(1),
});
