import { Router } from "express";
import prisma from "../lib/db.js";
import { detectLang, type PublicRequest } from "../middleware/detectLang.js";
import {
  sendAdminNotificationEmail,
  sendContactEmail,
} from "../services/email.js";
import { contactFormLimiter } from "../middleware/rateLimit.js";
import {
  optionalUser,
  requireUser,
  type AuthRequest,
} from "../middleware/auth.js";
import { fullFormSelect } from "../lib/prismaSelect.js";
import { contactFormSchema } from "../validation/forms.schema.js";
import { validateBody } from "../middleware/validate.js";
import { checkHoneypot } from "../middleware/checkHoneypot.js";
import { VISIBLE_LISTINGS } from "../services/SEO/publishedContent.service.js";
import { Prisma } from "@prisma/client";
import { FOREIGN_KEY_ERROR_CODE } from "../constants/prisma.js";
import { INFO_FOR_LISTING_TYPE } from "../constants.js";

const router = Router();
router.use(detectLang);

router.post(
  "/",
  optionalUser,
  contactFormLimiter,
  checkHoneypot,
  validateBody(contactFormSchema),
  async (req: AuthRequest & PublicRequest, res) => {
    try {
      const payload = req.body;
      if (payload.what === INFO_FOR_LISTING_TYPE) {
        const listing = await prisma.inzeraty.findFirst({
          where: {
            index: payload.index,
            ...VISIBLE_LISTINGS,
          },
          select: {
            id: true,
          },
        });

        if (!listing) {
          return res.status(400).json({
            message: "Invalid listing index",
          });
        }
      }
      if (payload.type?.length) {
        const typeIds: number[] = [...new Set<number>(payload.type)];

        const count = await prisma.typy_nemovitosti.count({
          where: {
            id: {
              in: typeIds,
            },
          },
        });

        if (count !== typeIds.length) {
          return res.status(400).json({
            message: "Invalid property types",
          });
        }
      }

      const baseData = {
        jmeno: payload.name,
        prijmeni: payload.surname,
        email: payload.email,
        telefon: payload.fullPhone,
        text_zpravy: payload.message,
        revidovano: false,
        odkud_formular_id: payload.from,
        typy_formulare_id: payload.what,
      };

      const extraData = {
        ...(payload.index !== undefined && { index_inzeratu: payload.index }),

        ...(payload.priceFrom !== undefined && {
          rozpocet_od: payload.priceFrom,
        }),
        ...(payload.priceTo !== undefined && { rozpocet_do: payload.priceTo }),

        ...(payload.sizeFrom !== undefined && {
          velikost_od: payload.sizeFrom,
        }),
        ...(payload.sizeTo !== undefined && { velikost_do: payload.sizeTo }),

        ...(payload.bedrooms !== undefined && {
          pocet_loznic: payload.bedrooms,
        }),
        ...(payload.bathrooms !== undefined && {
          pocet_koupelen: payload.bathrooms,
        }),

        ...(payload.arrivalMode && {
          prilet: payload.arrival ? new Date(payload.arrival) : undefined,
          vi_prilet: payload.arrivalMode === "date" ? true : false,
        }),
      };
      if (payload.newsletter && req.user?.userId) {
        const user = await prisma.uzivatele.findUnique({
          where: { id: req.user?.userId },
          select: { email: true },
        });

        if (!user) {
          return res.status(401).json({
            message: "User not found",
          });
        }

        if (user.email !== payload.email) {
          return res.status(400).json({
            code: "NEWSLETTER_EMAIL_MISMATCH",
            expectedEmail: user.email,
          });
        }
      }
      const form = await prisma.$transaction(async (tx) => {
        const form = await tx.formulare.create({
          data: {
            ...baseData,
            ...extraData,
            ...(payload.type &&
              payload.type.length > 0 && {
                formulare_typy_nemovitosti: {
                  create: payload.type.map((id: number) => ({
                    typy_nemovitosti_id: id,
                  })),
                },
              }),
          },
        });

        if (req.user?.userId) {
          await tx.uzivatelske_formulare.create({
            data: {
              uzivatele_id: req.user.userId,
              formulare_id: form.id,
            },
          });
        }

        if (payload.newsletter) {
          if (req.user?.userId) {
            await tx.odber_newsletter.upsert({
              where: {
                uzivatel_id: req.user?.userId,
              },
              create: {
                uzivatel: {
                  connect: { id: req.user?.userId },
                },
                ma_odber: true,
                datum_odberu: new Date(),
                datum_zruseni: null,
              },
              update: {
                ma_odber: true,
                datum_zruseni: null,
              },
            });
          } else {
            await tx.odber_newsletter.upsert({
              where: {
                email: payload.email,
              },
              create: {
                email: payload.email,
                telefon: payload.fullPhone,
                ma_odber: true,
                datum_odberu: new Date(),
                datum_zruseni: null,
              },
              update: {
                ma_odber: true,
                telefon: payload.fullPhone,
                datum_zruseni: null,
              },
            });
          }
        }

        return form;
      });
      const data = {
        name: payload.name,
        surname: payload.surname,
        email: payload.email,
        fullPhone: payload.fullPhone,
        message: payload.message,
        type: payload.type,
        priceFrom: payload.priceFrom,
        priceTo: payload.priceTo,
        sizeFrom: payload.sizeFrom,
        sizeTo: payload.sizeTo,
        bedrooms: payload.bedrooms,
        bathrooms: payload.bathrooms,
        date: payload.arrival,
        listingId: payload.index,
        vi_prilet: payload.arrivalMode,
      };
      Promise.all([
        sendContactEmail(payload.email, data),
        sendAdminNotificationEmail(data),
      ]).catch((err) => {
        console.error("Email failed:", err);
      });
      res.status(201).json({ message: "Form created", form });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === FOREIGN_KEY_ERROR_CODE
      ) {
        return res.status(400).json({
          message: "Invalid form reference",
        });
      }
      console.error("form save error:", err);
      return res.status(500).json({ message: "Internal server error" });
    }
  },
);
router.get("/me", requireUser, async (req: AuthRequest, res) => {
  try {
    if (req.user?.userId) {
      const forms = await prisma.formulare.findMany({
        where: {
          uzivatelske_formulare: {
            some: {
              uzivatele_id: req.user.userId,
            },
          },
        },
        orderBy: { id: "desc" },
        select: fullFormSelect,
      });

      return res.json({ forms });
    }
  } catch (err) {
    console.error("user forms error:", err);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
});

export default router;
