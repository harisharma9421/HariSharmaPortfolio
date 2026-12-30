"use client";

import React from "react";
import type { ProphetCommit } from "@/types/prophet";
import { getCategoryLabel } from "@/components/sections/prophet/ProphetHeadlineUtils";

/**
 * Vintage copperplate-style animated newspaper engraving tailored to the REAL
 * commit category (backend manuscript, clockwork gears, enchanted book, security
 * ward, blueprint architecture, interface craft, or telegraph press).
 * Zero fabricated bar charts — only real GitHub diff metrics below the plate.
 */
export function ProphetEngravingPlate({
  commit,
  reducedMotion,
  compact = false,
}: {
  commit: ProphetCommit;
  reducedMotion: boolean;
  compact?: boolean;
}) {
  const adds = commit.additions ?? 0;
  const dels = commit.deletions ?? 0;
  const total = adds + dels;
  const addPct = total > 0 ? Math.round((adds / total) * 100) : 0;

  return (
    <figure
      className={`relative w-full border-2 overflow-hidden select-none flex flex-col justify-between ${
        compact ? "h-[132px]" : "min-h-[218px] sm:min-h-[246px]"
      }`}
      style={{
        backgroundColor: "var(--prophet-paper-deep)",
        borderColor: "var(--prophet-rule-strong)",
      }}
    >
      {/* Subtle engraved copperplate crosshatch frame + diagonal etching lines */}
      <div
        className="pointer-events-none absolute inset-[5px] border"
        style={{
          borderColor: "var(--prophet-rule)",
          backgroundImage:
            "repeating-linear-gradient(-45deg, transparent 0px, transparent 10px, rgba(197,160,89,0.045) 10px, rgba(197,160,89,0.045) 11px)",
        }}
        aria-hidden="true"
      />

      {/* Top Plate Header */}
      <div
        className="relative z-10 flex items-center justify-between gap-2 px-3 pt-2.5 font-mono text-[9px] uppercase tracking-[0.16em]"
        style={{ color: "var(--prophet-ink-muted)" }}
      >
        <span className="truncate">{getCategoryLabel(commit.category)}</span>
        <span
          className="px-1.5 py-0.5 border font-semibold"
          style={{
            borderColor: "var(--prophet-rule)",
            color: "var(--prophet-gold-bright)",
          }}
        >
          {commit.shortSha}
        </span>
      </div>

      {/* Category-Matched Animated Engraving SVG */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-3 py-1">
        <EngravingArtwork category={commit.category} reducedMotion={reducedMotion} compact={compact} />
      </div>

      {/* Real-Data Diff Footer (never random bars!) */}
      <figcaption className="relative z-10 px-3 pb-2.5 space-y-1">
        {commit.statsLoaded && total > 0 && (
          <div
            className="h-1.5 w-full overflow-hidden flex border"
            style={{
              backgroundColor: "var(--prophet-diff-del-bg)",
              borderColor: "var(--prophet-rule)",
            }}
            aria-label={`Additions ${adds} versus deletions ${dels}`}
          >
            <span
              className="h-full transition-all duration-700"
              style={{ width: `${addPct}%`, backgroundColor: "var(--prophet-diff-add)" }}
            />
            <span
              className="h-full flex-1"
              style={{ backgroundColor: "var(--prophet-diff-del)", opacity: 0.75 }}
            />
          </div>
        )}
        <div
          className="flex items-center justify-between font-mono text-[9px]"
          style={{ color: "var(--prophet-ink-muted)" }}
        >
          {commit.statsLoaded && commit.filesChanged !== null ? (
            <>
              <span>
                <span style={{ color: "var(--prophet-diff-add)" }}>+{adds}</span>
                {" / "}
                <span style={{ color: "var(--prophet-diff-del)" }}>-{dels}</span>
              </span>
              <span>
                {commit.filesChanged} file{commit.filesChanged === 1 ? "" : "s"}
              </span>
            </>
          ) : (
            <>
              <span className="truncate">{commit.repoName}</span>
              <span>Open for diff</span>
            </>
          )}
        </div>
      </figcaption>
    </figure>
  );
}

function EngravingArtwork({
  category,
  reducedMotion,
  compact,
}: {
  category: ProphetCommit["category"];
  reducedMotion: boolean;
  compact: boolean;
}) {
  const size = compact ? 76 : 168;
  const strokeMain = "var(--prophet-gold)";
  const strokeInk = "var(--prophet-ink)";
  const accent = "var(--prophet-ribbon-bg)";

  if (category === "infrastructure") {
    return (
      <svg width={size} height={size * 0.72} viewBox="0 0 120 86" fill="none" aria-hidden="true">
        {/* Large clockwork gear */}
        <g className={reducedMotion ? "" : "animate-gear-spin"}>
          <circle cx="46" cy="44" r="21" stroke={strokeMain} strokeWidth="2.5" strokeDasharray="6 4" />
          <circle cx="46" cy="44" r="14" stroke={strokeInk} strokeWidth="1.2" strokeOpacity="0.6" />
          <circle cx="46" cy="44" r="5" fill={accent} stroke={strokeMain} strokeWidth="1.2" />
          <path d="M46 23 V65 M25 44 H67" stroke={strokeMain} strokeWidth="1" strokeOpacity="0.55" />
        </g>
        {/* Interlocking smaller gear */}
        <g className={reducedMotion ? "" : "animate-gear-spin-rev"}>
          <circle cx="80" cy="30" r="13" stroke={strokeInk} strokeWidth="2.2" strokeDasharray="5 3.5" />
          <circle cx="80" cy="30" r="6" stroke={strokeMain} strokeWidth="1.2" />
          <circle cx="80" cy="30" r="2.2" fill={strokeMain} />
        </g>
        {/* Lower brass cog */}
        <g className={reducedMotion ? "" : "animate-gear-spin"}>
          <circle cx="78" cy="62" r="10" stroke={strokeMain} strokeWidth="2" strokeDasharray="4 3" />
          <circle cx="78" cy="62" r="3" fill={strokeInk} fillOpacity="0.6" />
        </g>
      </svg>
    );
  }

  if (category === "docs") {
    return (
      <svg width={size} height={size * 0.72} viewBox="0 0 120 86" fill="none" aria-hidden="true">
        {/* Open enchanted grimoire */}
        <path d="M16 66 Q38 56 60 66 Q82 56 104 66 L104 22 Q82 12 60 22 Q38 12 16 22 Z" stroke={strokeMain} strokeWidth="1.8" fill="var(--prophet-paper-2)" />
        <line x1="60" y1="22" x2="60" y2="68" stroke={strokeMain} strokeWidth="1.6" />
        <g stroke={strokeInk} strokeWidth="1" strokeOpacity="0.65">
          <line x1="26" y1="31" x2="52" y2="29" className={reducedMotion ? "" : "animate-ink-draw"} />
          <line x1="26" y1="39" x2="52" y2="37" />
          <line x1="26" y1="47" x2="48" y2="45" />
          <line x1="68" y1="29" x2="94" y2="31" />
          <line x1="68" y1="37" x2="94" y2="39" className={reducedMotion ? "" : "animate-ink-draw"} />
          <line x1="68" y1="45" x2="88" y2="47" />
        </g>
        <path d="M60 22 Q72 18 82 26" stroke={strokeMain} strokeWidth="1" strokeDasharray="2 2" />
      </svg>
    );
  }

  if (category === "security") {
    return (
      <svg width={size} height={size * 0.72} viewBox="0 0 120 86" fill="none" aria-hidden="true">
        {/* Rotating arcane ward circle */}
        <g className={reducedMotion ? "" : "animate-gear-spin"}>
          <circle cx="60" cy="43" r="32" stroke={strokeMain} strokeWidth="1" strokeDasharray="5 5" opacity="0.65" />
        </g>
        {/* Padlock shackle & body */}
        <path d="M48 39 V29 C48 20 72 20 72 29 V39" stroke={strokeMain} strokeWidth="3" strokeLinecap="round" />
        <rect x="40" y="38" width="40" height="30" rx="3" fill="var(--prophet-paper-2)" stroke={strokeMain} strokeWidth="1.8" />
        <circle cx="60" cy="51" r="5" fill={accent} stroke={strokeMain} strokeWidth="1.2" />
        <path d="M58.5 54 L57.5 62 H62.5 L61.5 54 Z" fill={strokeInk} />
      </svg>
    );
  }

  if (category === "architecture") {
    return (
      <svg width={size} height={size * 0.72} viewBox="0 0 120 86" fill="none" aria-hidden="true">
        {/* Layered architectural boxes & compass arch */}
        <rect x="18" y="18" width="26" height="18" stroke={strokeMain} strokeWidth="1.5" fill="var(--prophet-paper-2)" />
        <rect x="76" y="18" width="26" height="18" stroke={strokeMain} strokeWidth="1.5" fill="var(--prophet-paper-2)" />
        <rect x="46" y="52" width="28" height="18" stroke={strokeInk} strokeWidth="1.6" fill="var(--prophet-paper-2)" />
        <path
          d="M44 27 H76 M31 36 V61 H46 M89 36 V61 H74"
          stroke={strokeMain}
          strokeWidth="1.4"
          strokeDasharray="4 3"
          className={reducedMotion ? "" : "animate-ink-draw"}
        />
        <circle cx="60" cy="27" r="4" fill={accent} stroke={strokeMain} strokeWidth="1.2" />
      </svg>
    );
  }

  if (category === "backend") {
    return (
      <svg width={size} height={size * 0.72} viewBox="0 0 120 86" fill="none" aria-hidden="true">
        {/* Unrolled parchment code manuscript */}
        <rect x="26" y="12" width="68" height="62" rx="2" stroke={strokeMain} strokeWidth="1.8" fill="var(--prophet-paper-2)" />
        <ellipse cx="60" cy="12" rx="34" ry="4" stroke={strokeMain} strokeWidth="1.2" fill="var(--prophet-paper)" />
        <ellipse cx="60" cy="74" rx="34" ry="4" stroke={strokeMain} strokeWidth="1.2" fill="var(--prophet-paper)" />
        {/* Engraved code brackets & live animated ink lines */}
        <g stroke={strokeInk} strokeWidth="1.2" strokeOpacity="0.8">
          <path d="M40 28 L35 33 L40 38" stroke={strokeMain} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M80 28 L85 33 L80 38" stroke={strokeMain} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="46" y1="30" x2="74" y2="30" className={reducedMotion ? "" : "animate-ink-draw"} />
          <line x1="46" y1="38" x2="70" y2="38" />
          <line x1="36" y1="48" x2="82" y2="48" className={reducedMotion ? "" : "animate-ink-draw"} />
          <line x1="36" y1="56" x2="72" y2="56" />
          <line x1="36" y1="63" x2="62" y2="63" />
        </g>
        <circle cx="80" cy="60" r="5" fill={accent} stroke={strokeMain} strokeWidth="1" />
      </svg>
    );
  }

  if (category === "ui") {
    return (
      <svg width={size} height={size * 0.72} viewBox="0 0 120 86" fill="none" aria-hidden="true">
        {/* Ornate picture frame & quill flourish */}
        <rect x="20" y="14" width="80" height="58" stroke={strokeMain} strokeWidth="2" fill="var(--prophet-paper-2)" />
        <rect x="26" y="20" width="68" height="46" stroke={strokeInk} strokeWidth="0.9" strokeOpacity="0.55" />
        <rect x="33" y="27" width="54" height="10" stroke={strokeMain} strokeWidth="1" />
        <rect x="33" y="42" width="24" height="18" stroke={strokeInk} strokeWidth="1" />
        <rect x="62" y="42" width="25" height="18" stroke={strokeMain} strokeWidth="1" />
        <path d="M52 54 Q66 30 92 18" stroke={strokeMain} strokeWidth="1.6" className={reducedMotion ? "" : "animate-ink-draw"} />
      </svg>
    );
  }

  // Default: Victorian Telegraph Press Stamp
  return (
    <svg width={size} height={size * 0.72} viewBox="0 0 120 86" fill="none" aria-hidden="true">
      <circle cx="60" cy="43" r="28" stroke={strokeMain} strokeWidth="1.6" strokeDasharray="3 3" className={reducedMotion ? "" : "animate-gear-spin"} />
      <circle cx="60" cy="43" r="20" stroke={strokeInk} strokeWidth="1.2" />
      <path d="M40 43 H80 M60 23 V63" stroke={strokeMain} strokeWidth="1.2" opacity="0.65" />
      <path d="M47 55 Q60 34 73 28" stroke={strokeInk} strokeWidth="2" strokeLinecap="round" className={reducedMotion ? "" : "animate-ink-draw"} />
      <circle cx="60" cy="43" r="4" fill={accent} stroke={strokeMain} strokeWidth="1.1" />
    </svg>
  );
}
