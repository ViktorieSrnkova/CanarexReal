import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../lib/db.js";
import {
  jwtPayloadSchema,
  requireRole,
  type AuthRequest,
} from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { loginSchema } from "../validation/auth.schema.js";
import { loginLimiter } from "../middleware/rateLimit.js";
import type { CookieOptions } from "express";

const refreshCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 4 * 60 * 60 * 1000,
  path: "/",
};
const router = Router();

router.post(
  "/login",
  loginLimiter,
  validateBody(loginSchema),
  async (req, res) => {
    try {
      const { email, password } = req.body;

      const user = await prisma.uzivatele.findUnique({
        where: { email },
      });

      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      if (user.role_id !== 1 && user.role_id !== 3) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const valid = await bcrypt.compare(password, user.heslo_hash);

      if (!valid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const accessToken = jwt.sign(
        { userId: user.id, roleId: user.role_id },
        process.env.JWT_SECRET!,
        { expiresIn: "15m" },
      );

      const refreshToken = jwt.sign(
        { userId: user.id, roleId: user.role_id },
        process.env.JWT_REFRESH_SECRET!,
        { expiresIn: "4h" },
      );

      res.cookie("refresh_token", refreshToken, refreshCookieOptions);
      res.json({ accessToken, message: "Logged in" });
    } catch (err) {
      console.error("Login error:", err);
      return res.status(500).json({ message: "Login error" });
    }
  },
);

router.post("/refresh", (req, res) => {
  const token = req.cookies.refresh_token;
  if (!token) return res.status(401).json({ message: "No refresh token" });

  try {
    const payload = jwtPayloadSchema.parse(
      jwt.verify(token, process.env.JWT_REFRESH_SECRET!, {
        algorithms: ["HS256"],
      }),
    );

    if (![1, 3].includes(payload.roleId)) {
      return res.status(403).json({
        message: "Forbidden",
      });
    }
    const newAccessToken = jwt.sign(
      { userId: payload.userId, roleId: payload.roleId },
      process.env.JWT_SECRET!,
      { expiresIn: "15m" },
    );
    const newRefreshToken = jwt.sign(
      { userId: payload.userId, roleId: payload.roleId },
      process.env.JWT_REFRESH_SECRET!,
      { expiresIn: "4h" },
    );

    res.cookie("refresh_token", newRefreshToken, refreshCookieOptions);

    res.json({ accessToken: newAccessToken });
  } catch (err) {
    console.error("Refresh expired:", err);

    return res.status(401).json({
      message: "Refresh expired",
    });
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie("refresh_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
  });

  return res.json({ message: "Logged out" });
});

router.get("/me", requireRole([1, 3]), (req: AuthRequest, res) => {
  res.json({ user: req.user });
});

router.get("/session/check", (req, res) => {
  const token = req.cookies.refresh_token;

  if (!token) {
    return res.status(401).json({ message: "No refresh token" });
  }

  try {
    const payload = jwtPayloadSchema.parse(
      jwt.verify(token, process.env.JWT_REFRESH_SECRET!, {
        algorithms: ["HS256"],
      }),
    );

    if (![1, 3].includes(payload.roleId)) {
      return res.status(403).json({
        message: "Forbidden",
      });
    }

    return res.status(200).json({ valid: true });
  } catch (err) {
    console.error("Session check failed:", err, { valid: false });

    return res.status(401).json({
      message: "Session check failed",
    });
  }
});

export default router;
