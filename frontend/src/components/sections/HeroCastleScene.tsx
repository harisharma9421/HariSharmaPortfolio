"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { BookOpen, Briefcase, Eye, Mail } from "lucide-react";
import { useGrimoire } from "@/context/GrimoireContext";
import type { PortfolioProfile } from "@/types/portfolio";
import { FloatingCandles } from "@/components/effects/FloatingCandles";

const STARS = Array.from({ length: 48 }, (_, i) => ({
  id: i,
  left: `${(i * 23 + 7) % 98}%`,
  top: `${(i * 17 + 4) % 54}%`,
  size: (i % 3) + 1,
  delay: `${(i % 7) * 0.55}s`,
}));

export function HeroCastleScene({ profile }: { profile: PortfolioProfile }) {
  const { lighting, setExperienceMode, recruiterMode, reducedMotion } = useGrimoire();
  const moonLayerRef = useRef<HTMLDivElement | null>(null);
  const castleLayerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (recruiterMode || reducedMotion) return;
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 420);
        if (moonLayerRef.current) {
          moonLayerRef.current.style.transform = `translate3d(0, ${y * 0.05}px, 0)`;
        }
        if (castleLayerRef.current) {
          castleLayerRef.current.style.transform = `translate3d(0, ${y * 0.09}px, 0)`;
        }
        rafId = 0;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [recruiterMode, reducedMotion]);

  return (
    <section
      id="home"
      className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center overflow-hidden px-4 sm:px-6 py-16 sm:py-20"
    >
      {/* Rich Nocturnal Sky */}
      <div
        className="absolute inset-0 transition-colors duration-500"
        style={{
          background:
            lighting === "lumos"
              ? "linear-gradient(180deg, #e6edf0 0%, #f6f4ee 58%, #e6ddcb 100%)"
              : "linear-gradient(180deg, #070A12 0%, #0D1730 48%, #0B1224 76%, #070A12 100%)",
        }}
        aria-hidden="true"
      />

      {/* Stars */}
      {lighting === "nox" && (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {STARS.map((s) => (
            <span
              key={s.id}
              className="absolute rounded-full bg-gold-pale/80"
              style={{
                left: s.left,
                top: s.top,
                width: `${s.size}px`,
                height: `${s.size}px`,
                opacity: 0.35 + (s.id % 5) * 0.14,
              }}
            />
          ))}
        </div>
      )}

      {/* Textured Full Moon, Drifting Clouds & Distant Birds */}
      <div
        ref={moonLayerRef}
        className="pointer-events-none absolute inset-0 overflow-hidden will-change-transform"
        aria-hidden="true"
      >
        <div
          className="absolute right-[10%] sm:right-[16%] top-[9%] w-28 h-28 sm:w-44 sm:h-44 rounded-full"
          style={{
            background:
              lighting === "lumos"
                ? "radial-gradient(circle at 42% 38%, #FFF7E0 0%, #F2D79B 42%, rgba(232,193,118,0.22) 72%, transparent 100%)"
                : "radial-gradient(circle at 38% 34%, #FFFDF5 0%, #EDE1C5 44%, #C7B99D 76%, rgba(184,199,223,0.16) 100%)",
            boxShadow:
              lighting === "nox"
                ? "0 0 85px 24px rgba(184,199,223,0.22), inset -12px -10px 26px rgba(80,92,120,0.35)"
                : "0 0 60px 18px rgba(242,215,155,0.45)",
          }}
        />
        {!recruiterMode && (
          <div className="animate-clouds absolute inset-x-0 top-[14%] h-44 opacity-35">
            <div className="mx-auto w-[125%] h-24 rounded-full bg-gradient-to-r from-transparent via-[#96AED4]/22 to-transparent blur-2xl" />
          </div>
        )}
      </div>

      {/* Multi-Layer Gothic Castle Skyline + Dark Reflective Lake */}
      <div
        ref={castleLayerRef}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] flex flex-col justify-end will-change-transform"
        aria-hidden="true"
      >
        <svg viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" className="w-full h-[78%]">
          {/* Moonlit Mountains */}
          <path
            d="M0 420 L0 280 L190 210 L380 275 L560 195 L740 265 L950 185 L1160 250 L1320 205 L1440 260 L1440 420 Z"
            fill={lighting === "lumos" ? "rgba(142,101,32,0.16)" : "#0D1528"}
          />
          {/* Castle Towers & Spires */}
          <path
            d="M0 420 L0 355 L210 340 L290 285 L312 195 L328 245 L350 260 L376 155 L394 215 L440 240 L466 135 L488 78 L510 135 L536 220 L585 220 L608 110 L626 42 L644 110 L668 205 L710 205 L736 142 L758 205 L815 225 L842 128 L866 225 L920 265 L955 182 L982 265 L1065 320 L1440 355 L1440 420 Z"
            fill={lighting === "lumos" ? "rgba(42,31,20,0.28)" : "#080D18"}
            stroke={lighting === "lumos" ? "rgba(142,101,32,0.3)" : "rgba(201,164,92,0.22)"}
            strokeWidth="1.2"
          />
          {/* Warm Illuminated Castle Windows */}
          {[
            [374, 195], [486, 130], [486, 162], [486, 192],
            [624, 108], [624, 140], [624, 174], [616, 204], [634, 204],
            [734, 185], [840, 178], [952, 224],
          ].map(([wx, wy], i) => (
            <rect
              key={i}
              x={wx}
              y={wy}
              width="5"
              height="11"
              rx="2.5"
              fill="#F6D28B"
              opacity={lighting === "lumos" ? 0.5 : 0.9}
            />
          ))}
        </svg>
        {/* Dark Reflective Lake Band */}
        <div
          className="w-full h-[22%] relative overflow-hidden"
          style={{
            background:
              lighting === "lumos"
                ? "linear-gradient(180deg, rgba(142,101,32,0.2), rgba(232,214,172,0.8))"
                : "linear-gradient(180deg, #091122 0%, #05080F 100%)",
          }}
        >
          <div
            className="absolute right-[13%] sm:right-[19%] top-0 w-24 sm:w-36 h-full opacity-35 blur-md"
            style={{
              background:
                "linear-gradient(180deg, rgba(246,210,139,0.45) 0%, transparent 100%)",
            }}
          />
        </div>
      </div>

      {/* Floating Candles */}
      <FloatingCandles density="normal" />

      {/* Integrated Landscape Typography — renders immediately at opacity:1 for fast LCP */}
      <div
        className={`relative z-10 w-full max-w-4xl px-6 py-9 rounded-frame text-center transition-colors duration-300 ${
          lighting === "lumos"
            ? "bg-[#fffdf8]/90 backdrop-blur-[2px] border border-[#8E6520]/25 shadow-[0_14px_40px_rgba(60,40,15,0.12)]"
            : ""
        }`}
      >
        <p
          className={`font-mono text-[11px] font-semibold tracking-[0.28em] uppercase mb-3 ${
            lighting === "lumos" ? "text-[#7A5210]" : "text-gold-light/90"
          }`}
        >
          The Developer&apos;s Grimoire
        </p>

        <h1
          className={`font-magical min-h-[1.04em] text-5xl sm:text-7xl lg:text-[5.5rem] tracking-[0.08em] leading-[1.04] gold-engraved uppercase mb-4 ${
            lighting === "lumos" ? "" : "drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)]"
          }`}
        >
          {profile.fullName}
        </h1>

        <p
          className={`font-cinzel text-sm sm:text-lg font-bold tracking-[0.24em] uppercase mb-2 ${
            lighting === "lumos" ? "text-[#1F150C]" : "text-[#F4ECE0]"
          }`}
        >
          Backend Software Developer
        </p>

        <p
          className={`font-mono text-xs sm:text-sm font-semibold tracking-[0.18em] mb-6 ${
            lighting === "lumos" ? "text-[#6E470A]" : "text-candlelight"
          }`}
        >
          Java • Spring Boot • Node.js • SQL
        </p>

        <p
          className={`font-inter text-sm sm:text-base max-w-2xl mx-auto leading-relaxed mb-9 ${
            lighting === "lumos"
              ? "text-[#3A2A1C]"
              : "text-ui-secondary drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
          }`}
        >
          Computer Engineering student specializing in backend APIs, relational databases, and secure full-stack systems using Java, Spring Boot, Node.js, and SQL.
        </p>

        {/* Simplified Primary CTAs + Prominent Recruiter View */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/projects"
            className="bevel-gold inline-flex items-center gap-2 px-6 py-3 rounded-frame font-cinzel text-xs font-bold tracking-[0.16em] uppercase"
          >
            <BookOpen className="w-4 h-4" />
            <span>Explore My Work</span>
          </Link>
          <Link
            href="/resume"
            className="bevel-slate inline-flex items-center gap-2 px-6 py-3 rounded-frame font-cinzel text-xs font-semibold tracking-[0.16em] uppercase"
          >
            <Eye className="w-4 h-4" />
            <span>View Resume</span>
          </Link>
          <Link
            href="/contact"
            className="bevel-slate inline-flex items-center gap-2 px-6 py-3 rounded-frame font-cinzel text-xs font-semibold tracking-[0.16em] uppercase"
          >
            <Mail className="w-4 h-4" />
            <span>Contact Me</span>
          </Link>
          <button
            type="button"
            onClick={() => setExperienceMode("recruiter")}
            className={`inline-flex items-center gap-2 px-5 py-3 rounded-frame border font-cinzel text-xs font-semibold tracking-[0.14em] uppercase cursor-pointer transition-colors ${
              lighting === "lumos"
                ? "border-[#531B2A] bg-[#531B2A] text-[#FDF6E6] hover:bg-[#6B2336]"
                : "border-gold/45 day-inverse bg-house-burgundy/75 text-gold-pale hover:bg-house-burgundy"
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Recruiter View</span>
          </button>
        </div>
      </div>
    </section>
  );
}
