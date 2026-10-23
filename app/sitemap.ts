import type { MetadataRoute } from "next";
import { buildSitemap, withSitemapFailureLog } from "../lib/sitemap";

// Single sitemap at /sitemap.xml (the URL submitted in Search Console) listing every public URL.
// Regenerated at most every 6 hours. If regeneration throws, the previous cached copy keeps serving.
export const revalidate = 21600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return withSitemapFailureLog("sitemap", buildSitemap);
}
