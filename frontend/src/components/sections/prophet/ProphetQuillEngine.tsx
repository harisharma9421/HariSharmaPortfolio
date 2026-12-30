"use client";

import React, { useEffect, useState } from "react";

export interface QuillPoint {
  x: number;
  y: number;
}

export interface InkDroplet {
  id: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  size: number;
}

/** Smooth count-up hook for GitHub KPI numbers (plays once, respects reducedMotion). */
export function useCountUp(
  target: number,
  active: boolean,
  reducedMotion: boolean,
  durationMs = 850
): number {
  const [val, setVal] = useState(reducedMotion ? target : 0);

  useEffect(() => {
    if (reducedMotion || !active) {
      setVal(reducedMotion ? target : 0);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setVal(Math.round(target * eased));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, active, reducedMotion, durationMs]);

  return val;
}

/**
 * Reserves exact final height & line-wrap of the full heading while progressively
 * revealing characters behind an invisible zero-width caret marker so the floating
 * quill nib tracks EVERY letter & line break with ZERO layout shift.
 */
export function QuillWriteText({
  fullText,
  visibleCount,
  caretRef,
  className = "",
  isWriting = false,
}: {
  fullText: string;
  visibleCount: number;
  caretRef?: React.RefObject<HTMLSpanElement | null>;
  className?: string;
  isWriting?: boolean;
}) {
  const shown = fullText.slice(0, visibleCount);
  const done = visibleCount >= fullText.length;

  return (
    <span className={`relative block ${className}`}>
      {/* Invisible full text locks exact height/width/wrapping from frame 0 (CLS = 0) */}
      <span className="invisible select-none block" aria-hidden="true">
        {fullText}
      </span>
      {/* Screen-reader accessible text */}
      <span className="sr-only">{fullText}</span>
      {/* Live revealed ink overlay */}
      <span
        aria-hidden="true"
        className="absolute inset-0 block pointer-events-none"
      >
        <span>{shown}</span>
        {!done && (
          <span
            ref={caretRef}
            className="inline-block w-0 h-[0.72em] align-baseline"
          />
        )}
        {isWriting && !done && (
          <span
            className="inline-block w-[3px] h-[0.68em] ml-[1px] align-baseline rounded-full opacity-75 animate-pulse"
            style={{ backgroundColor: "var(--prophet-gold-bright)" }}
          />
        )}
      </span>
    </span>
  );
}

/**
 * Antique crystal & brass inkpot placed cleanly beside the masthead.
 * The quill rests here before and after its writing sequence.
 */
export function AntiqueInkpot({
  inkpotRef,
  isEmpty,
}: {
  inkpotRef: React.RefObject<HTMLDivElement | null>;
  isEmpty: boolean;
}) {
  return (
    <div
      ref={inkpotRef}
      className="relative flex flex-col items-center justify-end w-12 h-14 sm:w-14 sm:h-16 select-none shrink-0"
      aria-hidden="true"
    >
      {/* Subtle candlelit shimmer ring */}
      <div
        className="absolute inset-x-1 bottom-1 h-4 rounded-full blur-md opacity-45"
        style={{ backgroundColor: "var(--prophet-gold)" }}
      />
      <svg
        width="44"
        height="48"
        viewBox="0 0 44 48"
        fill="none"
        className="relative z-10 drop-shadow-[0_6px_12px_rgba(0,0,0,0.5)]"
      >
        {/* Neck & brass collar */}
        <rect x="16" y="13" width="12" height="5" rx="1.5" fill="var(--prophet-gold)" stroke="#2B1C0E" strokeWidth="1" />
        <ellipse cx="22" cy="13" rx="6.5" ry="2.2" fill="#0E0B0A" stroke="var(--prophet-gold-bright)" strokeWidth="0.9" />
        {/* Faceted antique glass inkwell body */}
        <path
          d="M14 18 L30 18 L36 33 Q36 42 22 43 Q8 42 8 33 Z"
          fill="#1B1715"
          stroke="var(--prophet-gold)"
          strokeWidth="1.3"
        />
        {/* Deep obsidian ink level inside */}
        <path
          d="M11 31 Q22 28.5 33 31 L34.5 34 Q34.5 40.5 22 41.2 Q9.5 40.5 9.5 34 Z"
          fill="#070505"
        />
        {/* Glass reflection highlight */}
        <path d="M13.5 22 L11.5 31" stroke="rgba(255,240,210,0.42)" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M28 21 L31 29" stroke="rgba(197,160,89,0.32)" strokeWidth="1.2" strokeLinecap="round" />
        {/* Small resting nib stub when idle */}
        {!isEmpty && (
          <g opacity="0.2">
            <line x1="22" y1="14" x2="26" y2="6" stroke="var(--prophet-ink)" strokeWidth="1" />
          </g>
        )}
      </svg>
      <span
        className="mt-0.5 font-mono text-[8px] uppercase tracking-[0.16em]"
        style={{ color: "var(--prophet-ink-muted)" }}
      >
        Inkwell
      </span>
    </div>
  );
}

/**
 * Independent realistic antique feather quill.
 * Its exact split-steel nib tip sits at SVG coordinate (0, 108) -> anchored via
 * left/top offset so placing (x, y) puts the NIB TIP directly on the writing caret.
 */
export function FloatingQuill({
  pos,
  writing,
  visible,
  droplets,
  tiltDeg = 0,
}: {
  pos: QuillPoint;
  writing: boolean;
  visible: boolean;
  droplets: InkDroplet[];
  tiltDeg?: number;
}) {
  if (!visible) return null;

  // Width=86, Height=108 -> nib tip is at (4, 104) inside SVG
  const nibOffsetX = 4;
  const nibOffsetY = 104;

  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
      {/* Subtle falling ink droplets trailing behind nib */}
      {droplets.map((d) => (
        <span
          key={d.id}
          className="animate-ink-dot absolute rounded-full"
          style={{
            left: `${d.x}px`,
            top: `${d.y}px`,
            width: `${d.size}px`,
            height: `${d.size}px`,
            backgroundColor: "var(--prophet-gold-bright)",
            boxShadow: "0 0 6px var(--prophet-gold)",
            // CSS vars drive subtle directional spray
            ["--dx" as string]: `${d.dx}px`,
            ["--dy" as string]: `${d.dy}px`,
          }}
        />
      ))}

      {/* Independent Antique Feather Quill */}
      <div
        className="absolute will-change-transform"
        style={{
          left: `${pos.x - nibOffsetX}px`,
          top: `${pos.y - nibOffsetY}px`,
          transformOrigin: `${nibOffsetX}px ${nibOffsetY}px`,
          transform: `rotate(${writing ? -5 + tiltDeg : 8}deg)`,
          transition: writing
            ? "left 70ms linear, top 70ms linear, transform 90ms ease-out"
            : "left 780ms cubic-bezier(0.22, 1, 0.36, 1), top 780ms cubic-bezier(0.22, 1, 0.36, 1), transform 650ms cubic-bezier(0.22, 1, 0.36, 1)",
          filter: "drop-shadow(6px 10px 8px rgba(0,0,0,0.48))",
        }}
      >
        <svg width="86" height="108" viewBox="0 0 86 108" fill="none">
          <defs>
            <linearGradient id="quillFeatherGrad" x1="12" y1="84" x2="78" y2="8" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#A68B62" />
              <stop offset="32%" stopColor="#E9DEC4" />
              <stop offset="68%" stopColor="#CBB489" />
              <stop offset="100%" stopColor="#6D5333" />
            </linearGradient>
            <linearGradient id="quillGoldFerrule" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5DC9C" />
              <stop offset="50%" stopColor="#B88E42" />
              <stop offset="100%" stopColor="#6E4E1B" />
            </linearGradient>
          </defs>

          {/* Outer lush plume vane */}
          <path
            d="M17 81 C20 55, 36 22, 79 6 C72 28, 61 48, 42 64 C33 71, 24 76, 17 81 Z"
            fill="url(#quillFeatherGrad)"
            stroke="#3B2B18"
            strokeWidth="1"
          />

          {/* Individual delicate feather barb notches */}
          <g stroke="#4A3620" strokeWidth="0.7" strokeOpacity="0.55">
            <path d="M25 71 L38 56" />
            <path d="M31 64 L48 45" />
            <path d="M39 54 L59 33" />
            <path d="M49 41 L69 20" />
            <path d="M58 29 L74 13" />
            {/* Soft dark wing-edge bands for snowy/barn-owl plume realism */}
            <path d="M29 52 L39 54" strokeWidth="1.2" />
            <path d="M39 38 L52 40" strokeWidth="1.3" />
            <path d="M52 24 L65 25" strokeWidth="1.2" />
          </g>

          {/* Central glossy rachis shaft curving down to the ferrule */}
          <path
            d="M12 89 C23 73, 42 46, 78 7"
            stroke="#2B1C0E"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M13 88 C24 72, 43 45, 76 9"
            stroke="#F5ECD7"
            strokeWidth="0.7"
            strokeOpacity="0.85"
            strokeLinecap="round"
          />

          {/* Antique gold collar / ferrule */}
          <path
            d="M9.5 87 L15.5 92 L12 97 L6 92 Z"
            fill="url(#quillGoldFerrule)"
            stroke="#2A1C0D"
            strokeWidth="0.8"
          />

          {/* Pointed split steel ink nib — tip precisely at (4, 104) */}
          <path
            d="M7.5 93 L11.5 96.5 L4 104 Z"
            fill="#C7B99D"
            stroke="#1C140C"
            strokeWidth="0.9"
          />
          {/* Nib ink slit & breather hole */}
          <circle cx="8.2" cy="96.6" r="0.9" fill="#1C140C" />
          <line x1="7.7" y1="97.3" x2="4.2" y2="103.6" stroke="#1C140C" strokeWidth="0.7" />
          {/* Tiny glistening ink drop right at the nib tip when writing */}
          {writing && (
            <circle cx="4" cy="104" r="1.8" fill="var(--prophet-gold-bright)" opacity="0.85" />
          )}
        </svg>
      </div>
    </div>
  );
}
