import { Router } from "express";
import { requireUser, type AuthRequest } from "../middleware/auth.js";
import prisma from "../lib/db.js";
import bcrypt from "bcrypt";
import { Prisma } from "@prisma/client";
import { parsePublicId } from "../utils/parsePublicId.js";
import { validateBody } from "../middleware/validate.js";
import {
  changePasswordSchema,
  profileSchema,
} from "../validation/profile.schema.js";
import { BCRYPT_SALT_ROUNDS } from "../constants.js";
import { NOT_UNIQUE_ERROR_CODE } from "../constants/prisma.js";

const router = Router();

router.get("/me", requireUser, async (req: AuthRequest, res) => {
  try {
    const userId = parsePublicId(String(req.user!.userId));

    if (userId === null) {
      return res.status(400).json({ message: "Invalid userId" });
    }
    const user = await prisma.uzivatele.findUnique({
      where: {
        id: userId,
      },
      select: {
        jmeno: true,
        prijmeni: true,
        email: true,
        telefon: true,
        odber_newsletter: {
          select: {
            ma_odber: true,
          },
        },
        _count: {
          select: {
            uzivatelske_oblibene: true,
            uzivatelske_formulare: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.json({
      jmeno: user.jmeno,
      prijmeni: user.prijmeni,
      email: user.email,
      telefon: user.telefon,
      favoritesCount: user._count.uzivatelske_oblibene,
      formsCount: user._count.uzivatelske_formulare,
      newsletter: user.odber_newsletter?.ma_odber,
    });
  } catch (err) {
    console.error("Get profile error:", err);

    return res.status(500).json({
      message: "Get profile error",
    });
  }
});

router.patch(
  "/me/password",
  requireUser,
  validateBody(changePasswordSchema),
  async (req: AuthRequest, res) => {
    try {
      const userId = parsePublicId(String(req.user!.userId));

      if (userId === null) {
        return res.status(400).json({ message: "Invalid userId" });
      }

      const { currentPassword, newPassword, confirmPassword } = req.body;

      if (newPassword !== confirmPassword) {
        return res.status(400).json({
          code: "PASSWORDS_DO_NOT_MATCH",
        });
      }

      const user = await prisma.uzivatele.findUnique({
        where: {
          id: userId,
        },
        select: {
          heslo_hash: true,
        },
      });

      if (!user) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      const validPassword = await bcrypt.compare(
        currentPassword,
        user.heslo_hash,
      );

      if (!validPassword) {
        return res.status(400).json({
          code: "CURRENT_PASSWORD_INVALID",
        });
      }
      const samePassword = await bcrypt.compare(newPassword, user.heslo_hash);

      if (samePassword) {
        return res.status(400).json({
          code: "PASSWORD_SAME_AS_OLD",
        });
      }

      const newHash = await bcrypt.hash(newPassword, BCRYPT_SALT_ROUNDS);

      await prisma.uzivatele.update({
        where: {
          id: userId,
        },
        data: {
          heslo_hash: newHash,
        },
      });

      return res.json({
        message: "Password updated successfully",
      });
    } catch (err) {
      console.error("Change password error:", err);

      return res.status(500).json({
        message: "Change password error",
      });
    }
  },
);

router.patch(
  "/me",
  requireUser,
  validateBody(profileSchema),
  async (req: AuthRequest, res) => {
    try {
      const userId = parsePublicId(String(req.user!.userId));

      if (userId === null) {
        return res.status(401).json({
          message: "Invalid userId",
        });
      }

      const { jmeno, prijmeni, email, telefon } = req.body;

      if (email !== undefined) {
        const existingUser = await prisma.uzivatele.findUnique({
          where: { email },
          select: { id: true },
        });

        if (existingUser && existingUser.id !== userId) {
          return res.status(409).json({
            code: "EMAIL_ALREADY_EXISTS",
            message: "Email already exists",
          });
        }
      }

      const updatedUser = await prisma.uzivatele.update({
        where: { id: userId },
        data: {
          ...(jmeno !== undefined && { jmeno }),
          ...(prijmeni !== undefined && { prijmeni }),
          ...(email !== undefined && { email }),
          ...(telefon !== undefined && { telefon }),
        },
        select: {
          jmeno: true,
          prijmeni: true,
          email: true,
          telefon: true,
        },
      });

      return res.json(updatedUser);
    } catch (err: unknown) {
      console.error("Update profile error:", err);

      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === NOT_UNIQUE_ERROR_CODE
      ) {
        return res.status(409).json({
          code: "EMAIL_ALREADY_EXISTS",
        });
      }

      return res.status(500).json({
        message: "Update profile error",
      });
    }
  },
);

router.patch(
  "/newsletter/subscribe",
  requireUser,
  async (req: AuthRequest, res) => {
    try {
      const userId = parsePublicId(String(req.user!.userId));

      if (userId === null) {
        return res.status(400).json({ message: "Invalid userId" });
      }

      const subscription = await prisma.odber_newsletter.upsert({
        where: {
          uzivatel_id: userId,
        },
        update: {
          ma_odber: true,
          datum_odberu: new Date(),
          datum_zruseni: null,
        },
        create: {
          uzivatel_id: userId,
          ma_odber: true,
        },
      });

      return res.json(subscription);
    } catch (err) {
      console.error("Subscribe error:", err);
      return res.status(500).json({ message: "Subscribe failed" });
    }
  },
);

router.patch(
  "/newsletter/unsubscribe",
  requireUser,
  async (req: AuthRequest, res) => {
    try {
      const userId = parsePublicId(String(req.user!.userId));

      if (userId === null) {
        return res.status(400).json({ message: "Invalid userId" });
      }

      const subscription = await prisma.odber_newsletter.update({
        where: {
          uzivatel_id: userId,
        },
        data: {
          ma_odber: false,
          datum_zruseni: new Date(),
        },
      });

      return res.json(subscription);
    } catch (err) {
      console.error("Unsubscribe error:", err);
      return res.status(500).json({ message: "Unsubscribe failed" });
    }
  },
);
export default router;
