import { FALLBACK_PORTFOLIO } from "@/data/fallbackPortfolio";
import type { Project, PublicPortfolioData } from "@/types/portfolio";

/**
 * Static JSON-driven portfolio data loader.
 * Edit `src/data/resume.json` to update any profile, project, skill, experience, or education field.
 */
export async function getPortfolioData(): Promise<PublicPortfolioData> {
  return FALLBACK_PORTFOLIO;
}

export async function getProjectData(slug: string): Promise<Project | null> {
  return FALLBACK_PORTFOLIO.projects.find((p) => p.slug === slug) ?? null;
}
