"use client";

import React from "react";
import { useGrimoire } from "@/context/GrimoireContext";

const DUST_PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 17 + 5) % 96}%`,
  top: `${(i * 23 + 9) % 94}%`,
  size: i % 3 === 0 ? 3 : 2,
  duration: `${8 + (i % 5) * 2.5}s`,
  delay: `${(i % 6) * 1.1}s`,
  isPurple: i % 4 === 0,
}));

/**
 * Lightweight, GPU-friendly global atmospheric overlay (floating dust, sparkles & soft mist).
 */
export function MagicalAtmosphere() {
  const { recruiterMode, reducedMotion, lighting } = useGrimoire();
  if (recruiterMode || reducedMotion) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle Ambient Mist Layer */}
      <div
        className="animate-mist absolute inset-x-0 bottom-0 h-48 opacity-25"
        style={{
          background:
            lighting === "lumos"
              ? "linear-gradient(to top, rgba(198,161,91,0.16), transparent)"
              : "linear-gradient(to top, rgba(118,97,168,0.16), rgba(23,36,58,0.08), transparent)",
        }}
      />

      {/* Floating Dust Motes & Occasional Magical Purple / Gold Sparkles */}
      {DUST_PARTICLES.map((p) => (
        <span
          key={p.id}
          className="absolute rounded-full animate-dust"
          style={{
            left: p.left,
            top: p.top,
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.isPurple ? "#7661A8" : "#F4C978",
            opacity: lighting === "lumos" ? 0.22 : p.isPurple ? 0.42 : 0.48,
            boxShadow: p.isPurple
              ? "0 0 8px rgba(118,97,168,0.75)"
              : "0 0 8px rgba(244,201,120,0.65)",
            animationDuration: p.duration,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
}

/**
 * Ornamental Magical Section Divider.
 */
export function MagicalDivider({ className = "" }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center gap-4 my-6 px-4 select-none ${className}`}
      aria-hidden="true"
    >
      <span className="h-px flex-1 max-w-[140px] bg-gradient-to-r from-transparent to-gold/55" />
      <span className="flex items-center gap-2 text-candlelight text-[10px]">
        <span className="opacity-60">✦</span>
        <span className="w-2 h-2 rotate-45 border border-gold bg-magical-purple/40 shadow-[0_0_10px_rgba(244,201,120,0.5)]" />
        <span className="opacity-60">✦</span>
      </span>
      <span className="h-px flex-1 max-w-[140px] bg-gradient-to-l from-transparent to-gold/55" />
    </div>
  );
}

/**
 * Arcane Rune Loading Indicator.
 */
export function RuneLoader({ label = "Conjuring..." }: { label?: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-3 py-10 text-gold-light"
    >
      <div className="relative w-11 h-11 flex items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-gold/25 border-t-candlelight animate-spin" />
        <span className="absolute inset-2 rounded-full border border-magical-purple/45 border-b-magical-purple animate-[spin_2.2s_linear_infinite_reverse]" />
        <span className="text-xs text-candlelight" aria-hidden="true">✦</span>
      </div>
      <span className="font-mono text-[11px] tracking-[0.22em] uppercase text-[var(--text-muted)]">
        {label}
      </span>
    </div>
  );
}
