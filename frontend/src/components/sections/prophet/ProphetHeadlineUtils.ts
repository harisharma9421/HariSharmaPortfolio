import type {
  ProphetCommit,
  ProphetCommitCategory,
  ProphetFileChange,
} from "@/types/prophet";

/** Strips control chars and normalizes whitespace safely for display. */
export function sanitizeText(input: unknown, maxLen = 500): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, maxLen);
}

/**
 * Fixes malformed git author.name values like "=" or empty strings so the UI
 * never prints "By =". Falls back cleanly to GitHub login or "Hari Sharma".
 */
export function normalizeAuthorName(
  rawName: unknown,
  authorLogin: unknown,
  fallback = "Hari Sharma"
): string {
  const cleaned = sanitizeText(rawName, 100);
  if (cleaned.length >= 2 && /[A-Za-z0-9]/.test(cleaned)) {
    return cleaned;
  }
  const login = sanitizeText(authorLogin, 60);
  if (login.length >= 2 && /[A-Za-z0-9]/.test(login)) {
    return login;
  }
  return fallback;
}

const PREFIX_LABEL: Record<string, string> = {
  feat: "New Feature",
  fix: "Bug Fix",
  perf: "Performance",
  refactor: "Refactor",
  docs: "Documentation",
  style: "Styling",
  chore: "Maintenance",
  test: "Testing",
  build: "Build",
  ci: "Automation",
};

/**
 * Classifies a real commit into a meaningful newspaper engraving category
 * strictly from its commit message and changed filenames.
 */
export function classifyCommitCategory(
  message: string,
  files: ProphetFileChange[] = []
): ProphetCommitCategory {
  const text = message.toLowerCase();
  const names = files.map((f) => f.filename.toLowerCase()).join(" ");

  if (
    /\b(auth|security|password|jwt|token|encrypt|csrf|xss|oauth|bcrypt|permission|rbac|secret)\b/.test(
      text
    ) ||
    /(security|auth|login|password|token|oauth)/.test(names)
  ) {
    return "security";
  }

  if (
    /\b(docker|ci|cd|deploy|vercel|workflow|redis|infra|pipeline|build|config|env|nginx|k8s)\b/.test(
      text
    ) ||
    /(dockerfile|\.github|vercel\.json|next\.config|package\.json|pom\.xml|gradle)/.test(
      names
    )
  ) {
    return "infrastructure";
  }

  if (
    /\b(docs?|readme|comment|guide|license|changelog)\b/.test(text) ||
    (files.length > 0 && files.every((f) => /\.(md|txt|pdf|rst)$/i.test(f.filename)))
  ) {
    return "docs";
  }

  if (
    /\b(architect|schema|migrat|refactor|structure|modular|folder|database|jpa|entity|query|sql|index|soft delete|pagination|sorting|transaction)\b/.test(
      text
    )
  ) {
    return "architecture";
  }

  if (
    /\b(api|spring|java|controller|service|repository|backend|endpoint|rest|server|db|mysql|postgres|mongo|node|graphql)\b/.test(
      text
    ) ||
    /\.(java|kt|sql|py|go|rs)$/.test(names)
  ) {
    return "backend";
  }

  if (
    /\b(ui|ux|css|theme|style|dark mode|light mode|layout|navbar|modal|animation|font|responsive|component)\b/.test(
      text
    ) ||
    /\.(css|scss|tsx|jsx|svg|png|webp)$/.test(names)
  ) {
    return "ui";
  }

  return "general";
}

/**
 * Turns a real GitHub commit message (and optional real changed files) into an
 * honest, readable headline & summary without inventing unsupported claims.
 */
export function buildProphetHeadline(
  rawMessage: string,
  repoName: string,
  files: ProphetFileChange[] = [],
  additions: number | null = null,
  deletions: number | null = null
): {
  headline: string;
  summary: string;
} {
  const cleaned = sanitizeText(rawMessage, 1400);
  const lines = cleaned
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const firstLine = lines[0] || cleaned || repoName;
  const bodyLines = lines.slice(1).join(" ").trim();

  let headline = firstLine.charAt(0).toUpperCase() + firstLine.slice(1);
  const match = firstLine.match(/^([a-zA-Z]+)(?:\(([^)]+)\))?!?:\s*(.+)$/);
  if (match) {
    const rawType = match[1].toLowerCase();
    const scope = match[2] ? sanitizeText(match[2], 36) : "";
    const subject = sanitizeText(match[3], 140);
    const label = PREFIX_LABEL[rawType];
    const capSubject = subject.charAt(0).toUpperCase() + subject.slice(1);
    headline = label
      ? scope
        ? `${label} (${scope}): ${capSubject}`
        : `${label}: ${capSubject}`
      : capSubject;
  }

  const fileSummary = buildFileSummary(files, additions, deletions);
  const summary = bodyLines
    ? `${bodyLines.slice(0, 200)}${fileSummary ? ` ${fileSummary}` : ""}`
    : fileSummary
    ? `${firstLine.slice(0, 140)}. ${fileSummary}`
    : firstLine;

  return {
    headline: headline.slice(0, 150),
    summary: summary.slice(0, 320),
  };
}

function buildFileSummary(
  files: ProphetFileChange[],
  additions: number | null,
  deletions: number | null
): string {
  if (!files || files.length === 0) return "";
  const shortNames = files.slice(0, 3).map((f) => {
    const parts = f.filename.split("/");
    return parts[parts.length - 1] || f.filename;
  });
  const remaining = files.length - shortNames.length;
  const namePart =
    shortNames.join(", ") + (remaining > 0 ? ` and ${remaining} more` : "");
  const deltaPart =
    additions !== null && deletions !== null
      ? ` (+${additions} / -${deletions} lines)`
      : "";
  return `Touched ${files.length} file${files.length === 1 ? "" : "s"}: ${namePart}${deltaPart}.`;
}

/**
 * Strips characters absent from the local HARRYP__.TTF font (— • & #)
 * so headlines rendered in the Harry Potter font never show tofu glyphs.
 */
export function cleanForHarryFont(text: string): string {
  return text
    .replace(/—|–/g, "-")
    .replace(/•/g, "|")
    .replace(/&/g, "and")
    .replace(/#/g, "No.");
}

export function formatProphetDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatProphetDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatTimeAgo(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(ms) || ms < 0) return "just now";
  const mins = Math.floor(ms / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export function getCommitDeltaLabel(commit: ProphetCommit): string {
  if (!commit.statsLoaded || commit.filesChanged === null) {
    return "Click article to load changed files";
  }
  return `${commit.filesChanged} file${commit.filesChanged === 1 ? "" : "s"} · +${commit.additions ?? 0} / -${commit.deletions ?? 0}`;
}

export function getCategoryLabel(category: ProphetCommitCategory): string {
  switch (category) {
    case "backend":
      return "Backend & APIs";
    case "infrastructure":
      return "Infrastructure";
    case "docs":
      return "Records & Docs";
    case "security":
      return "Security Wards";
    case "architecture":
      return "Architecture";
    case "ui":
      return "Interface Craft";
    default:
      return "Code Dispatch";
  }
}
