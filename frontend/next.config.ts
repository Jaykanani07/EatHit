import type { NextConfig } from "next";

// Live only when the real domain is configured (see app/site.ts).
const isLive = Boolean(process.env.NEXT_PUBLIC_SITE_URL?.trim());

const nextConfig: NextConfig = {
  // One address per page: send the old duplicate URLs to the main ones so
  // search engines don't split rankings between copies.
  async redirects() {
    return [
      { source: "/product", destination: "/products", permanent: true },
      { source: "/contact-us", destination: "/contact", permanent: true },
    ];
  },
  // On demo deployments, also mark images, the sitemap and every other file as
  // "don't list in search results".
  async headers() {
    if (isLive) return [];
    return [{ source: "/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
