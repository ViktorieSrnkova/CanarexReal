import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import adminRoutes from "./routes/admin-login.js";
import dashboardRoutes from "./routes/dashboard.js";
import authRoutes from "./routes/user-auth.js";
import userRoutes from "./routes/user.js";
import favoritesRouter from "./routes/favorites.js";
import adminListingsRouter from "./routes/listings-management.js";
import listingsRouter from "./routes/listings.js";
import newsRouter from "./routes/news.js";
import adminNewsRouter from "./routes/news-management.js";
import formsManagementRouter from "./routes/forms-management.js";
import filesRouter from "./routes/images.js";
import sitemapRouter from "./routes/SEO/sitemap.routes.js";
import formsRouter from "./routes/forms.js";
import mediaRoutes from "./routes/admin-media.js";
import cors from "cors";
import cron from "node-cron";
import { cleanupTempImages } from "./jobs/cleanupImage.js";
import { testSMTP } from "./services/email.js";
import { langMiddleware } from "./middleware/lang.js";
import htmlRouter from "./routes/SEO/html.routes.js";
import metadataRouter from "./routes/SEO/metadata.routes.js";
import type { ErrorRequestHandler } from "express";

const app = express();
app.set("trust proxy", 1);

const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);
app.use(express.json());
const jsonErrorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    res.status(400).json({
      message: "Invalid JSON body",
    });
    return;
  }

  if (err.type === "entity.too.large") {
    res.status(413).json({
      message: "Request body is too large",
    });
    return;
  }

  next(err);
};

app.use(jsonErrorHandler);
app.use(cookieParser());
app.use(langMiddleware);

app.use("/api/admin", adminRoutes);
app.use("/api/admin/listings", adminListingsRouter);
app.use("/api/admin/aktuality", adminNewsRouter);
app.use("/api/admin/forms-management", formsManagementRouter);
app.use("/api/admin/dashboard", dashboardRoutes);
app.use("/api/admin/media", mediaRoutes);

app.use("/api/listings", listingsRouter);
app.use("/api/news", newsRouter);
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/favorites", favoritesRouter);
app.use("/api/forms", formsRouter);
app.use("/api/seo", metadataRouter);
app.use("/api/files", filesRouter);
app.use("/", sitemapRouter);
app.use("/", htmlRouter);
//app.use("/api/admin/uploads", express.static("uploads"));

app.get("/", (req, res) => {
  res.send("Backend is running 🚀");
});

cron.schedule("0 * * * *", async () => {
  console.log("Running cleanup job...");
  await cleanupTempImages();
});

const PORT = Number(process.env.PORT) || 3000;
console.log("NODE_ENV:", process.env.NODE_ENV);
app.listen(PORT, "127.0.0.1", () => {
  testSMTP();
  console.log(`Server running on ${PORT}`);
});
