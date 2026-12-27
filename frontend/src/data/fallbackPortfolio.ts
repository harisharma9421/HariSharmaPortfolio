import type { PublicPortfolioData } from "@/types/portfolio";
import resumeData from "@/data/resume.json";

export const FALLBACK_PORTFOLIO: PublicPortfolioData = {
  profile: resumeData.profile,
  projects: resumeData.projects,
  skills: resumeData.skills,
  experiences: resumeData.experiences,
  achievements: resumeData.achievements,
  activeResume: resumeData.activeResume,
} as PublicPortfolioData;
