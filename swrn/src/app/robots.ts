import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/bag", "/checkout", "/account", "/api/"] },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
