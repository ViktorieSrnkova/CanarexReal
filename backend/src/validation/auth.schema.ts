import { z } from "zod";
import { isValidPhoneNumber } from "libphonenumber-js";

export const emailSchema = z.string().trim().pipe(z.email().max(50));

export const phoneSchema = z
  .string()
  .trim()
  .max(20)
  .refine((value) => isValidPhoneNumber(value), {
    message: "Invalid phone number",
  });

export const newPasswordSchema = z
  .string()
  .min(6)
  .refine((value) => Buffer.byteLength(value, "utf8") <= 72, {
    message: "Password is too long",
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1).max(100),
  surname: z.string().trim().min(1).max(100),
  phone: phoneSchema,
  email: emailSchema,
  password: newPasswordSchema,
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/),
  newPassword: newPasswordSchema,
});
