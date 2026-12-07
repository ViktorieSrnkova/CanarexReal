import { Router } from "express";
import { requireRole } from "../middleware/auth.js";
import prisma from "../lib/db.js";
import { ADMIN_ROLES } from "../constants/roles.js";

const NEW_FORM_THRESHOLD_DAYS = 5;

const router = Router();
router.use(requireRole(ADMIN_ROLES));

router.get("/", async (_req, res) => {
  const [listingsTotal, latestListing, lastIndex] = await Promise.all([
    prisma.inzeraty.count(),
    prisma.inzeraty.findFirst({
      orderBy: { datum_vytvoreni: "desc" },
      select: {
        datum_vytvoreni: true,
        reprezentativni: true,
      },
    }),
    prisma.inzeraty.findFirst({
      orderBy: { index: "desc" },
      select: { index: true },
    }),
  ]);

  const [newsTotal, latestNews] = await Promise.all([
    prisma.aktuality.count(),
    prisma.aktuality.findFirst({
      orderBy: { datum_vytvoreni: "desc" },
      select: { datum_vytvoreni: true },
    }),
  ]);

  const latestNewsVisibility = await prisma.aktuality.findFirst({
    orderBy: { datum_vytvoreni: "desc" },
    select: { viditelnost: true },
  });

  const newFormCutoff = new Date();

  newFormCutoff.setDate(newFormCutoff.getDate() - NEW_FORM_THRESHOLD_DAYS);

  const [latestForm, formsUnprocessed, formsNew, formInfo] = await Promise.all([
    prisma.formulare.findFirst({
      orderBy: { datum_vytvoreni: "desc" },
      select: { datum_vytvoreni: true },
    }),
    prisma.formulare.count({
      where: { revidovano: false },
    }),

    prisma.formulare.count({
      where: {
        revidovano: false,
        datum_vytvoreni: {
          gte: newFormCutoff,
        },
      },
    }),
    prisma.formulare.findFirst({
      orderBy: { datum_vytvoreni: "desc" },
      select: { jmeno: true, prijmeni: true },
    }),
  ]);

  res.json({
    listings: {
      total: listingsTotal,
      visible: latestListing?.reprezentativni,
      latestCreated: latestListing?.datum_vytvoreni ?? null,
      lastIndex: lastIndex?.index ?? null,
    },
    news: {
      total: newsTotal,
      visible: latestNewsVisibility?.viditelnost,
      latestCreated: latestNews?.datum_vytvoreni ?? null,
    },
    forms: {
      new: formsNew,
      unprocessed: formsUnprocessed,
      latestCreated: latestForm?.datum_vytvoreni ?? null,
      name: formInfo?.jmeno,
      surname: formInfo?.prijmeni,
    },
  });
});
export default router;
