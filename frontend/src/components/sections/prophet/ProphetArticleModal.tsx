"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, FileCode2, GitCommitHorizontal, Loader2, X } from "lucide-react";
import type { ProphetCommit, ProphetCommitDetail } from "@/types/prophet";
import {
  cleanForHarryFont,
  formatProphetDateTime,
  getCategoryLabel,
} from "@/components/sections/prophet/ProphetHeadlineUtils";
import { ProphetEngravingPlate } from "@/components/sections/prophet/ProphetEngravingPlate";
import { useGrimoire } from "@/context/GrimoireContext";

interface ProphetArticleModalProps {
  commit: ProphetCommit | null;
  onClose: () => void;
  onDetailLoaded?: (detail: ProphetCommitDetail) => void;
}

export function ProphetArticleModal({
  commit,
  onClose,
  onDetailLoaded,
}: ProphetArticleModalProps) {
  const { reducedMotion } = useGrimoire();
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [liveDetail, setLiveDetail] = useState<ProphetCommitDetail | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!commit) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [commit, onClose]);

  useEffect(() => {
    setLiveDetail(null);
    setDetailError(null);
    if (!commit || commit.statsLoaded) return;

    let cancelled = false;
    setLoading(true);
    fetch(
      `/api/daily-prophet?repo=${encodeURIComponent(commit.repoName)}&sha=${encodeURIComponent(commit.sha)}`
    )
      .then(async (res) => {
        if (!res.ok) {
          const j = await res.json().catch(() => ({}));
          throw new Error(j.error || `HTTP ${res.status}`);
        }
        return (await res.json()) as ProphetCommitDetail;
      })
      .then((d) => {
        if (cancelled) return;
        setLiveDetail(d);
        onDetailLoaded?.(d);
      })
      .catch((err) => {
        if (!cancelled) {
          setDetailError(err instanceof Error ? err.message : "Could not load changed files.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [commit, onDetailLoaded]);

  if (!mounted || !commit) return null;

  const files = commit.statsLoaded ? commit.files : liveDetail?.files || [];
  const filesChanged = commit.statsLoaded
    ? commit.filesChanged ?? 0
    : liveDetail?.filesChanged ?? null;
  const additions = commit.statsLoaded ? commit.additions ?? 0 : liveDetail?.additions ?? null;
  const deletions = commit.statsLoaded ? commit.deletions ?? 0 : liveDetail?.deletions ?? null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label={`Daily Prophet Article: ${commit.headline}`}
        className="prophet-scope fixed inset-0 z-[9998] flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
        style={{ backgroundColor: "rgba(6, 5, 8, 0.86)", backdropFilter: "blur(4px)" }}
      >
        <motion.article
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scaleY: 0.9, y: 18 }}
          animate={{ opacity: 1, scaleY: 1, y: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scaleY: 0.92 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="prophet-broadsheet relative w-full max-w-2xl max-h-[90vh] flex flex-col border-4 border-double overflow-hidden"
          style={{ borderColor: "var(--prophet-rule-strong)" }}
        >
          <div className="prophet-grain-overlay" aria-hidden="true" />

          {/* Header */}
          <div
            className="relative z-10 shrink-0 flex items-start justify-between gap-4 px-5 sm:px-8 pt-6 pb-4 border-b-2"
            style={{ borderColor: "var(--prophet-rule-strong)" }}
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.18em]">
                <span
                  className="px-2 py-0.5 font-bold"
                  style={{
                    backgroundColor: "var(--prophet-ribbon-bg)",
                    color: "var(--prophet-ribbon-ink)",
                  }}
                >
                  {getCategoryLabel(commit.category)}
                </span>
                <span style={{ color: "var(--prophet-gold-bright)" }}>
                  {commit.repoName}
                </span>
              </div>
              <h3
                className="font-magical text-2xl sm:text-3xl leading-tight mt-2"
                style={{ color: "var(--prophet-ink)" }}
              >
                {cleanForHarryFont(commit.headline)}
              </h3>
              <p
                className="font-mono text-[11px] mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5"
                style={{ color: "var(--prophet-ink-muted)" }}
              >
                <span className="inline-flex items-center gap-1">
                  <GitCommitHorizontal className="w-3.5 h-3.5" style={{ color: "var(--prophet-gold)" }} />
                  {commit.sha.slice(0, 12)}
                </span>
                <span>|</span>
                <span>
                  {commit.authorName}
                  {commit.authorLogin && commit.authorLogin !== commit.authorName
                    ? ` (@${commit.authorLogin})`
                    : ""}
                </span>
                <span>|</span>
                <span>{formatProphetDateTime(commit.date)}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close article"
              className="shrink-0 p-2 border transition-colors cursor-pointer"
              style={{
                borderColor: "var(--prophet-rule-strong)",
                color: "var(--prophet-ink)",
                backgroundColor: "var(--prophet-paper-2)",
              }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="relative z-10 flex-1 min-h-0 overflow-y-auto px-5 sm:px-8 py-5 space-y-5">
            {/* Compact Engraving Plate */}
            <ProphetEngravingPlate
              commit={{
                ...commit,
                statsLoaded: commit.statsLoaded || Boolean(liveDetail),
                filesChanged,
                additions,
                deletions,
              }}
              reducedMotion={reducedMotion}
              compact
            />

            {/* Full Original Commit Message */}
            <div>
              <h4
                className="font-cinzel text-[11px] font-bold uppercase tracking-[0.18em] mb-1.5"
                style={{ color: "var(--prophet-gold-bright)" }}
              >
                Original Commit Message
              </h4>
              <pre
                className="whitespace-pre-wrap break-words font-mono text-xs border p-3.5"
                style={{
                  backgroundColor: "var(--prophet-input-bg)",
                  borderColor: "var(--prophet-rule)",
                  color: "var(--prophet-ink)",
                }}
              >
                {commit.message}
              </pre>
            </div>

            {/* Diff Metrics */}
            <div className="grid grid-cols-3 gap-2.5 text-center font-mono">
              <div
                className="border py-2 px-2"
                style={{
                  backgroundColor: "var(--prophet-paper-2)",
                  borderColor: "var(--prophet-rule)",
                }}
              >
                <span className="block text-[9.5px] uppercase" style={{ color: "var(--prophet-ink-muted)" }}>
                  Files Changed
                </span>
                <span className="text-base font-bold tabular-nums" style={{ color: "var(--prophet-ink)" }}>
                  {loading ? "…" : filesChanged ?? "—"}
                </span>
              </div>
              <div
                className="border py-2 px-2"
                style={{
                  backgroundColor: "var(--prophet-diff-add-bg)",
                  borderColor: "var(--prophet-rule)",
                }}
              >
                <span className="block text-[9.5px] uppercase" style={{ color: "var(--prophet-diff-add)" }}>
                  Lines Added
                </span>
                <span className="text-base font-bold tabular-nums" style={{ color: "var(--prophet-diff-add)" }}>
                  {loading ? "…" : additions !== null ? `+${additions}` : "—"}
                </span>
              </div>
              <div
                className="border py-2 px-2"
                style={{
                  backgroundColor: "var(--prophet-diff-del-bg)",
                  borderColor: "var(--prophet-rule)",
                }}
              >
                <span className="block text-[9.5px] uppercase" style={{ color: "var(--prophet-diff-del)" }}>
                  Lines Deleted
                </span>
                <span className="text-base font-bold tabular-nums" style={{ color: "var(--prophet-diff-del)" }}>
                  {loading ? "…" : deletions !== null ? `-${deletions}` : "—"}
                </span>
              </div>
            </div>

            {/* Changed Files List */}
            <div>
              <h4
                className="font-cinzel text-[11px] font-bold uppercase tracking-[0.18em] mb-2 flex items-center gap-1.5"
                style={{ color: "var(--prophet-gold-bright)" }}
              >
                <FileCode2 className="w-3.5 h-3.5" style={{ color: "var(--prophet-gold)" }} />
                <span>Changed Files</span>
              </h4>

              {loading && (
                <div
                  className="flex items-center gap-2 text-xs font-mono py-3"
                  style={{ color: "var(--prophet-ink-muted)" }}
                >
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading diff from GitHub archives...</span>
                </div>
              )}

              {detailError && !loading && (
                <p
                  className="text-xs font-mono border p-3"
                  style={{
                    backgroundColor: "var(--prophet-diff-del-bg)",
                    borderColor: "var(--prophet-ribbon-bg)",
                    color: "var(--prophet-diff-del)",
                  }}
                >
                  {detailError}
                </p>
              )}

              {!loading && !detailError && files.length === 0 && (
                <p
                  className="text-sm font-cormorant italic"
                  style={{ color: "var(--prophet-ink-muted)" }}
                >
                  No file-level diff metadata returned for this commit.
                </p>
              )}

              {files.length > 0 && (
                <ul
                  className="divide-y border max-h-56 overflow-y-auto"
                  style={{
                    backgroundColor: "var(--prophet-input-bg)",
                    borderColor: "var(--prophet-rule)",
                  }}
                >
                  {files.map((f) => (
                    <li
                      key={f.filename}
                      className="flex items-center justify-between gap-3 px-3 py-2 text-[11px] font-mono"
                      style={{ borderColor: "var(--prophet-rule)" }}
                    >
                      <span
                        className="truncate"
                        style={{ color: "var(--prophet-ink)" }}
                        title={f.filename}
                      >
                        {f.filename}
                      </span>
                      <span className="shrink-0 flex items-center gap-2 text-[10px]">
                        <span
                          className="uppercase px-1 border"
                          style={{
                            color: "var(--prophet-ink-muted)",
                            borderColor: "var(--prophet-rule)",
                          }}
                        >
                          {f.status}
                        </span>
                        <span className="font-semibold" style={{ color: "var(--prophet-diff-add)" }}>
                          +{f.additions}
                        </span>
                        <span className="font-semibold" style={{ color: "var(--prophet-diff-del)" }}>
                          -{f.deletions}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Footer */}
          <div
            className="relative z-10 shrink-0 flex flex-wrap items-center justify-between gap-3 px-5 sm:px-8 py-4 border-t-2"
            style={{
              backgroundColor: "var(--prophet-paper-2)",
              borderColor: "var(--prophet-rule-strong)",
            }}
          >
            <span className="font-mono text-[10px]" style={{ color: "var(--prophet-ink-muted)" }}>
              Verified GitHub Commit Record
            </span>
            <a
              href={commit.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 border font-cinzel text-[11px] font-bold uppercase tracking-wider hover:brightness-110"
              style={{
                backgroundColor: "var(--prophet-ribbon-bg)",
                borderColor: "var(--prophet-gold)",
                color: "var(--prophet-ribbon-ink)",
              }}
            >
              <span>View on GitHub</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </motion.article>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}
