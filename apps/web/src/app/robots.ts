import type { MetadataRoute } from "next";
import { buildRobotsConfig } from "@/server/infrastructure/seo/robots-helper";
import { SITE_URL } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  return buildRobotsConfig(SITE_URL);
}
