import prisma from "../lib/db.js";

type FxRates = {
  CZK: number;
  GBP: number;
};

const FX_CACHE_ID = 1;
const CACHE_TTL = 24 * 60 * 60 * 1000;
const RETRY_DELAY = 15 * 60 * 1000;

let refreshPromise: Promise<FxRates> | null = null;
let lastFailedRefresh = 0;

function isValidRate(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

async function loadFxRates(): Promise<FxRates> {
  const cached = await prisma.fx_rates.findUnique({
    where: { id: FX_CACHE_ID },
  });

  if (cached) {
    const age = Date.now() - cached.fetched_at.getTime();

    const recentlyFailed = Date.now() - lastFailedRefresh < RETRY_DELAY;

    if (age < CACHE_TTL || recentlyFailed) {
      return {
        CZK: cached.czk,
        GBP: cached.gbp,
      };
    }
  }

  try {
    const response = await fetch(
      "https://api.frankfurter.app/latest?from=EUR&to=CZK,GBP",
      {
        redirect: "follow",
        signal: AbortSignal.timeout(10000),
      },
    );

    if (!response.ok) {
      throw new Error(`FX API returned ${response.status}`);
    }

    const data = await response.json();

    const czk = data.rates?.CZK;
    const gbp = data.rates?.GBP;
    const rateDate = new Date(data.date);

    if (
      !isValidRate(czk) ||
      !isValidRate(gbp) ||
      Number.isNaN(rateDate.getTime())
    ) {
      throw new Error("Invalid FX API response");
    }

    const values = {
      czk,
      gbp,
      rate_date: rateDate,
      fetched_at: new Date(),
    };

    await prisma.fx_rates.upsert({
      where: { id: FX_CACHE_ID },
      create: {
        id: FX_CACHE_ID,
        ...values,
      },
      update: values,
    });

    lastFailedRefresh = 0;

    console.log(`[FX] Rates refreshed: ${data.date}`);

    return {
      CZK: czk,
      GBP: gbp,
    };
  } catch (err) {
    lastFailedRefresh = Date.now();

    console.error("[FX] Failed to refresh rates:", err);

    if (cached) {
      return {
        CZK: cached.czk,
        GBP: cached.gbp,
      };
    }

    throw err;
  }
}

export function getFxRates(): Promise<FxRates> {
  if (!refreshPromise) {
    refreshPromise = loadFxRates().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}
