import { Router } from "express";
import { requireRole } from "../middleware/auth.js";
import prisma from "../lib/db.js";
import { fullFormSelect } from "../lib/prismaSelect.js";
import { parsePublicId } from "../utils/parsePublicId.js";
import { validateBody } from "../middleware/validate.js";
import { reviewSchema } from "../validation/common.schema.js";
import { ADMIN_ROLES } from "../constants/roles.js";

const router = Router();
router.use(requireRole(ADMIN_ROLES));

router.get("/", async (_req, res) => {
  try {
    const forms = await prisma.formulare.findMany({
      orderBy: [{ datum_vytvoreni: "desc" }, { id: "desc" }],
      select: {
        id: true,
        jmeno: true,
        prijmeni: true,
        email: true,
        telefon: true,
        datum_vytvoreni: true,
        revidovano: true,
        odkud_formular: {
          select: {
            nazev: true,
          },
        },

        typy_formulare: {
          select: {
            id: true,
            nazev: true,
          },
        },
      },
    });

    res.json({ forms });
  } catch (err) {
    console.error("forms all error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const id = parsePublicId(req.params.id);

    if (id === null) {
      return res.status(400).json({ message: "Invalid ID" });
    }

    const form = await prisma.formulare.findUnique({
      where: { id },
      select: fullFormSelect,
    });

    if (!form) {
      return res.status(404).json({ message: "Form not found" });
    }
    const normalized = {
      ...form,

      typy_nemovitosti: form.formulare_typy_nemovitosti.map((t) => ({
        id: t.typy_nemovitosti.id,
      })),
    };

    return res.json({ form: normalized });
  } catch (err) {
    console.error("forms one error:", err);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
});

router.patch("/:id/review", validateBody(reviewSchema), async (req, res) => {
  try {
    const id = parsePublicId(req.params.id);

    if (id === null) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const { revidovano } = req.body;

    const updated = await prisma.formulare.update({
      where: { id },
      data: { revidovano },
      select: {
        id: true,
        jmeno: true,
        prijmeni: true,
        email: true,
        telefon: true,
        datum_vytvoreni: true,
        pocet_loznic: true,
        pocet_koupelen: true,
        rozpocet_od: true,
        rozpocet_do: true,
        velikost_do: true,
        velikost_od: true,
        vi_prilet: true,
        index_inzeratu: true,
        prilet: true,
        revidovano: true,
        text_zpravy: true,
        odkud_formular: { select: { nazev: true } },
        typy_formulare: { select: { nazev: true } },
        formulare_typy_nemovitosti: {
          select: { typy_nemovitosti: { select: { id: true, kod: true } } },
        },
        uzivatelske_formulare: {
          select: { uzivatele: { select: { id: true, email: true } } },
          take: 1,
        },
      },
    });

    return res.json({ form: updated });
  } catch (err) {
    console.error("forms review toggle error:", err);
    return res.status(500).json({
      message: "Internal server error",
    });
  }
});

export default router;
