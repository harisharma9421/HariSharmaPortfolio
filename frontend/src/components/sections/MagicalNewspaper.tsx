"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FastForward,
  Feather,
  GitBranch,
  Newspaper,
  RefreshCw,
  RotateCcw,
  Search,
  Star,
} from "lucide-react";
import { useGrimoire } from "@/context/GrimoireContext";
import type { Certificate, Experience, Project } from "@/types/portfolio";
import type {
  ProphetCommit,
  ProphetCommitDetail,
  ProphetPayload,
} from "@/types/prophet";
import {
  cleanForHarryFont,
  formatProphetDate,
  formatTimeAgo,
  getCategoryLabel,
  getCommitDeltaLabel,
} from "@/components/sections/prophet/ProphetHeadlineUtils";
import {
  AntiqueInkpot,
  FloatingQuill,
  QuillWriteText,
  useCountUp,
  type InkDroplet,
  type QuillPoint,
} from "@/components/sections/prophet/ProphetQuillEngine";
import { ProphetEngravingPlate } from "@/components/sections/prophet/ProphetEngravingPlate";
import { ProphetContributionCalendar } from "@/components/sections/prophet/ProphetContributionCalendar";
import { ProphetArticleModal } from "@/components/sections/prophet/ProphetArticleModal";

const CACHE_KEY = "grimoire_daily_prophet_cache_v2";
const ARTICLES_PER_PAGE = 6;
const MASTHEAD_TEXT = "THE DAILY PROPHET";

type SeqPhase =
  | "idle"
  | "flyToMasthead"
  | "writeMasthead"
  | "metaAndStats"
  | "flyToHeadline"
  | "writeHeadline"
  | "returnToInkpot"
  | "done";

interface MagicalNewspaperProps {
  projects?: Project[];
  certificates?: Certificate[];
  experiences?: Experience[];
  onInspectCertificate?: (certificate: Certificate) => void;
  standalone?: boolean;
}

function readLocalCache(): ProphetPayload | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ProphetPayload;
    if (!parsed || !Array.isArray(parsed.commits)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeLocalCache(payload: ProphetPayload): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}

function getRelativePoint(
  el: HTMLElement | null,
  stage: HTMLElement | null,
  align: "inkpot" | "caret" = "caret"
): QuillPoint | null {
  if (!el || !stage) return null;
  const sRect = stage.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  if (align === "inkpot") {
    return {
      x: r.left - sRect.left + r.width * 0.5,
      y: r.top - sRect.top + r.height * 0.24,
    };
  }
  return {
    x: r.left - sRect.left,
    y: r.top - sRect.top + r.height * 0.85,
  };
}

export function MagicalNewspaper({
  projects = [],
  certificates = [],
  experiences = [],
  onInspectCertificate,
  standalone = false,
}: MagicalNewspaperProps) {
  const { reducedMotion } = useGrimoire();
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const inkpotRef = useRef<HTMLDivElement | null>(null);
  const mastheadCaretRef = useRef<HTMLSpanElement | null>(null);
  const headlineCaretRef = useRef<HTMLSpanElement | null>(null);
  const mastheadBoxRef = useRef<HTMLDivElement | null>(null);
  const headlineBoxRef = useRef<HTMLHeadingElement | null>(null);

  const fetchedOnceRef = useRef(false);
  const seqStartedRef = useRef(false);
  const dropletSeqRef = useRef(0);
  const headlineWrittenOnceRef = useRef(false);
  const metaTimersRef = useRef<number[]>([]);
  const leadCommitRef = useRef<ProphetCommit | null>(null);
  const loadingRef = useRef<boolean>(standalone);

  const [inView, setInView] = useState(standalone);
  const [data, setData] = useState<ProphetPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(standalone);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [repoFilter, setRepoFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [pageDir, setPageDir] = useState<number>(1);
  const [selectedCommit, setSelectedCommit] = useState<ProphetCommit | null>(null);

  // Coordinated Quill & Sequential Reveal state
  const [phase, setPhase] = useState<SeqPhase>(reducedMotion ? "done" : "idle");
  const [mastheadChars, setMastheadChars] = useState<number>(
    reducedMotion ? MASTHEAD_TEXT.length : 0
  );
  const [headlineChars, setHeadlineChars] = useState<number>(reducedMotion ? 999 : 0);
  const [revealMeta, setRevealMeta] = useState<boolean>(reducedMotion);
  const [revealStats, setRevealStats] = useState<boolean>(reducedMotion);
  const [revealLeadBody, setRevealLeadBody] = useState<boolean>(reducedMotion);
  const [revealCalendar, setRevealCalendar] = useState<boolean>(reducedMotion);
  const [revealChart, setRevealChart] = useState<boolean>(reducedMotion);

  const [quillPos, setQuillPos] = useState<QuillPoint>({ x: 80, y: 80 });
  const [quillTilt, setQuillTilt] = useState<number>(0);
  const [droplets, setDroplets] = useState<InkDroplet[]>([]);

  const spawnDroplet = useCallback((pt: QuillPoint) => {
    const id = ++dropletSeqRef.current;
    const dx = ((id * 7) % 13) - 6;
    const dy = 6 + ((id * 5) % 9);
    const size = 2 + (id % 2);
    setDroplets((prev) => [...prev.slice(-7), { id, x: pt.x, y: pt.y, dx, dy, size }]);
    window.setTimeout(() => {
      setDroplets((prev) => prev.filter((d) => d.id !== id));
    }, 680);
  }, []);

  const skipAnimation = useCallback(() => {
    setPhase("done");
    setMastheadChars(MASTHEAD_TEXT.length);
    setHeadlineChars(999);
    setRevealMeta(true);
    setRevealStats(true);
    setRevealLeadBody(true);
    setRevealCalendar(true);
    setRevealChart(true);
    setDroplets([]);
    const pot = getRelativePoint(inkpotRef.current, stageRef.current, "inkpot");
    if (pot) setQuillPos(pot);
  }, []);

  const replayAnimation = useCallback(() => {
    if (reducedMotion) return;
    headlineWrittenOnceRef.current = false;
    setDroplets([]);
    setMastheadChars(0);
    setHeadlineChars(0);
    setRevealMeta(false);
    setRevealStats(false);
    setRevealLeadBody(false);
    setRevealCalendar(false);
    setRevealChart(false);
    const pot = getRelativePoint(inkpotRef.current, stageRef.current, "inkpot");
    if (pot) setQuillPos(pot);
    setPhase("flyToMasthead");
  }, [reducedMotion]);

  // Honor reduced motion changes live
  useEffect(() => {
    if (reducedMotion) skipAnimation();
  }, [reducedMotion, skipAnimation]);

  const fetchEdition = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/daily-prophet", {
        headers: { Accept: "application/json" },
      });
      const json = (await res.json().catch(() => null)) as
        | (ProphetPayload & { error?: string })
        | null;

      if (!res.ok || !json || !Array.isArray(json.commits)) {
        throw new Error(
          json?.error || `GitHub dispatch returned HTTP ${res.status}. Please retry shortly.`
        );
      }

      setData(json);
      if (json.source !== "cache") {
        writeLocalCache(json);
      }
    } catch (err) {
      const cached = readLocalCache();
      const message =
        err instanceof Error
          ? err.message
          : "Unable to reach The Daily Prophet presses right now.";
      if (cached) {
        setData((prev) => prev ?? { ...cached, source: "cache" });
        setError(`${message} Showing the last successfully fetched real edition.`);
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Lazy fetch & sequence start on viewport entry
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          obs.disconnect();
        }
      },
      { rootMargin: standalone ? "0px" : "240px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [standalone]);

  useEffect(() => {
    if (!inView || fetchedOnceRef.current) return;
    fetchedOnceRef.current = true;
    const cached = readLocalCache();
    if (cached) setData(cached);
    void fetchEdition(false);
  }, [inView, fetchEdition]);

  // Start the once-per-visit coordinated quill animation IMMEDIATELY upon opening the section
  useEffect(() => {
    if (!inView || reducedMotion || seqStartedRef.current) return;
    seqStartedRef.current = true;
    const pot = getRelativePoint(inkpotRef.current, stageRef.current, "inkpot");
    if (pot) setQuillPos(pot);
    const raf = window.requestAnimationFrame(() => {
      setPhase("flyToMasthead");
    });
    return () => window.cancelAnimationFrame(raf);
  }, [inView, reducedMotion]);

  // Reset pagination on filter changes
  useEffect(() => {
    setPage(1);
  }, [repoFilter, searchQuery]);

  // Derive filtered commits & lead article
  const filteredCommits = useMemo(() => {
    if (!data) return [];
    const q = searchQuery.trim().toLowerCase();
    return data.commits.filter((c) => {
      if (repoFilter !== "ALL" && c.repoName !== repoFilter) return false;
      if (!q) return true;
      return (
        c.headline.toLowerCase().includes(q) ||
        c.message.toLowerCase().includes(q) ||
        c.repoName.toLowerCase().includes(q) ||
        c.shortSha.toLowerCase().includes(q) ||
        c.authorName.toLowerCase().includes(q)
      );
    });
  }, [data, repoFilter, searchQuery]);

  const leadCommit = page === 1 && filteredCommits.length > 0 ? filteredCommits[0] : null;
  const leadHeadlineClean = leadCommit ? cleanForHarryFont(leadCommit.headline) : "";
  leadCommitRef.current = leadCommit;
  loadingRef.current = loading;
  const archivePool = filteredCommits.length > 1 ? filteredCommits.slice(1) : [];
  const totalPages = Math.max(1, Math.ceil(archivePool.length / ARTICLES_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * ARTICLES_PER_PAGE;
  const secondaryCommits = archivePool.slice(pageStart, pageStart + ARTICLES_PER_PAGE);

  // --- Sequential Timeline State Machine ---
  // Step 2: Fly IMMEDIATELY from inkpot to start of masthead
  useEffect(() => {
    if (phase !== "flyToMasthead" || reducedMotion) return;
    const box = mastheadBoxRef.current;
    const stage = stageRef.current;
    if (box && stage) {
      const sRect = stage.getBoundingClientRect();
      const bRect = box.getBoundingClientRect();
      setQuillPos({
        x: bRect.left - sRect.left + 12,
        y: bRect.top - sRect.top + bRect.height * 0.72,
      });
    }
    const t = window.setTimeout(() => setPhase("writeMasthead"), 340);
    return () => window.clearTimeout(t);
  }, [phase, reducedMotion]);

  // Step 3: Write "THE DAILY PROPHET" progressively behind the quill nib
  useEffect(() => {
    if (phase !== "writeMasthead" || reducedMotion) return;
    let idx = 0;
    const id = window.setInterval(() => {
      idx += 1;
      setMastheadChars(idx);
      setQuillTilt((idx % 2 === 0 ? -3 : 3) + Math.sin(idx * 0.9) * 2);
      if (idx >= MASTHEAD_TEXT.length) {
        window.clearInterval(id);
        setPhase("metaAndStats");
      }
    }, 52);
    return () => window.clearInterval(id);
  }, [phase, reducedMotion]);

  // Sync quill nib EXACTLY to masthead caret position after each character renders
  useEffect(() => {
    if (phase !== "writeMasthead") return;
    const pt = getRelativePoint(mastheadCaretRef.current, stageRef.current, "caret");
    if (pt) {
      setQuillPos(pt);
      if (mastheadChars % 3 === 0) spawnDroplet(pt);
    }
  }, [phase, mastheadChars, spawnDroplet]);

  // Step 4-8: Reveal subtitle/edition, rules, stats count-up, calendar & chart — NEVER cancelled by data updates
  useEffect(() => {
    if (phase !== "metaAndStats" || reducedMotion) return;
    metaTimersRef.current.forEach((id) => window.clearTimeout(id));
    metaTimersRef.current = [];
    setRevealMeta(true);
    metaTimersRef.current.push(window.setTimeout(() => setRevealStats(true), 120));
    metaTimersRef.current.push(window.setTimeout(() => setRevealCalendar(true), 240));
    metaTimersRef.current.push(window.setTimeout(() => setRevealChart(true), 360));
    metaTimersRef.current.push(
      window.setTimeout(() => {
        if (leadCommitRef.current && !headlineWrittenOnceRef.current) {
          setPhase("flyToHeadline");
        } else if (!loadingRef.current) {
          setRevealLeadBody(true);
          setHeadlineChars(999);
          setPhase("returnToInkpot");
        }
      }, 520)
    );
    return () => {
      metaTimersRef.current.forEach((id) => window.clearTimeout(id));
      metaTimersRef.current = [];
    };
  }, [phase, reducedMotion]);

  // Wait cleanly if masthead finished before GitHub payload arrived
  useEffect(() => {
    if (phase !== "metaAndStats" || !leadCommit || headlineWrittenOnceRef.current) return;
    const t = window.setTimeout(() => setPhase("flyToHeadline"), 250);
    return () => window.clearTimeout(t);
  }, [phase, leadCommit]);

  // Step 9a: Fly smoothly from masthead down to Breaking Dispatch headline start
  useEffect(() => {
    if (phase !== "flyToHeadline" || reducedMotion) return;
    const box = headlineBoxRef.current;
    const stage = stageRef.current;
    if (box && stage) {
      const sRect = stage.getBoundingClientRect();
      const bRect = box.getBoundingClientRect();
      setQuillPos({
        x: bRect.left - sRect.left + 8,
        y: bRect.top - sRect.top + 32,
      });
    }
    const t = window.setTimeout(() => setPhase("writeHeadline"), 680);
    return () => window.clearTimeout(t);
  }, [phase, reducedMotion]);

  // Step 9b: Write breaking-news headline letter-by-letter (fast enough so user never waits!)
  useEffect(() => {
    if (phase !== "writeHeadline" || reducedMotion) return;
    const total = leadHeadlineClean.length;
    if (total === 0) {
      setRevealLeadBody(true);
      setPhase("returnToInkpot");
      return;
    }
    headlineWrittenOnceRef.current = true;
    const step = total > 65 ? 2 : 1;
    const intervalMs = Math.max(20, Math.min(38, Math.floor(1100 / Math.max(total / step, 1))));
    let idx = 0;
    const id = window.setInterval(() => {
      idx = Math.min(total, idx + step);
      setHeadlineChars(idx);
      setQuillTilt((idx % 4 < 2 ? -2.5 : 2.5) + Math.sin(idx * 0.6) * 2);
      if (idx >= total) {
        window.clearInterval(id);
        setRevealLeadBody(true);
        setPhase("returnToInkpot");
      }
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [phase, reducedMotion, leadHeadlineClean]);

  // Sync quill nib EXACTLY to breaking headline caret (follows wrapping lines automatically!)
  useEffect(() => {
    if (phase !== "writeHeadline") return;
    const pt = getRelativePoint(headlineCaretRef.current, stageRef.current, "caret");
    if (pt) {
      setQuillPos(pt);
      if (headlineChars % 6 === 0) spawnDroplet(pt);
    }
  }, [phase, headlineChars, spawnDroplet]);

  // Step 13: Return quill to the antique inkpot
  useEffect(() => {
    if (phase !== "returnToInkpot") return;
    const pot = getRelativePoint(inkpotRef.current, stageRef.current, "inkpot");
    if (pot) setQuillPos(pot);
    const t = window.setTimeout(() => setPhase("done"), 820);
    return () => window.clearTimeout(t);
  }, [phase]);

  // Keep resting quill anchored cleanly inside inkpot on window resize
  useEffect(() => {
    const syncRest = () => {
      if (phase === "done" || phase === "idle") {
        const pot = getRelativePoint(inkpotRef.current, stageRef.current, "inkpot");
        if (pot) setQuillPos(pot);
      }
    };
    window.addEventListener("resize", syncRest);
    const t = window.setTimeout(syncRest, 120);
    return () => {
      window.removeEventListener("resize", syncRest);
      window.clearTimeout(t);
    };
  }, [phase, data]);

  // Merge lazily loaded commit diff details back into state
  const handleDetailLoaded = useCallback((detail: ProphetCommitDetail) => {
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        commits: prev.commits.map((c) =>
          c.sha === detail.sha && c.repoName === detail.repoName
            ? {
                ...c,
                statsLoaded: true,
                filesChanged: detail.filesChanged,
                additions: detail.additions,
                deletions: detail.deletions,
                files: detail.files,
                authorName: detail.authorName,
                authorLogin: detail.authorLogin,
              }
            : c
        ),
      };
    });
    setSelectedCommit((prev) =>
      prev && prev.sha === detail.sha && prev.repoName === detail.repoName
        ? {
            ...prev,
            statsLoaded: true,
            filesChanged: detail.filesChanged,
            additions: detail.additions,
            deletions: detail.deletions,
            files: detail.files,
            authorName: detail.authorName,
            authorLogin: detail.authorLogin,
          }
        : prev
    );
  }, []);

  const changePage = (nextPage: number) => {
    const bounded = Math.max(1, Math.min(totalPages, nextPage));
    if (bounded === safePage) return;
    setPageDir(bounded > safePage ? 1 : -1);
    setPage(bounded);
  };

  const certClippings = useMemo(
    () =>
      certificates
        .filter((c) => c.issueDate)
        .sort((a, b) => (b.issueDate || "").localeCompare(a.issueDate || ""))
        .slice(0, 3),
    [certificates]
  );
  const featuredMemory = experiences.find((e) => e.type !== "EDUCATION") || experiences[0];
  const showRegister =
    !standalone && (Boolean(onInspectCertificate && certClippings.length > 0) || projects.length > 0);

  const isAnimating = phase !== "idle" && phase !== "done";
  const quillWriting = phase === "writeMasthead" || phase === "writeHeadline";
  const quillVisible = !reducedMotion && phase !== "idle";
  const effectiveHeadlineChars =
    headlineWrittenOnceRef.current && phase === "done"
      ? leadHeadlineClean.length
      : phase === "done" || repoFilter !== "ALL" || searchQuery.trim().length > 0 || page > 1
      ? leadHeadlineClean.length
      : headlineChars;

  const editionNumber = data ? Math.max(1, data.totalContributionsFetched) : 1;
  const editionDateLabel = data
    ? formatProphetDate(data.lastSyncedAt)
    : formatProphetDate(new Date().toISOString());

  const publicReposCount = useCountUp(data?.publicRepos ?? 0, revealStats && Boolean(data), reducedMotion, 650);
  const last30Count = useCountUp(data?.commitsInLast30Days ?? 0, revealStats && Boolean(data), reducedMotion, 750);
  const totalCommitsTarget = data
    ? data.isCompleteCalendar
      ? data.totalContributionsYear ?? data.totalContributionsFetched
      : data.totalContributionsFetched
    : 0;
  const totalCommitsCount = useCountUp(totalCommitsTarget, revealStats && Boolean(data), reducedMotion, 850);

  return (
    <section
      id="daily-prophet"
      ref={sectionRef}
      aria-labelledby="daily-prophet-heading"
      className={`prophet-scope relative overflow-hidden px-3 sm:px-6 ${
        standalone ? "py-8 sm:py-14 min-h-[85vh]" : "py-14 sm:py-20 border-t"
      }`}
      style={{ borderColor: "var(--prophet-rule)" }}
    >
      {/* Candlelight radial atmosphere */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "var(--prophet-candle-glow)" }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1260px]">
        {/* Broadsheet Container */}
        <motion.div
          ref={stageRef}
          initial={reducedMotion ? false : { opacity: 0.92, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="prophet-broadsheet border-4 border-double p-4 sm:p-7 lg:p-10 overflow-hidden"
          style={{ borderColor: "var(--prophet-rule-strong)" }}
        >
          {/* SVG Paper Grain Texture Overlay */}
          <div className="prophet-grain-overlay" aria-hidden="true" />

          {/* Ornamental Corner Flourishes */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2"
            style={{ borderColor: "var(--prophet-gold)" }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2"
            style={{ borderColor: "var(--prophet-gold)" }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2"
            style={{ borderColor: "var(--prophet-gold)" }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2"
            style={{ borderColor: "var(--prophet-gold)" }}
          />

          {/* Floating Nib-Synchronized Antique Feather Quill */}
          <FloatingQuill
            pos={quillPos}
            writing={quillWriting}
            visible={quillVisible}
            droplets={droplets}
            tiltDeg={quillTilt}
          />

          {/* Top Masthead Area */}
          <header className="relative z-10">
            {/* Compact Edition / Controls Strip */}
            <div
              className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.16em]"
              style={{
                borderColor: "var(--prophet-rule)",
                color: "var(--prophet-ink-muted)",
              }}
            >
              <span className="inline-flex items-center gap-1.5 font-semibold" style={{ color: "var(--prophet-gold-bright)" }}>
                <Newspaper className="w-3.5 h-3.5" aria-hidden="true" />
                <span>GitHub Telegraph</span>
              </span>
              <span className="hidden sm:inline">
                Edition No. {editionNumber} | {editionDateLabel}
              </span>
              <div className="flex items-center gap-2.5">
                {!reducedMotion && isAnimating && (
                  <button
                    type="button"
                    onClick={skipAnimation}
                    className="inline-flex items-center gap-1 px-2 py-0.5 border font-bold cursor-pointer hover:brightness-110"
                    style={{
                      borderColor: "var(--prophet-gold)",
                      color: "var(--prophet-gold-bright)",
                      backgroundColor: "var(--prophet-paper-2)",
                    }}
                  >
                    <FastForward className="w-3 h-3" aria-hidden="true" />
                    <span>Skip Animation</span>
                  </button>
                )}
                {!reducedMotion && !isAnimating && (
                  <button
                    type="button"
                    onClick={replayAnimation}
                    className="inline-flex items-center gap-1 px-2 py-0.5 border cursor-pointer hover:brightness-110"
                    style={{
                      borderColor: "var(--prophet-rule)",
                      color: "var(--prophet-ink)",
                      backgroundColor: "var(--prophet-paper-2)",
                    }}
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>Replay</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => void fetchEdition(true)}
                  disabled={refreshing || loading}
                  className="inline-flex items-center gap-1 font-bold cursor-pointer disabled:opacity-50 hover:underline"
                  style={{ color: "var(--prophet-gold-bright)" }}
                >
                  <RefreshCw
                    className={`w-3 h-3 ${refreshing ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                  <span>{refreshing ? "Syncing" : "Refresh"}</span>
                </button>
              </div>
            </div>

            {/* Grand Gothic Masthead + Resting Inkpot (clean side-by-side layout, zero overlap!) */}
            <div className="flex items-center justify-between gap-3 py-4 sm:py-5 border-b-4 border-double" style={{ borderColor: "var(--prophet-rule-strong)" }}>
              <div className="hidden md:block w-14 shrink-0" aria-hidden="true" />

              <div className="flex-1 text-center min-w-0">
                <p
                  className={`font-mono text-[9.5px] sm:text-[10.5px] uppercase tracking-[0.26em] transition-opacity duration-500 ${
                    revealMeta || reducedMotion ? "opacity-100" : "opacity-0"
                  }`}
                  style={{ color: "var(--prophet-ink-muted)" }}
                >
                  The Wizarding World&apos;s Engineering Chronicle
                </p>

                <div ref={mastheadBoxRef} className="my-1.5 sm:my-2 flex justify-center">
                  <h1
                    id="daily-prophet-heading"
                    className="font-magical text-[clamp(2.25rem,6.8vw,5.4rem)] leading-[0.95] tracking-[0.04em] uppercase"
                    style={{ color: "var(--prophet-ink)" }}
                  >
                    <QuillWriteText
                      fullText={MASTHEAD_TEXT}
                      visibleCount={mastheadChars}
                      caretRef={mastheadCaretRef}
                      isWriting={phase === "writeMasthead"}
                    />
                  </h1>
                </div>

                <div
                  className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 font-cormorant italic text-base sm:text-xl transition-opacity duration-500 ${
                    revealMeta || reducedMotion ? "opacity-100" : "opacity-0"
                  }`}
                  style={{ color: "var(--prophet-gold-bright)" }}
                >
                  <span>Developer Chronicles</span>
                  <span aria-hidden="true" className="not-italic text-xs opacity-60">|</span>
                  <a
                    href="https://github.com/harisharma9421"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                  >
                    harisharma9421
                  </a>
                  {!standalone && (
                    <>
                      <span aria-hidden="true" className="not-italic text-xs opacity-60">|</span>
                      <Link
                        href="/daily-prophet"
                        className="not-italic font-mono text-[10px] uppercase tracking-[0.14em] underline font-bold"
                        style={{ color: "var(--prophet-ink)" }}
                      >
                        Full Broadsheet
                      </Link>
                    </>
                  )}
                </div>
              </div>

              <div className="mr-3 sm:mr-6">
                <AntiqueInkpot inkpotRef={inkpotRef} isEmpty={quillVisible && phase !== "done"} />
              </div>
            </div>
          </header>

          {/* Error Notice */}
          {error && (
            <div
              role="alert"
              className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-3 border-2 px-4 py-3 text-xs font-mono"
              style={{
                backgroundColor: "var(--prophet-diff-del-bg)",
                borderColor: "var(--prophet-ribbon-bg)",
                color: "var(--prophet-diff-del)",
              }}
            >
              <span className="inline-flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </span>
              <button
                type="button"
                onClick={() => void fetchEdition(true)}
                className="px-3 py-1 font-bold uppercase tracking-wider cursor-pointer"
                style={{
                  backgroundColor: "var(--prophet-ribbon-bg)",
                  color: "var(--prophet-ribbon-ink)",
                }}
              >
                Retry
              </button>
            </div>
          )}

          {/* Rate-limit note */}
          {data?.rateLimitNote && !error && (
            <p
              className="relative z-10 mt-4 border px-3 py-2 text-center font-mono text-[10px]"
              style={{
                backgroundColor: "var(--prophet-paper-2)",
                borderColor: "var(--prophet-rule)",
                color: "var(--prophet-ink-muted)",
              }}
            >
              {data.rateLimitNote}
            </p>
          )}

          {/* Loading Skeleton */}
          {loading && !data && (
            <div className="relative z-10 py-12 space-y-5" aria-live="polite" aria-busy="true">
              <div
                className="flex items-center justify-center gap-2 font-cormorant italic text-xl"
                style={{ color: "var(--prophet-ink-muted)" }}
              >
                <Feather className="w-5 h-5 animate-pulse" style={{ color: "var(--prophet-gold)" }} />
                <span>Receiving owl dispatches from GitHub...</span>
              </div>
              <div className="grid gap-4 md:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-44 border animate-pulse"
                    style={{
                      backgroundColor: "var(--prophet-paper-2)",
                      borderColor: "var(--prophet-rule)",
                    }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Empty State */}
          {!loading && !data && !error && (
            <div className="relative z-10 py-14 text-center space-y-3">
              <p className="font-magical text-2xl" style={{ color: "var(--prophet-ink)" }}>
                No Dispatches Published
              </p>
              <p className="font-cormorant italic text-lg" style={{ color: "var(--prophet-ink-muted)" }}>
                The presses returned no commits for harisharma9421.
              </p>
              <button
                type="button"
                onClick={() => void fetchEdition(true)}
                className="inline-flex items-center gap-2 px-4 py-2 font-cinzel text-xs uppercase tracking-wider cursor-pointer"
                style={{
                  backgroundColor: "var(--prophet-ribbon-bg)",
                  color: "var(--prophet-ribbon-ink)",
                }}
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Try Again</span>
              </button>
            </div>
          )}

          {/* Main Authentic Newspaper Body */}
          {data && (
            <div className="relative z-10 mt-5 space-y-7">
              {/* Thin Ruled Newspaper Stat Strip (compact so Breaking News headline stays high!) */}
              <div
                className={`grid grid-cols-2 lg:grid-cols-4 border-y-2 transition-opacity duration-500 ${
                  revealStats || reducedMotion ? "opacity-100" : "opacity-0"
                }`}
                style={{
                  borderColor: "var(--prophet-rule-strong)",
                  backgroundColor: "var(--prophet-paper-2)",
                }}
              >
                <div className="px-3 py-2 text-center border-b lg:border-b-0 border-r" style={{ borderColor: "var(--prophet-rule)" }}>
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em]" style={{ color: "var(--prophet-ink-muted)" }}>
                    Public Repos
                  </span>
                  <span className="ml-2 font-cinzel-dec text-lg font-bold tabular-nums" style={{ color: "var(--prophet-gold-bright)" }}>
                    {publicReposCount}
                  </span>
                </div>
                <div className="px-3 py-2 text-center border-b lg:border-b-0 lg:border-r" style={{ borderColor: "var(--prophet-rule)" }}>
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em]" style={{ color: "var(--prophet-ink-muted)" }}>
                    {data.isCompleteCalendar ? "Last 30 Days" : "30d (Sampled)"}
                  </span>
                  <span className="ml-2 font-cinzel-dec text-lg font-bold tabular-nums" style={{ color: "var(--prophet-ink)" }}>
                    {last30Count}
                  </span>
                </div>
                <div className="px-3 py-2 text-center border-r" style={{ borderColor: "var(--prophet-rule)" }}>
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em]" style={{ color: "var(--prophet-ink-muted)" }}>
                    {data.isCompleteCalendar ? "Yearly Contribs" : "Synced Commits"}
                  </span>
                  <span className="ml-2 font-cinzel-dec text-lg font-bold tabular-nums" style={{ color: "var(--prophet-gold-bright)" }}>
                    {totalCommitsCount}
                  </span>
                </div>
                <div className="px-3 py-2 text-center">
                  <span className="font-mono text-[9px] uppercase tracking-[0.16em]" style={{ color: "var(--prophet-ink-muted)" }}>
                    Source Mode
                  </span>
                  <span className="ml-2 font-mono text-[10px] font-bold uppercase" style={{ color: "var(--prophet-ink)" }}>
                    {data.isCompleteCalendar ? "GraphQL Full" : `REST (${data.reposScanned} Repos)`}
                  </span>
                </div>
              </div>

              {/* BREAKING NEWS LEAD STORY (immediately visible near the top!) */}
              {leadCommit && (
                <article
                  className="border-b-4 border-double pb-7"
                  style={{ borderColor: "var(--prophet-rule-strong)" }}
                >
                  <div className="grid gap-6 lg:grid-cols-[1.32fr_1fr] items-start">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em]">
                        <span
                          className="px-2.5 py-0.5 font-bold"
                          style={{
                            backgroundColor: "var(--prophet-ribbon-bg)",
                            color: "var(--prophet-ribbon-ink)",
                          }}
                        >
                          Breaking News
                        </span>
                        <span className="font-bold" style={{ color: "var(--prophet-gold-bright)" }}>
                          {leadCommit.repoName}
                        </span>
                        <span style={{ color: "var(--prophet-ink-muted)" }}>
                          | {formatTimeAgo(leadCommit.date)}
                        </span>
                      </div>

                      <h2
                        ref={headlineBoxRef}
                        className="font-magical text-[clamp(1.7rem,3.6vw,2.75rem)] leading-[1.08] tracking-[0.02em]"
                        style={{ color: "var(--prophet-ink)" }}
                      >
                        <QuillWriteText
                          fullText={leadHeadlineClean}
                          visibleCount={effectiveHeadlineChars}
                          caretRef={headlineCaretRef}
                          isWriting={phase === "writeHeadline"}
                        />
                      </h2>

                      <div
                        className={`space-y-3 transition-opacity duration-500 ${
                          revealLeadBody || reducedMotion || phase === "done"
                            ? "opacity-100"
                            : "opacity-0"
                        }`}
                      >
                        <p
                          className="prophet-dropcap font-cormorant text-lg sm:text-[1.22rem] leading-snug"
                          style={{ color: "var(--prophet-ink)" }}
                        >
                          {leadCommit.summary}
                        </p>

                        <div
                          className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10.5px] pt-1 border-t"
                          style={{
                            color: "var(--prophet-ink-muted)",
                            borderColor: "var(--prophet-rule)",
                          }}
                        >
                          <span>
                            Author:{" "}
                            <strong style={{ color: "var(--prophet-ink)" }}>
                              {leadCommit.authorName}
                            </strong>
                          </span>
                          <span>|</span>
                          <span>SHA {leadCommit.shortSha}</span>
                          <span>|</span>
                          <span>{getCommitDeltaLabel(leadCommit)}</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => setSelectedCommit(leadCommit)}
                            className="inline-flex items-center gap-2 px-4 py-2 border font-cinzel text-[11px] font-bold uppercase tracking-wider cursor-pointer hover:brightness-110"
                            style={{
                              backgroundColor: "var(--prophet-ribbon-bg)",
                              borderColor: "var(--prophet-gold)",
                              color: "var(--prophet-ribbon-ink)",
                            }}
                          >
                            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Open Full Dispatch</span>
                          </button>
                          <a
                            href={leadCommit.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold underline"
                            style={{ color: "var(--prophet-gold-bright)" }}
                          >
                            <span>View Commit on GitHub</span>
                            <ExternalLink className="w-3 h-3" aria-hidden="true" />
                          </a>
                        </div>
                      </div>
                    </div>

                    {/* Meaningful Animated Engraving Plate */}
                    <button
                      type="button"
                      onClick={() => setSelectedCommit(leadCommit)}
                      aria-label={`Inspect breaking dispatch: ${leadCommit.headline}`}
                      className="group block w-full text-left cursor-pointer"
                    >
                      <ProphetEngravingPlate
                        commit={leadCommit}
                        reducedMotion={reducedMotion}
                      />
                      <span
                        className="mt-1.5 block font-cormorant italic text-xs text-center group-hover:underline"
                        style={{ color: "var(--prophet-ink-muted)" }}
                      >
                        Plate I — {getCategoryLabel(leadCommit.category)} (click to inspect diff)
                      </span>
                    </button>
                  </div>
                </article>
              )}

              {/* Compact Search & Repository Filter Ribbon */}
              <div
                className="flex flex-wrap items-center justify-between gap-3 border-b pb-4"
                style={{ borderColor: "var(--prophet-rule)" }}
              >
                <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
                  <label htmlFor="prophet-repo-filter" className="sr-only">
                    Filter commits by repository
                  </label>
                  <div
                    className="inline-flex items-center gap-1.5 border px-2.5 py-1.5"
                    style={{
                      backgroundColor: "var(--prophet-input-bg)",
                      borderColor: "var(--prophet-rule-strong)",
                    }}
                  >
                    <GitBranch className="w-3.5 h-3.5" style={{ color: "var(--prophet-gold)" }} aria-hidden="true" />
                    <select
                      id="prophet-repo-filter"
                      name="repository"
                      value={repoFilter}
                      onChange={(e) => setRepoFilter(e.target.value)}
                      className="bg-transparent font-mono text-xs focus:outline-none cursor-pointer"
                      style={{ color: "var(--prophet-ink)" }}
                    >
                      <option
                        value="ALL"
                        style={{ backgroundColor: "var(--prophet-paper)", color: "var(--prophet-ink)" }}
                      >
                        All Repositories ({data.repoNames.length})
                      </option>
                      {data.repoNames.map((r) => (
                        <option
                          key={r}
                          value={r}
                          style={{ backgroundColor: "var(--prophet-paper)", color: "var(--prophet-ink)" }}
                        >
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="relative flex-1 min-w-[180px] max-w-sm">
                    <label htmlFor="prophet-search" className="sr-only">
                      Search dispatches, SHAs, and repositories
                    </label>
                    <Search
                      className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5"
                      style={{ color: "var(--prophet-ink-muted)" }}
                      aria-hidden="true"
                    />
                    <input
                      id="prophet-search"
                      name="search"
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search dispatches, SHAs, authors..."
                      className="w-full border pl-8 pr-3 py-1.5 font-mono text-xs focus:outline-none"
                      style={{
                        backgroundColor: "var(--prophet-input-bg)",
                        borderColor: "var(--prophet-rule-strong)",
                        color: "var(--prophet-ink)",
                      }}
                    />
                  </div>
                </div>

                <p className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "var(--prophet-ink-muted)" }}>
                  {filteredCommits.length} dispatch{filteredCommits.length === 1 ? "" : "es"} | Page {safePage} / {totalPages}
                </p>
              </div>

              {/* Filtered Empty State */}
              {filteredCommits.length === 0 && (
                <div
                  className="border p-8 text-center"
                  style={{
                    backgroundColor: "var(--prophet-paper-2)",
                    borderColor: "var(--prophet-rule)",
                  }}
                >
                  <p className="font-magical text-xl" style={{ color: "var(--prophet-ink)" }}>
                    No Matching Dispatches
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setRepoFilter("ALL");
                      setSearchQuery("");
                    }}
                    className="mt-2 font-mono text-[11px] uppercase underline cursor-pointer"
                    style={{ color: "var(--prophet-gold-bright)" }}
                  >
                    Reset Filters
                  </button>
                </div>
              )}

              {/* Classic Multi-Column Newspaper Grid with Hairline Dividers */}
              {secondaryCommits.length > 0 && (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${safePage}-${repoFilter}-${searchQuery}`}
                    initial={reducedMotion ? { opacity: 1 } : { opacity: 0, x: pageDir * 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: -pageDir * 16 }}
                    transition={{ duration: reducedMotion ? 0 : 0.24, ease: "easeOut" }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 divide-y sm:divide-y-0"
                    style={{ borderColor: "var(--prophet-rule)" }}
                  >
                    {secondaryCommits.map((commit, idx) => (
                      <motion.article
                        key={`${commit.repoName}-${commit.sha}`}
                        initial={false}
                        className={`flex flex-col py-5 sm:px-4 first:sm:pl-0 border-b ${
                          idx % 3 !== 2 ? "lg:border-r" : ""
                        } ${idx % 2 === 0 ? "sm:border-r lg:border-r" : "sm:border-r-0"}`}
                        style={{ borderColor: "var(--prophet-rule)" }}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedCommit(commit)}
                          aria-label={`Read dispatch: ${commit.headline}`}
                          className="block w-full mb-3 cursor-pointer"
                        >
                          <ProphetEngravingPlate
                            commit={commit}
                            reducedMotion={reducedMotion}
                            compact
                          />
                        </button>

                        <div className="flex items-center justify-between gap-2 font-mono text-[9px] uppercase tracking-[0.14em]">
                          <span
                            className="px-1.5 py-0.5 font-bold truncate"
                            style={{
                              backgroundColor: "var(--prophet-ribbon-bg)",
                              color: "var(--prophet-ribbon-ink)",
                            }}
                          >
                            {commit.repoName}
                          </span>
                          <span className="shrink-0" style={{ color: "var(--prophet-ink-muted)" }}>
                            {formatTimeAgo(commit.date)}
                          </span>
                        </div>

                        <h3
                          className="mt-2 font-cinzel text-[15px] font-bold leading-snug line-clamp-2"
                          style={{ color: "var(--prophet-ink)" }}
                        >
                          <button
                            type="button"
                            onClick={() => setSelectedCommit(commit)}
                            className="text-left hover:underline cursor-pointer"
                          >
                            {commit.headline}
                          </button>
                        </h3>

                        <p
                          className="mt-1.5 font-cormorant text-[17px] leading-snug line-clamp-3 flex-1"
                          style={{ color: "var(--prophet-ink-muted)" }}
                        >
                          {commit.summary}
                        </p>

                        <div
                          className="mt-3 pt-2 border-t flex items-center justify-between gap-2 font-mono text-[10px]"
                          style={{
                            borderColor: "var(--prophet-rule)",
                            color: "var(--prophet-ink-muted)",
                          }}
                        >
                          <span>
                            {commit.shortSha} | {commit.authorName}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedCommit(commit)}
                            className="inline-flex items-center gap-0.5 font-bold hover:underline cursor-pointer shrink-0"
                            style={{ color: "var(--prophet-gold-bright)" }}
                          >
                            <span>Read</span>
                            <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>
                      </motion.article>
                    ))}
                  </motion.div>
                </AnimatePresence>
              )}

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <nav
                  aria-label="Daily Prophet archive editions"
                  className="flex items-center justify-between border-y py-3 font-cinzel text-xs uppercase tracking-wider"
                  style={{ borderColor: "var(--prophet-rule-strong)" }}
                >
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => changePage(safePage - 1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 border disabled:opacity-40 cursor-pointer"
                    style={{
                      backgroundColor: "var(--prophet-paper-2)",
                      borderColor: "var(--prophet-rule-strong)",
                      color: "var(--prophet-ink)",
                    }}
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Previous Edition</span>
                  </button>
                  <span className="font-mono text-[11px]" style={{ color: "var(--prophet-ink-muted)" }}>
                    Page {safePage} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => changePage(safePage + 1)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 border disabled:opacity-40 cursor-pointer"
                    style={{
                      backgroundColor: "var(--prophet-paper-2)",
                      borderColor: "var(--prophet-rule-strong)",
                      color: "var(--prophet-ink)",
                    }}
                  >
                    <span>Next Edition</span>
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </nav>
              )}

              {/* Integrated GitHub Contribution Almanac & Monthly Chart */}
              <ProphetContributionCalendar
                data={data}
                revealStats={revealStats}
                revealCalendar={revealCalendar}
                revealChart={revealChart}
                reducedMotion={reducedMotion}
              />

              {/* Recently Updated Repositories Ledger + Optional Homepage Register */}
              <div
                className={`grid gap-7 pt-1 ${
                  showRegister ? "lg:grid-cols-[1.45fr_1fr]" : "grid-cols-1"
                }`}
              >
                <div>
                  <div
                    className="flex items-baseline justify-between border-b-2 pb-2 mb-2"
                    style={{ borderColor: "var(--prophet-rule-strong)" }}
                  >
                    <h3
                      className="font-magical text-xl sm:text-2xl tracking-[0.04em]"
                      style={{ color: "var(--prophet-gold-bright)" }}
                    >
                      Recently Updated Repositories
                    </h3>
                    <a
                      href={data.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[10px] font-bold uppercase hover:underline"
                      style={{ color: "var(--prophet-gold)" }}
                    >
                      <span>GitHub Profile</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>

                  {/* Classic Ruled Newspaper Table Ledger */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr
                          className="font-mono text-[9.5px] uppercase tracking-[0.16em] border-b"
                          style={{
                            borderColor: "var(--prophet-rule-strong)",
                            color: "var(--prophet-ink-muted)",
                          }}
                        >
                          <th className="py-2 pr-3 font-medium">Repository</th>
                          <th className="py-2 pr-3 font-medium hidden sm:table-cell">Language</th>
                          <th className="py-2 pr-3 font-medium">Commits</th>
                          <th className="py-2 pr-3 font-medium hidden md:table-cell">Stars</th>
                          <th className="py-2 text-right font-medium">Updated</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.recentRepos.slice(0, 8).map((repo) => (
                          <tr
                            key={repo.name}
                            className="border-b transition-colors hover:bg-black/5"
                            style={{ borderColor: "var(--prophet-rule)" }}
                          >
                            <td className="py-2.5 pr-3">
                              <a
                                href={repo.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-cinzel text-xs font-bold hover:underline inline-flex items-center gap-1"
                                style={{ color: "var(--prophet-ink)" }}
                              >
                                <span>{repo.name}</span>
                                <ArrowUpRight className="w-3 h-3" style={{ color: "var(--prophet-gold)" }} aria-hidden="true" />
                              </a>
                              {repo.description && (
                                <p
                                  className="font-cormorant text-sm leading-tight line-clamp-1 max-w-md"
                                  style={{ color: "var(--prophet-ink-muted)" }}
                                >
                                  {repo.description}
                                </p>
                              )}
                            </td>
                            <td className="py-2.5 pr-3 font-mono text-[10.5px] hidden sm:table-cell" style={{ color: "var(--prophet-ink-muted)" }}>
                              {repo.language || "—"}
                            </td>
                            <td className="py-2.5 pr-3 font-mono text-[10.5px] tabular-nums" style={{ color: "var(--prophet-gold-bright)" }}>
                              {repo.fetchedCommitsCount}
                            </td>
                            <td className="py-2.5 pr-3 font-mono text-[10.5px] hidden md:table-cell" style={{ color: "var(--prophet-ink-muted)" }}>
                              <span className="inline-flex items-center gap-1">
                                <Star className="w-3 h-3" style={{ color: "var(--prophet-gold)" }} aria-hidden="true" />
                                {repo.stars}
                              </span>
                            </td>
                            <td className="py-2.5 text-right font-mono text-[10px] whitespace-nowrap" style={{ color: "var(--prophet-ink-muted)" }}>
                              {formatTimeAgo(repo.pushedAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Homepage Examination Register Sidebar (fully theme-aware!) */}
                {showRegister && (
                  <aside
                    className="lg:border-l lg:pl-6 space-y-4"
                    style={{ borderColor: "var(--prophet-rule)" }}
                  >
                    <h3
                      className="border-b-2 pb-2 font-magical text-xl tracking-[0.04em]"
                      style={{
                        borderColor: "var(--prophet-rule-strong)",
                        color: "var(--prophet-gold-bright)",
                      }}
                    >
                      Examination Register
                    </h3>

                    {certClippings.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => onInspectCertificate?.(c)}
                        className="group flex w-full items-center gap-3 text-left border-b pb-3 cursor-pointer"
                        style={{ borderColor: "var(--prophet-rule)" }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={c.thumbnail}
                          alt=""
                          width={72}
                          height={52}
                          loading="lazy"
                          style={{ aspectRatio: "72 / 52", borderColor: "var(--prophet-rule)" }}
                          className="h-12 w-[72px] shrink-0 border bg-white object-contain"
                        />
                        <span className="flex-1 min-w-0">
                          <strong
                            className="block font-cinzel text-xs font-bold group-hover:underline truncate"
                            style={{ color: "var(--prophet-ink)" }}
                          >
                            {c.title}
                          </strong>
                          <small
                            className="block font-mono text-[10px] truncate"
                            style={{ color: "var(--prophet-ink-muted)" }}
                          >
                            {c.issuer} | {c.issueDate}
                          </small>
                        </span>
                        <ArrowUpRight className="w-4 h-4 shrink-0" style={{ color: "var(--prophet-gold)" }} aria-hidden="true" />
                      </button>
                    ))}

                    {featuredMemory && (
                      <div className="pt-1">
                        <p className="font-mono text-[9.5px] uppercase tracking-[0.16em]" style={{ color: "var(--prophet-gold)" }}>
                          From the Railway Journey
                        </p>
                        <Link
                          href="/experience"
                          className="mt-0.5 inline-flex items-center gap-1 font-cinzel text-sm font-bold hover:underline"
                          style={{ color: "var(--prophet-ink)" }}
                        >
                          <span>{featuredMemory.title}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                        <p className="font-cormorant text-base" style={{ color: "var(--prophet-ink-muted)" }}>
                          {featuredMemory.organization} | {featuredMemory.period}
                        </p>
                      </div>
                    )}
                  </aside>
                )}
              </div>
            </div>
          )}
        </motion.div>
      </div>

      <ProphetArticleModal
        commit={selectedCommit}
        onClose={() => setSelectedCommit(null)}
        onDetailLoaded={handleDetailLoaded}
      />
    </section>
  );
}
