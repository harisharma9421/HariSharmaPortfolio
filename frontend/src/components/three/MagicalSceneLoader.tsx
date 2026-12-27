"use client";

import React, { useEffect, useState } from "react";

interface MagicalSceneLoaderProps {
  title: string;
  subtitle?: string;
  slowMessage?: string;
  /** Optional 0-100 download progress; omit for indeterminate shimmer */
  progress?: number;
  className?: string;
}

/**
 * Reusable Hogwarts-inspired loading overlay for 3D scenes (Grand Staircase & Owlery).
 * Uses pure GPU-friendly CSS transforms and shows a reassuring message if loading takes > 3.5s.
 */
export function MagicalSceneLoader({
  title,
  subtitle = "Preparing magical geometry & lighting...",
  slowMessage = "Still loading — high-detail 3D assets may take a few extra seconds on slower connections.",
  progress,
  className = "",
}: MagicalSceneLoaderProps) {
  const [takingLong, setTakingLong] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setTakingLong(true), 3500);
    return () => clearTimeout(timer);
  }, []);

  const hasDeterminate = typeof progress === "number" && progress > 0 && progress <= 100;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`day-inverse w-full h-full flex flex-col items-center justify-center p-5 text-center bg-gradient-to-b from-[#0E1528] via-[#0B1020] to-[#080B12] ${className}`}
    >
      {/* Concentric Rotating Arcane Rune Rings */}
      <div className="relative w-16 h-16 mb-4 flex items-center justify-center" aria-hidden="true">
        <span className="absolute inset-0 rounded-full border-2 border-[#C9A45C]/25 border-t-[#F6D28B] animate-spin" />
        <span
          className="absolute inset-2 rounded-full border border-[#C9A45C]/30 border-b-[#9B86D4] animate-spin"
          style={{ animationDirection: "reverse", animationDuration: "2.2s" }}
        />
        <span className="w-2.5 h-2.5 rotate-45 bg-[#F6D28B] shadow-[0_0_16px_rgba(246,210,139,0.9)] animate-pulse" />
      </div>

      <p className="font-cinzel text-xs sm:text-sm font-bold tracking-[0.16em] uppercase text-[#FFEAAC]">
        {title}
        {hasDeterminate ? ` • ${progress}%` : "..."}
      </p>

      {/* Progress Track */}
      <div className="relative w-44 sm:w-52 h-1.5 mt-3 rounded-full bg-[#1B2235] border border-[#C9A45C]/30 overflow-hidden">
        {hasDeterminate ? (
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#C9A45C] via-[#F6D28B] to-[#FFF2C4] transition-[width] duration-200 ease-out"
            style={{ width: `${Math.min(100, Math.max(4, progress))}%` }}
          />
        ) : (
          <div className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-[#F6D28B] to-transparent animate-pulse" />
        )}
      </div>

      <p className="font-cormorant italic text-sm text-[#D8CDB5] mt-3 max-w-xs leading-snug">
        {takingLong ? slowMessage : subtitle}
      </p>
    </div>
  );
}
