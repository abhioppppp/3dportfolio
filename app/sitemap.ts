import type { MetadataRoute } from "next";
import { buildSitemap, knownSiteUrl } from "@/lib/seo";

/** Empty until the domain is chosen (T-25): a sitemap of guessed URLs would point crawlers at the wrong site. */
export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap(knownSiteUrl(), new Date().toISOString().slice(0, 10));
}
