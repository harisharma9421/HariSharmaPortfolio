import type { MetadataRoute } from "next";
import { FALLBACK_PORTFOLIO } from "@/data/fallbackPortfolio";

const RAW_SITE_URL =
  process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "");

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = RAW_SITE_URL ? RAW_SITE_URL.replace(/\/+$/, "") : "https://example.com";
  const routes = [
    "",
    "/about",
    "/projects",
    "/skills",
    "/experience",
    "/achievements",
    "/daily-prophet",
    "/resume",
    "/contact",
    "/recruiter",
  ];
  const projectRoutes = FALLBACK_PORTFOLIO.projects.map((p) => `/projects/${p.slug}`);
  const now = new Date();

  return [...routes, ...projectRoutes].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
