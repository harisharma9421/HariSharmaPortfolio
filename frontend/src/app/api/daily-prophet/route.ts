import { NextRequest, NextResponse } from "next/server";
import {
  buildProphetHeadline,
  classifyCommitCategory,
  normalizeAuthorName,
  sanitizeText,
} from "@/components/sections/prophet/ProphetHeadlineUtils";
import type {
  ProphetCommit,
  ProphetCommitDetail,
  ProphetContributionDay,
  ProphetFileChange,
  ProphetMonthlyStat,
  ProphetPayload,
  ProphetRepoSummary,
} from "@/types/prophet";

const GITHUB_USERNAME = "harisharma9421";
const REVALIDATE_SECONDS = 900; // 15 minutes
const SAFE_REPO_RE = /^[A-Za-z0-9_.-]{1,100}$/;
const SAFE_SHA_RE = /^[a-fA-F0-9]{7,40}$/;

// In-memory last-good snapshot so temporary GitHub rate-limits/outages degrade gracefully
let lastGoodPayload: ProphetPayload | null = null;
let lastFetchedMs = 0;

function hasToken(): boolean {
  return Boolean(process.env.GITHUB_TOKEN || process.env.GH_TOKEN);
}

function githubHeaders(): HeadersInit {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "HariSharmaPortfolio-DailyProphet",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function getLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 6) return 3;
  return 4;
}

function buildRestCalendar(commits: ProphetCommit[]): {
  calendar: ProphetContributionDay[];
  monthlyStats: ProphetMonthlyStat[];
  commitsInLast30Days: number;
} {
  const dayCounts = new Map<string, number>();
  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(now.getDate() - 29);

  let commitsInLast30Days = 0;

  for (const c of commits) {
    const dt = new Date(c.date);
    if (Number.isNaN(dt.getTime())) continue;
    const key = dt.toISOString().slice(0, 10);
    dayCounts.set(key, (dayCounts.get(key) || 0) + 1);
    if (dt >= thirtyDaysAgo) commitsInLast30Days += 1;
  }

  // Last 182 days (26 weeks) aligned so every column starts on Sunday
  const calendar: ProphetContributionDay[] = [];
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const start = new Date(end);
  start.setUTCDate(end.getUTCDate() - 181);
  // Shift start back to previous Sunday so day-of-week rows align accurately
  start.setUTCDate(start.getUTCDate() - start.getUTCDay());

  const cursor = new Date(start);
  while (cursor <= end) {
    const key = cursor.toISOString().slice(0, 10);
    const count = dayCounts.get(key) || 0;
    calendar.push({ date: key, count, level: getLevel(count) });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  const monthlyMap = new Map<string, number>();
  for (let m = 5; m >= 0; m--) {
    const d = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    monthlyMap.set(key, 0);
  }
  for (const c of commits) {
    const dt = new Date(c.date);
    if (Number.isNaN(dt.getTime())) continue;
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
    if (monthlyMap.has(key)) {
      monthlyMap.set(key, (monthlyMap.get(key) || 0) + 1);
    }
  }

  const monthlyStats: ProphetMonthlyStat[] = Array.from(monthlyMap.entries()).map(
    ([month, count]) => {
      const [y, m] = month.split("-").map(Number);
      const label = new Date(y, m - 1, 1).toLocaleDateString("en-US", {
        month: "short",
      });
      return { month, label, count };
    }
  );

  return { calendar, monthlyStats, commitsInLast30Days };
}

async function fetchGraphQLContributions(): Promise<{
  totalContributions: number;
  totalCommitContributions: number;
  calendar: ProphetContributionDay[];
  monthlyStats: ProphetMonthlyStat[];
  commitsInLast30Days: number;
} | null> {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  if (!token) return null;

  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          totalCommitContributions
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
  `;

  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "HariSharmaPortfolio-DailyProphet",
      },
      body: JSON.stringify({ query, variables: { login: GITHUB_USERNAME } }),
      next: { revalidate: REVALIDATE_SECONDS },
    });
    if (!res.ok) return null;
    const json = await res.json();
    const collection = json?.data?.user?.contributionsCollection;
    const cal = collection?.contributionCalendar;
    if (!cal?.weeks) return null;

    const allDays: ProphetContributionDay[] = [];
    for (const week of cal.weeks) {
      for (const day of week.contributionDays || []) {
        const count = Number(day.contributionCount) || 0;
        allDays.push({
          date: sanitizeText(day.date, 16),
          count,
          level: getLevel(count),
        });
      }
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
    const commitsInLast30Days = allDays
      .filter((d) => new Date(d.date) >= thirtyDaysAgo)
      .reduce((acc, d) => acc + d.count, 0);

    const monthTotals = new Map<string, number>();
    for (const d of allDays) {
      const mKey = d.date.slice(0, 7);
      monthTotals.set(mKey, (monthTotals.get(mKey) || 0) + d.count);
    }
    const last6Months = Array.from(monthTotals.entries()).slice(-6);
    const monthlyStats: ProphetMonthlyStat[] = last6Months.map(([month, count]) => {
      const [y, m] = month.split("-").map(Number);
      const label = new Date(y, m - 1, 1).toLocaleDateString("en-US", {
        month: "short",
      });
      return { month, label, count };
    });

    return {
      totalContributions: Number(cal.totalContributions) || 0,
      totalCommitContributions: Number(collection.totalCommitContributions) || 0,
      calendar: allDays, // Full 365-day calendar
      monthlyStats,
      commitsInLast30Days,
    };
  } catch {
    return null;
  }
}

async function fetchCommitDetail(
  repoName: string,
  sha: string
): Promise<ProphetCommitDetail | null> {
  const res = await fetch(
    `https://api.github.com/repos/${GITHUB_USERNAME}/${encodeURIComponent(repoName)}/commits/${encodeURIComponent(sha)}`,
    {
      headers: githubHeaders(),
      next: { revalidate: 3600 },
    }
  );
  if (!res.ok) return null;
  const data = await res.json();
  const files: ProphetFileChange[] = Array.isArray(data.files)
    ? data.files.slice(0, 60).map((f: Record<string, unknown>) => ({
        filename: sanitizeText(f.filename, 260),
        status: sanitizeText(f.status, 30) || "modified",
        additions: Number(f.additions) || 0,
        deletions: Number(f.deletions) || 0,
        changes: Number(f.changes) || 0,
      }))
    : [];

  const authorLogin = data.author?.login ? sanitizeText(data.author.login, 60) : null;

  return {
    repoName,
    sha: sanitizeText(data.sha, 45),
    filesChanged: Array.isArray(data.files) ? data.files.length : 0,
    additions: Number(data.stats?.additions) || 0,
    deletions: Number(data.stats?.deletions) || 0,
    files,
    url: sanitizeText(data.html_url, 300),
    message: sanitizeText(data.commit?.message, 1500),
    date: sanitizeText(data.commit?.author?.date || data.commit?.committer?.date, 40),
    authorName: normalizeAuthorName(data.commit?.author?.name, authorLogin),
    authorLogin,
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const reqRepo = searchParams.get("repo");
  const reqSha = searchParams.get("sha");

  // On-demand commit detail lookup (keeps initial API usage minimal)
  if (reqRepo && reqSha) {
    if (!SAFE_REPO_RE.test(reqRepo) || !SAFE_SHA_RE.test(reqSha)) {
      return NextResponse.json(
        { error: "Invalid repository or commit SHA." },
        { status: 400 }
      );
    }
    try {
      const detail = await fetchCommitDetail(reqRepo, reqSha);
      if (!detail) {
        return NextResponse.json(
          { error: "Commit details could not be retrieved from GitHub right now." },
          { status: 502 }
        );
      }
      return NextResponse.json(detail, {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      });
    } catch {
      return NextResponse.json(
        { error: "Network error reaching GitHub." },
        { status: 503 }
      );
    }
  }

  // Serve fresh in-memory cache if younger than 15 minutes
  if (lastGoodPayload && Date.now() - lastFetchedMs < REVALIDATE_SECONDS * 1000) {
    return NextResponse.json(lastGoodPayload, {
      headers: {
        "Cache-Control": `public, s-maxage=${REVALIDATE_SECONDS}, stale-while-revalidate=3600`,
      },
    });
  }

  const headers = githubHeaders();
  const authenticated = hasToken();
  const maxReposToScan = authenticated ? 18 : 10;
  const commitsPerRepo = authenticated ? 12 : 8;
  const detailPrefetchCount = authenticated ? 10 : 6;

  try {
    const [userRes, reposRes, gqlData] = await Promise.all([
      fetch(`https://api.github.com/users/${GITHUB_USERNAME}`, {
        headers,
        next: { revalidate: REVALIDATE_SECONDS },
      }),
      fetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=pushed&per_page=100`,
        {
          headers,
          next: { revalidate: REVALIDATE_SECONDS },
        }
      ),
      fetchGraphQLContributions(),
    ]);

    if (!userRes.ok || !reposRes.ok) {
      if (lastGoodPayload) {
        return NextResponse.json(
          {
            ...lastGoodPayload,
            source: "cache",
            rateLimitNote:
              userRes.status === 403 || reposRes.status === 403
                ? "GitHub API rate limit reached — displaying last synced edition."
                : "GitHub temporarily unavailable — displaying last synced edition.",
          },
          {
            headers: {
              "Cache-Control": "public, s-maxage=120, stale-while-revalidate=1800",
            },
          }
        );
      }
      return NextResponse.json(
        {
          error:
            userRes.status === 403 || reposRes.status === 403
              ? "GitHub API rate limit reached. Add GITHUB_TOKEN in server environment variables or retry shortly."
              : `GitHub API returned HTTP ${!userRes.ok ? userRes.status : reposRes.status}.`,
        },
        { status: userRes.status === 403 || reposRes.status === 403 ? 429 : 502 }
      );
    }

    const userJson = await userRes.json();
    const rawRepos = (await reposRes.json()) as Record<string, unknown>[];
    const publicNonForkRepos = rawRepos.filter((r) => !r.fork && !r.private);

    const reposToScan = publicNonForkRepos.slice(0, maxReposToScan);
    const repoCommitCountMap = new Map<string, number>();

    const commitLists = await Promise.allSettled(
      reposToScan.map(async (repo) => {
        const repoName = sanitizeText(repo.name, 100);
        const repoUrl = sanitizeText(repo.html_url, 260);
        const cRes = await fetch(
          `https://api.github.com/repos/${GITHUB_USERNAME}/${encodeURIComponent(repoName)}/commits?per_page=${commitsPerRepo}`,
          { headers, next: { revalidate: REVALIDATE_SECONDS } }
        );
        if (!cRes.ok) return [] as ProphetCommit[];
        const list = (await cRes.json()) as Record<string, unknown>[];
        repoCommitCountMap.set(repoName, list.length);
        return list.map((item) => {
          const sha = sanitizeText(item.sha, 45);
          const commitObj = (item.commit || {}) as Record<string, unknown>;
          const authorObj = (commitObj.author || {}) as Record<string, unknown>;
          const committerObj = (commitObj.committer || {}) as Record<string, unknown>;
          const ghAuthorObj = (item.author || {}) as Record<string, unknown>;
          const authorLogin = ghAuthorObj.login
            ? sanitizeText(ghAuthorObj.login, 60)
            : null;
          const rawMsg = sanitizeText(commitObj.message, 1500);
          const { headline, summary } = buildProphetHeadline(rawMsg, repoName);
          return {
            sha,
            shortSha: sha.slice(0, 7),
            repoName,
            repoUrl,
            message: rawMsg,
            headline,
            summary,
            category: classifyCommitCategory(rawMsg),
            authorName: normalizeAuthorName(authorObj.name, authorLogin),
            authorLogin,
            date: sanitizeText(authorObj.date || committerObj.date, 40),
            url: sanitizeText(item.html_url, 300),
            statsLoaded: false,
            filesChanged: null,
            additions: null,
            deletions: null,
            files: [],
          };
        });
      })
    );

    const allCommits: ProphetCommit[] = [];
    for (const res of commitLists) {
      if (res.status === "fulfilled") {
        allCommits.push(...res.value);
      }
    }
    allCommits.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // Pre-fetch detailed stats & changed files for latest commits
    const detailTargets = allCommits.slice(0, detailPrefetchCount);
    const detailResults = await Promise.allSettled(
      detailTargets.map((c) => fetchCommitDetail(c.repoName, c.sha))
    );
    detailResults.forEach((res, idx) => {
      if (res.status === "fulfilled" && res.value) {
        const d = res.value;
        const target = detailTargets[idx];
        target.statsLoaded = true;
        target.filesChanged = d.filesChanged;
        target.additions = d.additions;
        target.deletions = d.deletions;
        target.files = d.files;
        target.authorName = d.authorName;
        target.authorLogin = d.authorLogin;
        target.category = classifyCommitCategory(target.message, d.files);
        const enriched = buildProphetHeadline(
          target.message,
          target.repoName,
          d.files,
          d.additions,
          d.deletions
        );
        target.headline = enriched.headline;
        target.summary = enriched.summary;
      }
    });

    const recentRepos: ProphetRepoSummary[] = publicNonForkRepos.slice(0, 8).map((r) => {
      const name = sanitizeText(r.name, 100);
      return {
        name,
        description: r.description ? sanitizeText(r.description, 200) : null,
        url: sanitizeText(r.html_url, 260),
        language: r.language ? sanitizeText(r.language, 40) : null,
        stars: Number(r.stargazers_count) || 0,
        forks: Number(r.forks_count) || 0,
        updatedAt: sanitizeText(r.updated_at, 40),
        pushedAt: sanitizeText(r.pushed_at, 40),
        fetchedCommitsCount: repoCommitCountMap.get(name) || 0,
      };
    });

    const restAgg = buildRestCalendar(allCommits);
    const repoNames = Array.from(new Set(allCommits.map((c) => c.repoName))).sort();

    const payload: ProphetPayload = {
      username: GITHUB_USERNAME,
      profileUrl:
        sanitizeText(userJson.html_url, 260) || `https://github.com/${GITHUB_USERNAME}`,
      avatarUrl: userJson.avatar_url ? sanitizeText(userJson.avatar_url, 260) : null,
      publicRepos: Number(userJson.public_repos) || publicNonForkRepos.length,
      reposScanned: reposToScan.length,
      followers: Number(userJson.followers) || 0,
      source: gqlData ? "graphql+rest" : "rest",
      isCompleteCalendar: Boolean(gqlData),
      periodLabel: gqlData
        ? "Complete 365-day GitHub GraphQL contribution calendar"
        : `Sampled mode: ${allCommits.length} recent commits across top ${reposToScan.length} active repositories (not annual total)`,
      commitsInLast30Days: gqlData
        ? gqlData.commitsInLast30Days
        : restAgg.commitsInLast30Days,
      totalContributionsYear: gqlData ? gqlData.totalContributions : null,
      totalCommitContributionsYear: gqlData ? gqlData.totalCommitContributions : null,
      totalContributionsFetched: allCommits.length,
      monthlyStats: gqlData ? gqlData.monthlyStats : restAgg.monthlyStats,
      calendar: gqlData ? gqlData.calendar : restAgg.calendar,
      recentRepos,
      repoNames,
      commits: allCommits,
      lastSyncedAt: new Date().toISOString(),
    };

    lastGoodPayload = payload;
    lastFetchedMs = Date.now();

    return NextResponse.json(payload, {
      headers: {
        "Cache-Control": `public, s-maxage=${REVALIDATE_SECONDS}, stale-while-revalidate=3600`,
      },
    });
  } catch {
    if (lastGoodPayload) {
      return NextResponse.json(
        {
          ...lastGoodPayload,
          source: "cache",
          rateLimitNote: "Network issue reaching GitHub — showing last synced edition.",
        },
        {
          headers: {
            "Cache-Control": "public, s-maxage=120, stale-while-revalidate=1800",
          },
        }
      );
    }
    return NextResponse.json(
      { error: "Unable to reach GitHub right now. Please try again shortly." },
      { status: 503 }
    );
  }
}
