export type ProjectCategory = "FULL_STACK" | "BACKEND" | "FRONTEND" | "MOBILE" | "AI_ML";
export type ProjectStatus = "PRODUCTION" | "ACTIVE" | "OPEN_SOURCE" | "ARCHIVED";
export type HouseTheme = "GRYFFINDOR" | "SLYTHERIN" | "RAVENCLAW" | "HUFFLEPUFF";

export type DisciplineCategory =
  | "PROGRAMMING_LANGUAGES"
  | "FRONTEND"
  | "BACKEND"
  | "DATABASES"
  | "CLOUD_DEVOPS"
  | "DEV_TOOLS";

export type ExperienceType = "WORK" | "INTERNSHIP" | "EDUCATION" | "MILESTONE";
export type AchievementCategory = "CERTIFICATION" | "HACKATHON" | "AWARD" | "EXTRACURRICULAR";
export type MessageStatus = "UNREAD" | "READ" | "REPLIED" | "ARCHIVED";

export interface PortfolioProfile {
  id: number;
  fullName: string;
  title: string;
  tagline: string;
  heroDescription: string;
  aboutIntro: string;
  educationSummary: string;
  careerObjectives: string;
  developerJourney: string;
  technicalInterests: string;
  availableForHire: boolean;
  location: string;
  contactEmail: string;
  githubUrl: string;
  linkedinUrl: string;
  portraitUrl?: string | null;
  updatedAt?: string;
}

export interface Project {
  id: number;
  slug: string;
  title: string;
  shortDescription: string;
  problemStatement: string;
  solutionOverview: string;
  architectureNotes?: string | null;
  engineeringDecisions?: string | null;
  features: string[];
  techStack: string[];
  metrics: string[];
  screenshots: string[];
  category: ProjectCategory;
  status: ProjectStatus;
  houseTheme: HouseTheme;
  roleLabel?: string | null;
  timelineLabel?: string | null;
  githubUrl?: string | null;
  liveDemoUrl?: string | null;
  thumbnailUrl?: string | null;
  displayOrder: number;
  featured: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Skill {
  id: number;
  name: string;
  category: DisciplineCategory;
  iconKey?: string | null;
  displayOrder: number;
}

export interface Experience {
  id: number;
  title: string;
  organization: string;
  period: string;
  type: ExperienceType;
  description: string;
  highlights: string[];
  techRunes: string[];
  displayOrder: number;
}

export interface Achievement {
  id: number;
  title: string;
  issuer: string;
  issueDate: string;
  category: AchievementCategory;
  description: string;
  credentialId?: string | null;
  verificationUrl?: string | null;
  certificateImageUrl?: string | null;
  frameStyle: "ARCH" | "RECTANGLE";
  displayOrder: number;
}

export interface ResumeDocument {
  id: number;
  originalFilename: string;
  storedFilename: string;
  versionLabel: string;
  fileSizeBytes: number;
  contentType: string;
  active: boolean;
  uploadedAt: string;
}

export interface ContactMessage {
  id: number;
  fullName: string;
  email: string;
  companyName?: string | null;
  subject: string;
  purpose: string;
  message: string;
  referenceCode: string;
  status: MessageStatus;
  createdAt: string;
}

export interface PublicPortfolioData {
  profile: PortfolioProfile;
  projects: Project[];
  skills: Skill[];
  experiences: Experience[];
  achievements: Achievement[];
  activeResume: ResumeDocument | null;
}

export interface AdminOverviewData {
  totalVisitors: number;
  unreadMessages: number;
  publishedProjects: number;
  activeResume: ResumeDocument | null;
  availableForHire: boolean;
  trafficSeries: { date: string; count: number }[];
  recentMessages: ContactMessage[];
}

export type ExperienceMode = "immersive" | "lightweight" | "recruiter";

export type FrameVariant = "gold" | "wood" | "bronze" | "silver" | "emerald" | "burgundy";

export interface Certificate {
  id: string;
  sourceFilename: string;
  title: string;
  issuer?: string | null;
  issueDate?: string | null;
  category: string;
  description?: string | null;
  credentialId?: string | null;
  thumbnail: string;
  originalFile: string;
  fileType: string;
  fileSizeBytes: number;
  width: number;
  height: number;
  orientation: "landscape" | "portrait";
  verificationUrl?: string | null;
  skills: string[];
  featured: boolean;
  frameVariant: FrameVariant;
  needsManualReview: boolean;
  duplicateNote?: string | null;
  sha256Short: string;
}

export interface CertificateManifest {
  generatedFrom: string;
  totalDetected: number;
  totalImported: number;
  duplicates: { file: string; duplicateOf: string }[];
  manualReviewRequired: string[];
  certificates: Certificate[];
}

export const DISCIPLINE_META: Record<
  DisciplineCategory,
  { professional: string; magical: string; house: HouseTheme; roman: string }
> = {
  PROGRAMMING_LANGUAGES: {
    professional: "Programming Languages",
    magical: "The Fundamental Spells",
    house: "GRYFFINDOR",
    roman: "I",
  },
  FRONTEND: {
    professional: "Frontend Development",
    magical: "Charms",
    house: "RAVENCLAW",
    roman: "II",
  },
  BACKEND: {
    professional: "Backend Development",
    magical: "Defence Against the Dark Arts",
    house: "SLYTHERIN",
    roman: "III",
  },
  DATABASES: {
    professional: "Databases",
    magical: "Ancient Runes",
    house: "HUFFLEPUFF",
    roman: "IV",
  },
  CLOUD_DEVOPS: {
    professional: "Cloud and DevOps (Learning)",
    magical: "Transfiguration",
    house: "SLYTHERIN",
    roman: "V",
  },
  DEV_TOOLS: {
    professional: "Development Tools",
    magical: "The Room of Requirement",
    house: "GRYFFINDOR",
    roman: "VI",
  },
};
