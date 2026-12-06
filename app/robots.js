import { SITE_URL } from "./lib/storeConfig";

const BASE_URL = SITE_URL;

export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/Account/",
        "/reset-password/",
        "/activate-account/",
      ],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
