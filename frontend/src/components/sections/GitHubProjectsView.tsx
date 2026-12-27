"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Clock,
  Code2,
  ExternalLink,
  Eye,
  GitBranch,
  GitFork,
  HardDrive,
  Scale,
  Search,
  Star,
} from "lucide-react";
import { ChapterHeading, CornerFlourishes } from "@/components/ui/OrnamentalFrame";

interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  open_issues_count: number;
  size: number;
  default_branch: string;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  topics?: string[];
  license?: { spdx_id?: string; name?: string } | null;
  fork: boolean;
  archived: boolean;
}

const LANG_PALETTE: Record<string, { grad: string; dot: string }> = {
  Java: { grad: "from-[#3D1622] to-[#131826]", dot: "#E06C75" },
  TypeScript: { grad: "from-[#122640] to-[#0D1322]", dot: "#61AFEF" },
  JavaScript: { grad: "from-[#33270E] to-[#121622]", dot: "#F6D28B" },
  Python: { grad: "from-[#122D28] to-[#0E1622]", dot: "#56B6C2" },
  Dart: { grad: "from-[#10293D] to-[#0B1220]", dot: "#4FC3F7" },
  HTML: { grad: "from-[#361D13] to-[#121622]", dot: "#E58E5C" },
  CSS: { grad: "from-[#1F1C3A] to-[#0E1220]", dot: "#9B86D4" },
  Shell: { grad: "from-[#192B26] to-[#0E1412]", dot: "#6EE7B7" },
};

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return iso.slice(0, 10);
  }
}

function formatSize(kb: number): string {
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${kb} KB`;
}

export function GitHubProjectsView({ username = "harisharma9421" }: { username?: string }) {
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [langFilter, setLangFilter] = useState("ALL");

  useEffect(() => {
    let cancelled = false;
    fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`, {
      headers: { Accept: "application/vnd.github+json" },
    })
      .then((res) => {
        if (!res.ok) throw new Error(`GitHub API returned ${res.status}`);
        return res.json();
      })
      .then((data: GitHubRepo[]) => {
        if (cancelled) return;
        const clean = Array.isArray(data) ? data.filter((r) => !r.fork) : [];
        setRepos(clean);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not reach GitHub API right now.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [username]);

  const languages = useMemo(() => {
    const set = new Set<string>();
    repos.forEach((r) => {
      if (r.language) set.add(r.language);
    });
    return ["ALL", ...Array.from(set).sort()];
  }, [repos]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return repos.filter((r) => {
      if (langFilter !== "ALL" && (r.language || "Other") !== langFilter) return false;
      if (q) {
        const hay = `${r.name} ${r.description || ""} ${r.language || ""} ${(r.topics || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [repos, search, langFilter]);

  const totalStars = useMemo(
    () => repos.reduce((sum, r) => sum + r.stargazers_count, 0),
    [repos]
  );

  return (
    <section
      id="github-projects"
      aria-label="All GitHub Repositories"
      className="relative py-16 sm:py-24 px-4 sm:px-6 border-t border-gold/25 bg-[var(--bg-canvas)]"
    >
      <div className="mx-auto max-w-7xl">
        <ChapterHeading
          eyebrow={`Live From GitHub • @${username}`}
          title="All Public Repositories"
          subtitle="Automatically fetched from GitHub with repository metadata, stats, topics, and direct links"
        />

        {loading && (
          <div className="flex flex-col items-center justify-center py-14 gap-3 text-gold-light">
            <span className="w-8 h-8 rounded-full border-2 border-gold/30 border-t-candlelight animate-spin" />
            <span className="font-mono text-xs uppercase tracking-[0.2em]">
              Fetching repositories from GitHub...
            </span>
          </div>
        )}

        {!loading && error && (
          <div className="text-center py-12 px-6 rounded-frame border border-gold/35 bg-surface-low/60 space-y-3">
            <p className="font-inter text-sm text-[var(--text-primary)]">
              Unable to load live repositories ({error}).
            </p>
            <a
              href={`https://github.com/${username}?tab=repositories`}
              target="_blank"
              rel="noopener noreferrer"
              className="bevel-gold inline-flex items-center gap-2 px-5 py-2.5 rounded-frame font-cinzel text-xs font-bold uppercase tracking-wider"
            >
              <Code2 className="w-4 h-4" />
              <span>View All on GitHub</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        )}

        {!loading && !error && repos.length > 0 && (
          <>
            {/* Quick Summary Strip + Search / Language Filters */}
            <div className="mb-8 p-4 rounded-frame border border-gold/30 bg-surface-low/70 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-[var(--text-primary)]">
                  <span>
                    <strong className="text-gold-light">{repos.length}</strong> Repositories
                  </span>
                  <span>
                    <strong className="text-gold-light">{totalStars}</strong> Total Stars
                  </span>
                  <span>
                    <strong className="text-gold-light">{languages.length - 1}</strong> Languages
                  </span>
                </div>

                <label className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-gold absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="github-repo-search"
                    name="githubRepoSearch"
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search repo, language, topic..."
                    aria-label="Search GitHub repositories"
                    className="w-full pl-9 pr-3 py-2 rounded-frame border border-gold/30 bg-[var(--bg-canvas)] text-xs font-inter text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-gold"
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-2 pt-2 border-t border-gold/15">
                {languages.map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLangFilter(lang)}
                    className={`px-3 py-1 rounded-frame font-mono text-[10px] uppercase tracking-wider border cursor-pointer transition-colors ${
                      langFilter === lang
                        ? "border-candlelight bg-house-burgundy/80 text-candlelight day-inverse"
                        : "border-gold/25 bg-[var(--bg-canvas)] text-[var(--text-muted)] hover:border-gold hover:text-gold-light"
                    }`}
                  >
                    {lang === "ALL" ? "All Languages" : lang}
                  </button>
                ))}
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="text-center py-12 rounded-frame border border-gold/25 bg-surface-low/50 font-cormorant italic text-lg text-[var(--text-muted)]">
                No repositories match your current filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filtered.map((repo) => {
                  const style = LANG_PALETTE[repo.language || ""] || {
                    grad: "from-[#17243A] to-[#0B1020]",
                    dot: "#C9A45C",
                  };
                  const licenseLabel =
                    repo.license?.spdx_id && repo.license.spdx_id !== "NOASSERTION"
                      ? repo.license.spdx_id
                      : null;

                  return (
                    <article
                      key={repo.id}
                      className="group relative rounded-frame border border-gold/35 hover:border-gold bg-surface-low/75 p-4 flex flex-col justify-between shadow-lg transition-all hover:-translate-y-1"
                    >
                      <CornerFlourishes />
                      <div>
                        {/* Themed Repository Thumbnail Banner */}
                        <div
                          className={`relative h-32 rounded-frame border border-gold/30 bg-gradient-to-br ${style.grad} mb-4 flex flex-col items-center justify-center p-4 text-center overflow-hidden`}
                        >
                          <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm bg-black/45 font-mono text-[9px] uppercase tracking-wider text-gold-pale">
                            <span
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: style.dot }}
                            />
                            {repo.language || "Codebase"}
                          </div>
                          <span
                            className={`absolute top-2.5 right-2.5 px-2 py-0.5 rounded-sm font-mono text-[9px] uppercase tracking-wider ${
                              repo.archived
                                ? "bg-amber-900/75 text-amber-200"
                                : "bg-emerald-950/75 text-emerald-300"
                            }`}
                          >
                            {repo.archived ? "Archived" : "Active"}
                          </span>

                          <span className="font-cinzel text-base font-bold text-[#FDF6E6] line-clamp-2 mt-3">
                            {repo.name.replace(/[-_]/g, " ")}
                          </span>
                          <span className="font-mono text-[9px] text-white/60 mt-1 truncate max-w-full">
                            {repo.full_name}
                          </span>
                        </div>

                        <h3 className="font-cinzel text-base font-bold text-gold-light group-hover:text-gold-pale mb-1.5 break-words">
                          {repo.name}
                        </h3>
                        <p className="font-inter text-xs text-[var(--text-muted)] leading-relaxed line-clamp-3 mb-3">
                          {repo.description || "Public repository hosted on GitHub."}
                        </p>

                        {/* Topics / Tags */}
                        {repo.topics && repo.topics.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-3">
                            {repo.topics.slice(0, 5).map((topic) => (
                              <span
                                key={topic}
                                className="px-2 py-0.5 rounded-sm border border-gold/25 bg-[var(--bg-canvas)] font-mono text-[9px] text-gold-light"
                              >
                                #{topic}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Compact Basic Metadata Grid */}
                        <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 py-2.5 mb-3 border-y border-gold/15 font-mono text-[10px] text-[var(--text-muted)]">
                          <span className="inline-flex items-center gap-1.5 truncate">
                            <Calendar className="w-3 h-3 text-gold shrink-0" />
                            Created: {formatDate(repo.created_at)}
                          </span>
                          <span className="inline-flex items-center gap-1.5 truncate">
                            <Clock className="w-3 h-3 text-gold shrink-0" />
                            Pushed: {formatDate(repo.pushed_at || repo.updated_at)}
                          </span>
                          <span className="inline-flex items-center gap-1.5 truncate">
                            <GitBranch className="w-3 h-3 text-gold shrink-0" />
                            Branch: {repo.default_branch}
                          </span>
                          <span className="inline-flex items-center gap-1.5 truncate">
                            <HardDrive className="w-3 h-3 text-gold shrink-0" />
                            Size: {formatSize(repo.size)}
                          </span>
                          {licenseLabel && (
                            <span className="inline-flex items-center gap-1.5 truncate col-span-2">
                              <Scale className="w-3 h-3 text-gold shrink-0" />
                              License: {licenseLabel}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Stats + Direct Links */}
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[var(--text-muted)]">
                          <span className="inline-flex items-center gap-3">
                            <span className="inline-flex items-center gap-1" title="Stars">
                              <Star className="w-3 h-3 text-gold" /> {repo.stargazers_count}
                            </span>
                            <span className="inline-flex items-center gap-1" title="Forks">
                              <GitFork className="w-3 h-3 text-gold" /> {repo.forks_count}
                            </span>
                            <span className="inline-flex items-center gap-1" title="Watchers">
                              <Eye className="w-3 h-3 text-gold" /> {repo.watchers_count}
                            </span>
                            <span className="inline-flex items-center gap-1" title="Open Issues">
                              <AlertCircle className="w-3 h-3 text-gold" /> {repo.open_issues_count}
                            </span>
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <a
                            href={repo.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bevel-gold flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-frame font-cinzel text-[11px] font-bold uppercase tracking-wider"
                          >
                            <Code2 className="w-3.5 h-3.5" />
                            <span>View on GitHub</span>
                          </a>
                          {repo.homepage && (
                            <a
                              href={repo.homepage}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Live Demo / Homepage"
                              aria-label={`${repo.name} live demo`}
                              className="bevel-slate inline-flex items-center gap-1 px-2.5 py-2 rounded-frame font-cinzel text-[10px] uppercase"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Live</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
