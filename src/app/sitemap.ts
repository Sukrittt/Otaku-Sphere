import { siteConfig } from "@/config";
import { type MetadataRoute } from "next";

// Only pages that can be opened without signing in.
const routes = ["", "/leaderboard", "/about", "/contact", "/privacy", "/terms"];

export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map((route) => ({ url: `${siteConfig.url}${route}` }));
}
