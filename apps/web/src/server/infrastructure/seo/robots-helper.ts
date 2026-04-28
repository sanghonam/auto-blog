import type { MetadataRoute } from "next";

/**
 * Build the robots.txt configuration.
 */
export function buildRobotsConfig(siteUrl: string): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
