"use client";

import React from "react";

export function CornerFlourishes({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true">
      {/* Top-Left Baroque Gilded Scroll */}
      <svg className="absolute top-1 left-1 w-7 h-7 text-gold/85" viewBox="0 0 28 28" fill="none">
        <path d="M2 20V5Q2 2 5 2H20" stroke="currentColor" strokeWidth="1.6" />
        <path d="M6 15V6H15" stroke="currentColor" strokeWidth="0.9" opacity="0.7" />
        <circle cx="6" cy="6" r="1.4" fill="currentColor" />
      </svg>
      {/* Top-Right Baroque Gilded Scroll */}
      <svg className="absolute top-1 right-1 w-7 h-7 text-gold/85" viewBox="0 0 28 28" fill="none">
        <path d="M8 2H23Q26 2 26 5V20" stroke="currentColor" strokeWidth="1.6" />
        <path d="M13 6H22V15" stroke="currentColor" strokeWidth="0.9" opacity="0.7" />
        <circle cx="22" cy="6" r="1.4" fill="currentColor" />
      </svg>
      {/* Bottom-Left Baroque Gilded Scroll */}
      <svg className="absolute bottom-1 left-1 w-7 h-7 text-gold/85" viewBox="0 0 28 28" fill="none">
        <path d="M2 8V23Q2 26 5 26H20" stroke="currentColor" strokeWidth="1.6" />
        <path d="M6 13V22H15" stroke="currentColor" strokeWidth="0.9" opacity="0.7" />
        <circle cx="6" cy="22" r="1.4" fill="currentColor" />
      </svg>
      {/* Bottom-Right Baroque Gilded Scroll */}
      <svg className="absolute bottom-1 right-1 w-7 h-7 text-gold/85" viewBox="0 0 28 28" fill="none">
        <path d="M8 26H23Q26 26 26 23V8" stroke="currentColor" strokeWidth="1.6" />
        <path d="M13 22H22V13" stroke="currentColor" strokeWidth="0.9" opacity="0.7" />
        <circle cx="22" cy="22" r="1.4" fill="currentColor" />
      </svg>
    </div>
  );
}

export function ChapterHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: "center" | "left";
}) {
  const centered = align === "center";
  return (
    <div className={centered ? "text-center max-w-3xl mx-auto mb-12" : "mb-10"}>
      <div
        className={`flex items-center gap-3 mb-3 ${
          centered ? "justify-center" : "justify-start"
        }`}
      >
        <span className="h-px w-8 bg-gold/45" />
        <span className="font-mono text-[11px] tracking-[0.26em] uppercase text-gold">
          {eyebrow}
        </span>
        <span className="h-px w-8 bg-gold/45" />
      </div>
      <h2 className="font-magical text-3xl sm:text-4xl lg:text-[2.75rem] tracking-[0.06em] leading-tight gold-engraved uppercase">
        {title}
      </h2>
      <div
        className={`flex items-center gap-3 my-4 ${
          centered ? "justify-center" : "justify-start"
        }`}
      >
        <span className="h-px w-16 bg-gradient-to-r from-transparent to-gold/55" />
        <span className="text-gold text-xs select-none" aria-hidden="true">
          ✦
        </span>
        <span className="h-px w-16 bg-gradient-to-l from-transparent to-gold/55" />
      </div>
      {subtitle && (
        <p className="font-cormorant italic text-lg sm:text-xl text-[var(--text-muted)]">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function WaxSealBadge({
  label = "HS",
  size = "md",
  className = "",
}: {
  label?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const dims =
    size === "lg" ? "w-16 h-16 text-lg" : size === "sm" ? "w-9 h-9 text-xs" : "w-12 h-12 text-sm";
  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full bg-gradient-to-br day-inverse from-[#7F242C] via-[#641C23] to-[#3B0D12] border border-[#9E464D]/60 shadow-[0_6px_18px_rgba(0,0,0,0.6),inset_0_2px_4px_rgba(255,190,190,0.2)] font-cinzel-dec font-bold text-gold-pale tracking-wider select-none ${dims} ${className}`}
      aria-hidden="true"
    >
      <span className="absolute inset-1 rounded-full border border-gold/30 pointer-events-none" />
      {label}
    </div>
  );
}
