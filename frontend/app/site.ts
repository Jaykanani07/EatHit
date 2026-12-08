/* Site-wide details used by metadata, the sitemap, robots.txt and structured data.

   Demo vs live:
   - Demo (default): NEXT_PUBLIC_SITE_URL is not set. Links and share cards use the
     Vercel address automatically, and search engines are told not to list the site.
   - Live: set NEXT_PUBLIC_SITE_URL to the real address (e.g. https://eathitfoods.com)
     in Vercel → Settings → Environment Variables, then redeploy. The site becomes
     indexable and every canonical/share link points at that address. */

const LIVE_URL = process.env.NEXT_PUBLIC_SITE_URL?.trim();
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;

/** True only when the real domain is configured: search engines may list the site. */
export const IS_LIVE = Boolean(LIVE_URL);

export const SITE_URL = (
  LIVE_URL || (vercelHost ? `https://${vercelHost}` : "http://localhost:3000")
).replace(/\/+$/, "");

export const SITE_NAME = "EatHit";
export const SITE_TITLE = "EatHit: The Flavour You Have Never Tasted";
export const LEGAL_NAME = "EatHit Foods";
export const SITE_TAGLINE = "The Crunch of India";
export const SITE_DESCRIPTION =
  "EatHit Lite khakhra: thin, crispy Gujarati khakhra that is 100% roasted, never fried. Five flavours — Masala, Methi, Jeera, Lasan and Plain — at Patel Brothers, Subzi Mandi and Indian grocery stores across the US.";

export const CONTACT_EMAIL = "hello@eathitfoods.com";
export const INSTAGRAM_URL = "https://www.instagram.com/eathitfoods";

/** Render a JSON-LD object safely inside a <script> tag. */
export const jsonLd = (data: object) => ({
  __html: JSON.stringify(data).replace(/</g, "\\u003c"),
});

/** Per-page metadata: its own title, description, canonical address and share-card text. */
export function pageMeta({ title, description, path }: { title: string; description: string; path: string }) {
  return {
    title: { absolute: SITE_TITLE },
    description,
    alternates: { canonical: path },
    openGraph: { type: "website" as const, siteName: SITE_NAME, locale: "en_US", url: path, title: `${title} | ${SITE_NAME}`, description },
    twitter: { card: "summary_large_image" as const, title: `${title} | ${SITE_NAME}`, description },
  };
}
