export const SEO_CONFIG = {
  siteName: "CanarexReal",

  frontendIndexPath:
    process.env.FRONTEND_INDEX_PATH || "/var/www/canarexreal/public/index.html",

  apiBaseUrl: "https://api.canarexreal.com",

  defaultTitle: "CanarexReal",

  descriptionMaxLength: 160,
} as const;
