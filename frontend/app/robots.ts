import type { MetadataRoute } from "next";
import { IS_LIVE, SITE_URL } from "./site";

export default function robots(): MetadataRoute.Robots {
  // Demo builds stay crawlable so search engines can see the "noindex" tag on
  // every page (blocking them here could still leave bare links in results).
  if (!IS_LIVE) return { rules: { userAgent: "*", allow: "/" } };

  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
