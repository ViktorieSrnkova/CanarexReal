import prisma from "../lib/db.js";
import {
  getIndexablePageUrls,
  getPublishedListingUrls,
  getPublishedNewsUrls,
  getAvailableListingLanguages,
  getPublishedListing,
} from "../services/SEO/publishedContent.service.js";

async function main() {
  const pages = getIndexablePageUrls();
  const listings = await getPublishedListingUrls();
  const news = await getPublishedNewsUrls();

  console.log("Pages:", pages.length);
  console.log("Listing URLs:", listings.length);
  console.log("News URLs:", news.length);

  console.log("Total URLs:", pages.length + listings.length + news.length);

  console.table(
    listings.slice(0, 10).map((item) => ({
      index: item.index,
      langId: item.langId,
      path: item.path,
      alternates: item.alternates.map((a) => a.lang).join(", "),
    })),
  );

  console.log(
    "Languages for 260009:",
    await getAvailableListingLanguages(260009),
  );

  console.log(
    "English translation exists:",
    !!(await getPublishedListing(260009, 1)),
  );

  console.log("Nonexistent listing:", await getPublishedListing(999999999, 2));

  console.table(
    news.map((item) => ({
      id: item.id,
      lang: item.lang,
      path: item.path,
    })),
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
