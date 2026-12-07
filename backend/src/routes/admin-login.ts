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
import { ADMIN_ROLES } from "../constants/roles.js";
import {
  ACCESS_TOKEN_TTL_SECONDS,
  REFRESH_TOKEN_TTL_SECONDS,
  JWT_ALGORITHM,
  REFRESH_COOKIE_NAME,
  REFRESH_COOKIE_OPTIONS,
  REFRESH_COOKIE_BASE_OPTIONS,
} from "../constants/auth.js";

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

      if (!ADMIN_ROLES.includes(user.role_id)) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const valid = await bcrypt.compare(password, user.heslo_hash);

      if (!valid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const accessToken = jwt.sign(
        { userId: user.id, roleId: user.role_id },
        process.env.JWT_SECRET!,
        { expiresIn: ACCESS_TOKEN_TTL_SECONDS, algorithm: JWT_ALGORITHM },
      );

      const refreshToken = jwt.sign(
        { userId: user.id, roleId: user.role_id },
        process.env.JWT_REFRESH_SECRET!,
        { expiresIn: REFRESH_TOKEN_TTL_SECONDS, algorithm: JWT_ALGORITHM },
      );

      res.cookie(REFRESH_COOKIE_NAME, refreshToken, REFRESH_COOKIE_OPTIONS);
      res.json({ accessToken, message: "Logged in" });
    } catch (err) {
      console.error("Login error:", err);
      return res.status(500).json({ message: "Login error" });
    }
  },
);

router.post("/refresh", (req, res) => {
  const token = req.cookies[REFRESH_COOKIE_NAME];

  if (!token) return res.status(401).json({ message: "No refresh token" });

  try {
    const payload = jwtPayloadSchema.parse(
      jwt.verify(token, process.env.JWT_REFRESH_SECRET!, {
        algorithms: [JWT_ALGORITHM],
      }),
    );

    if (!ADMIN_ROLES.includes(payload.roleId)) {
      return res.status(403).json({
        message: "Forbidden",
      });
    }
    const newAccessToken = jwt.sign(
      { userId: payload.userId, roleId: payload.roleId },
      process.env.JWT_SECRET!,
      { expiresIn: ACCESS_TOKEN_TTL_SECONDS, algorithm: JWT_ALGORITHM },
    );
    const newRefreshToken = jwt.sign(
      { userId: payload.userId, roleId: payload.roleId },
      process.env.JWT_REFRESH_SECRET!,
      { expiresIn: REFRESH_TOKEN_TTL_SECONDS, algorithm: JWT_ALGORITHM },
    );

    res.cookie(REFRESH_COOKIE_NAME, newRefreshToken, REFRESH_COOKIE_OPTIONS);

    res.json({ accessToken: newAccessToken });
  } catch (err) {
    console.error("Refresh expired:", err);

    return res.status(401).json({
      message: "Refresh expired",
    });
  }
});

router.post("/logout", (req, res) => {
  res.clearCookie(REFRESH_COOKIE_NAME, REFRESH_COOKIE_BASE_OPTIONS);

  return res.json({ message: "Logged out" });
});

router.get("/me", requireRole(ADMIN_ROLES), (req: AuthRequest, res) => {
  res.json({ user: req.user });
});

router.get("/session/check", (req, res) => {
  const token = req.cookies[REFRESH_COOKIE_NAME];

  if (!token) {
    return res.status(401).json({ message: "No refresh token" });
  }

  try {
    const payload = jwtPayloadSchema.parse(
      jwt.verify(token, process.env.JWT_REFRESH_SECRET!, {
        algorithms: [JWT_ALGORITHM],
      }),
    );

    if (!ADMIN_ROLES.includes(payload.roleId)) {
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
