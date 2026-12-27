"use client";

import React from "react";
import { useGrimoire } from "@/context/GrimoireContext";

const CANDLES = [
  { left: "6%", top: "14%", delay: "0s", height: 42, scale: 1 },
  { left: "14%", top: "28%", delay: "1.3s", height: 30, scale: 0.85 },
  { left: "86%", top: "18%", delay: "0.8s", height: 38, scale: 0.95 },
  { left: "92%", top: "32%", delay: "2.1s", height: 28, scale: 0.8 },
];

export function FloatingCandles({ density = "normal" }: { density?: "subtle" | "normal" }) {
  const { recruiterMode, reducedMotion, lighting } = useGrimoire();
  if (recruiterMode || reducedMotion) return null;

  const list = density === "subtle" ? CANDLES.slice(0, 2) : CANDLES;

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-0" aria-hidden="true">
      {list.map((c, idx) => (
        <div
          key={idx}
          className="hidden md:flex flex-col items-center absolute animate-candle"
          style={{
            left: c.left,
            top: c.top,
            animationDelay: c.delay,
            transform: `scale(${c.scale})`,
            opacity: lighting === "lumos" ? 0.55 : 0.85,
          }}
        >
          {/* Halo */}
          <div className="w-8 h-8 -mb-3 rounded-full bg-gold-light/25 blur-md" />
          {/* Flame */}
          <div className="w-2 h-3.5 rounded-full bg-gradient-to-t from-[#E89B3C] via-[#FFD97D] to-[#FFFDF2] animate-flame shadow-[0_0_12px_rgba(255,215,120,0.9)]" />
          {/* Wick */}
          <div className="w-px h-1 bg-[#2A1B0E]" />
          {/* Wax body */}
          <div
            className="w-2.5 rounded-b-sm bg-gradient-to-b from-[#F4EBD5] via-[#DFD0B2] to-[#B09B76]/30"
            style={{ height: `${c.height}px` }}
          />
        </div>
      ))}
    </div>
  );
}
