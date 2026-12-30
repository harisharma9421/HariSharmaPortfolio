export interface ProphetFileChange {
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  changes: number;
}

export type ProphetCommitCategory =
  | "backend"
  | "infrastructure"
  | "docs"
  | "security"
  | "architecture"
  | "ui"
  | "general";

export interface ProphetCommit {
  sha: string;
  shortSha: string;
  repoName: string;
  repoUrl: string;
  message: string;
  headline: string;
  summary: string;
  category: ProphetCommitCategory;
  authorName: string;
  authorLogin: string | null;
  date: string; // ISO 8601
  url: string;
  statsLoaded: boolean;
  filesChanged: number | null;
  additions: number | null;
  deletions: number | null;
  files: ProphetFileChange[];
}

export interface ProphetRepoSummary {
  name: string;
  description: string | null;
  url: string;
  language: string | null;
  stars: number;
  forks: number;
  updatedAt: string;
  pushedAt: string;
  fetchedCommitsCount: number;
}

export interface ProphetContributionDay {
  date: string; // YYYY-MM-DD
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

export interface ProphetMonthlyStat {
  month: string; // YYYY-MM
  label: string; // e.g. Dec '26
  count: number;
}

export interface ProphetPayload {
  username: string;
  profileUrl: string;
  avatarUrl: string | null;
  publicRepos: number;
  reposScanned: number;
  followers: number;
  source: "graphql+rest" | "rest" | "cache";
  isCompleteCalendar: boolean;
  periodLabel: string;
  commitsInLast30Days: number;
  totalContributionsYear: number | null;
  totalCommitContributionsYear: number | null;
  totalContributionsFetched: number;
  monthlyStats: ProphetMonthlyStat[];
  calendar: ProphetContributionDay[];
  recentRepos: ProphetRepoSummary[];
  repoNames: string[];
  commits: ProphetCommit[];
  lastSyncedAt: string;
  rateLimitNote?: string;
}

export interface ProphetCommitDetail {
  repoName: string;
  sha: string;
  filesChanged: number;
  additions: number;
  deletions: number;
  files: ProphetFileChange[];
  url: string;
  message: string;
  date: string;
  authorName: string;
  authorLogin: string | null;
}
