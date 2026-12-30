"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Compass, Flame, Footprints, RotateCw, Sparkles, X } from "lucide-react";
import { useGrimoire } from "@/context/GrimoireContext";

export interface StaircaseFloor {
  floor: string;
  label: string;
  wing: string;
  href: string;
  accent: string;
  side: "left" | "right";
  pivotAngle: number;
  note: string;
}

const FLOORS: StaircaseFloor[] = [
  { floor: "News", label: "The Daily Prophet", wing: "Developer Chronicles", href: "/daily-prophet", accent: "#F4C978", side: "right", pivotAngle: 6, note: "Live GitHub commits & stats" },
  { floor: "VII", label: "The Owlery", wing: "Contact", href: "/contact", accent: "#F4C978", side: "left", pivotAngle: -11, note: "Send a sealed owl missive" },
  { floor: "VI", label: "Enchanted Scroll", wing: "Resume", href: "/resume", accent: "#E8C176", side: "right", pivotAngle: 10, note: "Inspect & download CV" },
  { floor: "V", label: "Trophy Room", wing: "Achievements", href: "/achievements", accent: "#D4AF63", side: "left", pivotAngle: -8, note: "16+ verified credentials" },
  { floor: "IV", label: "The Pensieve", wing: "Experience", href: "/experience", accent: "#8BB4D9", side: "right", pivotAngle: 12, note: "Walk through memory threads" },
  { floor: "III", label: "Magical Arts", wing: "Skills", href: "/skills", accent: "#9B86D4", side: "left", pivotAngle: -9, note: "Full stack & AI disciplines" },
  { floor: "II", label: "Restricted Section", wing: "Projects", href: "/projects", accent: "#E9A6AB", side: "right", pivotAngle: 8, note: "Production spellbooks" },
  { floor: "I", label: "Student Record", wing: "About", href: "/about", accent: "#C6A15B", side: "left", pivotAngle: -7, note: "Meet Hari Sharma" },
  { floor: "0", label: "The Great Hall", wing: "Home", href: "/", accent: "#F4C978", side: "right", pivotAngle: 0, note: "Return to castle entrance" },
];

const MINI_PORTRAITS = [
  { x: 18, y: 12, color: "#641C23", glow: "#F4C978", delay: "0s" },
  { x: 300, y: 18, color: "#192B26", glow: "#8EE5B5", delay: "1.2s" },
  { x: 14, y: 106, color: "#223A59", glow: "#9EC5F8", delay: "0.7s" },
  { x: 306, y: 112, color: "#4A1F2B", glow: "#E8C176", delay: "1.9s" },
  { x: 20, y: 208, color: "#3A2C12", glow: "#F4C978", delay: "0.4s" },
  { x: 302, y: 214, color: "#241D3C", glow: "#B6A1F0", delay: "1.5s" },
];

const FLIGHT_CONFIG = [
  { id: 0, top: "14%", width: "68%", left: "16%", basePivot: -10, origin: "left center" },
  { id: 1, top: "31%", width: "66%", left: "18%", basePivot: 10, origin: "right center" },
  { id: 2, top: "49%", width: "70%", left: "15%", basePivot: -9, origin: "left center" },
  { id: 3, top: "67%", width: "67%", left: "17%", basePivot: 9, origin: "right center" },
  { id: 4, top: "84%", width: "62%", left: "19%", basePivot: -6, origin: "left center" },
];

function HogwartsStaircaseWell({
  activeIdx,
  shifting,
  reducedMotion,
  showFootprints,
}: {
  activeIdx: number;
  shifting: boolean;
  reducedMotion: boolean;
  showFootprints: boolean;
}) {
  const current = FLOORS[activeIdx] || FLOORS[0];

  return (
    <div
      className="hogwarts-gilded-frame relative w-full h-[390px] sm:h-[430px] overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Inner Carved Stone Atrium */}
      <div className="relative w-full h-full bg-gradient-to-b day-inverse from-[#0C0E1A] via-[#151D30] to-[#0A0C16] overflow-hidden">
        {/* Gothic Vaulted Arches & Stained-Glass Lancet Windows */}
        <svg
          viewBox="0 0 360 430"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 w-full h-full"
          fill="none"
        >
          {/* Deep stone masonry lines */}
          {[60, 120, 180, 240, 300, 360].map((y) => (
            <line key={y} x1="0" y1={y} x2="360" y2={y} stroke="rgba(198,161,91,0.06)" strokeWidth="1" />
          ))}

          {/* Left & Right Stained Glass Lancet Windows */}
          <g opacity="0.55">
            <path d="M52 180 V62 Q68 28 84 62 V180 Z" fill="url(#stainedGold)" stroke="rgba(198,161,91,0.35)" strokeWidth="1.2" />
            <path d="M276 180 V62 Q292 28 308 62 V180 Z" fill="url(#stainedViolet)" stroke="rgba(198,161,91,0.35)" strokeWidth="1.2" />
            {/* Center High Rose Window */}
            <circle cx="180" cy="48" r="24" fill="url(#stainedRose)" stroke="rgba(198,161,91,0.45)" strokeWidth="1.4" />
            <circle cx="180" cy="48" r="14" stroke="rgba(244,201,120,0.4)" strokeWidth="0.9" strokeDasharray="3 3" />
          </g>

          {/* Grand Gothic Rib Vaults */}
          <path d="M8 430 V135 Q180 -10 352 135 V430" stroke="rgba(198,161,91,0.28)" strokeWidth="1.8" />
          <path d="M40 430 V155 Q180 30 320 155 V430" stroke="rgba(198,161,91,0.16)" strokeWidth="1.1" strokeDasharray="5 5" />

          {/* Vertical Stone Columns */}
          <rect x="0" y="0" width="22" height="430" fill="#0B0D16" stroke="rgba(198,161,91,0.16)" strokeWidth="1" />
          <rect x="338" y="0" width="22" height="430" fill="#0B0D16" stroke="rgba(198,161,91,0.16)" strokeWidth="1" />

          <defs>
            <linearGradient id="stainedGold" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F4C978" stopOpacity="0.34" />
              <stop offset="55%" stopColor="#7661A8" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#17243A" stopOpacity="0.05" />
            </linearGradient>
            <linearGradient id="stainedViolet" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8BB4D9" stopOpacity="0.28" />
              <stop offset="55%" stopColor="#7661A8" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#17243A" stopOpacity="0.05" />
            </linearGradient>
            <radialGradient id="stainedRose" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F4C978" stopOpacity="0.48" />
              <stop offset="65%" stopColor="#4A1F2B" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#10101C" stopOpacity="0.1" />
            </radialGradient>
          </defs>
        </svg>

        {/* Floating Vault Candles */}
        {!reducedMotion &&
          [
            { left: "26%", top: "6%", delay: "0s" },
            { left: "50%", top: "10%", delay: "1.1s" },
            { left: "74%", top: "7%", delay: "2s" },
          ].map((c, idx) => (
            <div
              key={idx}
              className="absolute flex flex-col items-center animate-candle"
              style={{ left: c.left, top: c.top, animationDelay: c.delay }}
            >
              <span className="w-4 h-4 -mb-2 rounded-full bg-candlelight/30 blur-sm" />
              <span className="w-1.5 h-2.5 rounded-full bg-gradient-to-t from-[#E89B3C] via-[#FFD97D] to-white animate-flame" />
              <span className="w-1.5 h-5 rounded-b-sm bg-gradient-to-b from-[#F4EBD5] to-[#B09B76]/30" />
            </div>
          ))}

        {/* Miniature Living Portraits Lining the Stairwell Gallery */}
        {MINI_PORTRAITS.map((p, i) => (
          <div
            key={i}
            className="absolute w-9 h-12 rounded-t-xl rounded-b-[2px] border border-gold/65 shadow-[0_4px_10px_rgba(0,0,0,0.75)] overflow-hidden"
            style={{
              left: `${(p.x / 360) * 100}%`,
              top: `${(p.y / 430) * 100}%`,
              background: `linear-gradient(180deg, ${p.color} 0%, #0C0E18 100%)`,
            }}
          >
            <div
              className={`w-full h-full flex flex-col items-center justify-center ${
                reducedMotion ? "" : "animate-portrait-nod"
              }`}
              style={{ animationDelay: p.delay }}
            >
              <span className="w-3 h-3 rounded-full bg-[#E8D9B5]/85 mb-0.5" />
              <span className="w-5 h-4 rounded-t-full day-panel bg-[#1B1F30] border-t border-gold/40" />
            </div>
            <span
              className="absolute top-1 right-1 w-1 h-1 rounded-full animate-flame"
              style={{ backgroundColor: p.glow }}
            />
          </div>
        ))}

        {/* Glowing Torch Sconces on the Columns */}
        {[24, 58, 86].map((topPct, i) => (
          <React.Fragment key={i}>
            <div
              className="absolute left-3.5 flex flex-col items-center"
              style={{ top: `${topPct}%` }}
            >
              <span className="w-6 h-6 -mb-3 rounded-full bg-candlelight/25 blur-md" />
              <span className="w-1.5 h-3 rounded-full bg-gradient-to-t from-[#D96B27] via-[#F4C978] to-[#FFFDF2] animate-flame" />
              <span className="w-2.5 h-1 bg-gold/75 rounded-sm" />
            </div>
            <div
              className="absolute right-3.5 flex flex-col items-center"
              style={{ top: `${topPct}%` }}
            >
              <span className="w-6 h-6 -mb-3 rounded-full bg-candlelight/25 blur-md" />
              <span className="w-1.5 h-3 rounded-full bg-gradient-to-t from-[#D96B27] via-[#F4C978] to-[#FFFDF2] animate-flame" />
              <span className="w-2.5 h-1 bg-gold/75 rounded-sm" />
            </div>
          </React.Fragment>
        ))}

        {/* Ambient Magical Surge Glow during Stair Shift */}
        <div
          className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${
            shifting ? "opacity-100" : "opacity-35"
          }`}
          style={{
            background: `radial-gradient(circle at 50% 50%, ${current.accent}33 0%, rgba(118,97,168,0.18) 44%, transparent 72%)`,
          }}
        />

        {/* Swinging Multi-Tiered Stone Staircase Flights */}
        {FLIGHT_CONFIG.map((flight) => {
          const isHighlighted = activeIdx % FLIGHT_CONFIG.length === flight.id;
          const targetAngle = shifting
            ? -flight.basePivot * 1.15
            : isHighlighted
            ? current.pivotAngle * 0.65
            : flight.basePivot;
          const shiftY = shifting ? (flight.id % 2 === 0 ? 5 : -5) : 0;

          return (
            <div
              key={flight.id}
              className="absolute h-10 will-change-transform"
              style={{
                top: flight.top,
                left: flight.left,
                width: flight.width,
                transformOrigin: flight.origin,
                transform: reducedMotion
                  ? "none"
                  : `translate3d(0, ${shiftY}px, 0) rotate(${targetAngle}deg)`,
                transition: "transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              {/* Ornate Brass Top Handrail */}
              <div
                className="h-1 w-full rounded-full mb-0.5 transition-all duration-500"
                style={{
                  background: isHighlighted
                    ? `linear-gradient(90deg, #8F6E2E, ${current.accent}, #FFF3D1, ${current.accent}, #8F6E2E)`
                    : "linear-gradient(90deg, #5C4620, #C6A15B, #8F6E2E)",
                  boxShadow:
                    isHighlighted || shifting ? `0 0 12px ${current.accent}99` : "none",
                }}
              />

              {/* Carved Stone Stair Flight + Vertical Balusters */}
              <div
                className={`relative h-7 rounded-sm border transition-colors duration-500 shadow-[0_10px_24px_rgba(0,0,0,0.72)] overflow-hidden flex items-end ${
                  isHighlighted
                    ? "border-candlelight/85 bg-gradient-to-b from-[#2B3552] via-[#1C2438] to-[#111524]"
                    : "border-gold/45 bg-gradient-to-b from-[#21293E] via-[#161C2C] to-[#0D101B]"
                }`}
              >
                {/* Carved Baluster Pillars */}
                <div className="absolute inset-0 flex items-center justify-between px-1.5">
                  {Array.from({ length: 12 }).map((_, step) => (
                    <span
                      key={step}
                      className="w-px h-full bg-gradient-to-b from-gold/45 via-gold/18 to-transparent"
                    />
                  ))}
                </div>

                {/* Engraved Step Risers */}
                <div className="relative z-10 w-full h-2 border-t border-gold/30 flex">
                  {Array.from({ length: 11 }).map((_, step) => (
                    <span
                      key={step}
                      className="flex-1 border-r border-black/45 bg-gradient-to-b from-white/10 to-black/30"
                    />
                  ))}
                </div>

                {/* Animated Marauder's Map Footprints along highlighted flight */}
                {isHighlighted && showFootprints && !reducedMotion && (
                  <div className="pointer-events-none absolute inset-y-0 left-0 right-0 flex items-center overflow-hidden">
                    <span className="animate-footprint-walk inline-flex items-center gap-1.5 text-candlelight">
                      <Footprints className="w-3.5 h-3.5 rotate-90" />
                    </span>
                  </div>
                )}
              </div>

              {/* Brass Pivot Finial Orbs on both ends */}
              <span
                className="absolute -left-1.5 top-0 w-3 h-3 rounded-full border border-gold-pale bg-gradient-to-br from-candlelight to-gold-deep"
                style={{ boxShadow: isHighlighted || shifting ? `0 0 10px ${current.accent}` : "none" }}
              />
              <span
                className="absolute -right-1.5 top-0 w-3 h-3 rounded-full border border-gold-pale bg-gradient-to-br from-candlelight to-gold-deep"
                style={{ boxShadow: isHighlighted || shifting ? `0 0 10px ${current.accent}` : "none" }}
              />
            </div>
          );
        })}

        {/* Floating Golden Sparkle Burst during shift */}
        {shifting && !reducedMotion && (
          <div className="pointer-events-none absolute inset-0">
            {[
              { l: "28%", t: "24%" },
              { l: "54%", t: "40%" },
              { l: "68%", t: "58%" },
              { l: "38%", t: "72%" },
            ].map((s, i) => (
              <span
                key={i}
                className="absolute w-1.5 h-1.5 rounded-full bg-candlelight animate-ping"
                style={{ left: s.l, top: s.t }}
              />
            ))}
          </div>
        )}

        {/* Bottom Brass Status Plaque */}
        <div className="absolute inset-x-3 bottom-2.5 z-20 flex items-center justify-between gap-2 px-3 py-1.5 rounded-sm border border-gold/55 day-inverse bg-[#0A0C16]/90 backdrop-blur-sm">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{
                backgroundColor: shifting ? "#F4C978" : current.accent,
                boxShadow: `0 0 8px ${current.accent}`,
              }}
            />
            <span className="font-mono text-[10px] tracking-[0.16em] uppercase text-candlelight truncate">
              {shifting ? "Staircases Shifting..." : `Aligned: ${current.label}`}
            </span>
          </div>
          <span className="font-cinzel text-[10px] font-bold text-gold-light shrink-0">
            FL. {current.floor}
          </span>
        </div>
      </div>
    </div>
  );
}

/**
 * Inline Grand Staircase section bridging chapters of the portfolio.
 */
export function GrandStaircaseSection() {
  const pathname = usePathname();
  const router = useRouter();
  const { reducedMotion, recruiterMode } = useGrimoire();
  const [hoveredIdx, setHoveredIdx] = useState<number>(2);
  const [shifting, setShifting] = useState(false);
  const [footprintsOn, setFootprintsOn] = useState(true);
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const manualShiftRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (reducedMotion || recruiterMode) return;
    let shiftTimer: ReturnType<typeof setTimeout> | null = null;
    const interval = setInterval(() => {
      setShifting(true);
      if (shiftTimer) clearTimeout(shiftTimer);
      shiftTimer = setTimeout(() => setShifting(false), 1100);
    }, 6800);
    return () => {
      clearInterval(interval);
      if (shiftTimer) clearTimeout(shiftTimer);
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
      if (manualShiftRef.current) clearTimeout(manualShiftRef.current);
    };
  }, [reducedMotion, recruiterMode]);

  if (recruiterMode) return null;

  const triggerManualShift = () => {
    setShifting(true);
    setHoveredIdx((prev) => (prev + 1) % FLOORS.length);
    if (manualShiftRef.current) clearTimeout(manualShiftRef.current);
    manualShiftRef.current = setTimeout(() => setShifting(false), 950);
  };

  const handleNavigate = (idx: number, href: string) => {
    setHoveredIdx(idx);
    setShifting(true);
    if (navTimerRef.current) clearTimeout(navTimerRef.current);
    navTimerRef.current = setTimeout(() => {
      setShifting(false);
      router.push(href);
    }, reducedMotion ? 0 : 320);
  };

  return (
    <section
      aria-label="The Grand Moving Staircase"
      className="relative py-16 sm:py-24 px-4 sm:px-6 border-t border-gold/25 bg-gradient-to-b from-[#0D0F1B] via-[#131C30]/85 to-[#10101C] overflow-hidden"
    >
      <div className="mx-auto max-w-6xl">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="flex items-center justify-center gap-3 mb-2">
            <span className="h-px w-10 bg-gold/45" />
            <span className="font-mono text-[11px] tracking-[0.26em] uppercase text-gold">
              Hogwarts Grand Atrium
            </span>
            <span className="h-px w-10 bg-gold/45" />
          </div>
          <h2 className="font-magical text-3xl sm:text-5xl gold-engraved uppercase tracking-[0.06em]">
            The Grand Staircase
          </h2>
          <p className="font-cormorant italic text-lg sm:text-xl text-[var(--text-muted)] mt-2">
            &ldquo;The staircases like to change.&rdquo; Select any landing or pull the brass lever to shift the flights.
          </p>
        </div>

        {/* Ornate Gilded Hogwarts Outer Frame */}
        <div className="hogwarts-gilded-frame p-4 sm:p-8 shadow-[0_30px_90px_rgba(0,0,0,0.75)]">
          <div className="relative day-panel bg-[#0E1120]/95 border border-gold/30 p-4 sm:p-7">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left: Iconic Animated Staircase Well */}
              <div className="lg:col-span-5 space-y-3">
                <HogwartsStaircaseWell
                  activeIdx={hoveredIdx}
                  shifting={shifting}
                  reducedMotion={reducedMotion}
                  showFootprints={footprintsOn}
                />

                {/* Interactive Staircase Controls */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={triggerManualShift}
                    className="bevel-gold inline-flex items-center gap-1.5 px-3.5 py-2 rounded-frame font-cinzel text-[10px] font-bold tracking-[0.14em] uppercase cursor-pointer"
                  >
                    <RotateCw className={`w-3.5 h-3.5 ${shifting ? "animate-spin" : ""}`} />
                    <span>Shift Stairs</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setFootprintsOn((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-frame border font-mono text-[10px] tracking-wider uppercase cursor-pointer transition-colors ${
                      footprintsOn
                        ? "border-gold/60 bg-gold/15 text-candlelight"
                        : "border-gold/25 day-panel bg-[#131B2C] text-[var(--text-muted)]"
                    }`}
                  >
                    <Footprints className="w-3.5 h-3.5" />
                    <span>{footprintsOn ? "Footprints On" : "Footprints Off"}</span>
                  </button>

                  <span className="inline-flex items-center gap-1 font-mono text-[10px] text-gold/75">
                    <Flame className="w-3 h-3 text-candlelight" />
                    <span>Live</span>
                  </span>
                </div>
              </div>

              {/* Right: Interactive Gilded Landing Cards */}
              <nav
                aria-label="Grand Staircase Floors"
                className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5"
              >
                {FLOORS.map((f, idx) => {
                  const isActive =
                    f.href === "/" ? pathname === "/" : pathname?.startsWith(f.href);
                  const isSelected = hoveredIdx === idx;
                  return (
                    <button
                      key={f.href}
                      type="button"
                      onMouseEnter={() => setHoveredIdx(idx)}
                      onFocus={() => setHoveredIdx(idx)}
                      onClick={() => handleNavigate(idx, f.href)}
                      className={`group relative flex items-center justify-between gap-3 px-4 py-3.5 rounded-frame border text-left transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-candlelight ${
                        isActive
                          ? "border-candlelight bg-gradient-to-r day-inverse from-house-burgundy/85 via-[#3B1722] to-[#1A1320] shadow-[0_0_24px_rgba(244,201,120,0.22)]"
                          : isSelected
                          ? "border-gold bg-gradient-to-r day-inverse from-[#1B2842] to-[#12192B] -translate-y-0.5 shadow-[0_8px_20px_rgba(0,0,0,0.45)]"
                          : "border-gold/30 day-panel bg-[#121828]/85 hover:border-gold/75"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 shrink-0 rounded-frame border border-gold/55 day-inverse bg-[#0A0C16] flex items-center justify-center font-cinzel font-bold shadow-inner ${
                            f.floor.length > 3 ? "text-[8px] tracking-tight" : "text-xs"
                          }`}
                          style={{ color: f.accent }}
                        >
                          {f.floor}
                        </span>
                        <div className="min-w-0">
                          <p className="font-cinzel text-xs font-bold tracking-[0.12em] uppercase text-gold-pale truncate">
                            {f.label}
                          </p>
                          <p className="font-mono text-[10px] tracking-wider uppercase text-gold/80">
                            {f.wing}
                          </p>
                          <p className="font-cormorant italic text-xs text-[var(--text-muted)] truncate">
                            {f.note}
                          </p>
                        </div>
                      </div>
                      <Sparkles
                        className={`w-3.5 h-3.5 shrink-0 transition-opacity ${
                          isActive || isSelected
                            ? "opacity-100 text-candlelight"
                            : "opacity-25 text-gold group-hover:opacity-100"
                        }`}
                      />
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Accessible slide-over Grand Staircase Modal triggered from the navbar anywhere in the app.
 */
export function GrandStaircaseDrawer() {
  const pathname = usePathname();
  const router = useRouter();
  const { staircaseOpen, setStaircaseOpen, reducedMotion } = useGrimoire();
  const [activeIdx, setActiveIdx] = useState(0);
  const [shifting, setShifting] = useState(false);
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
    };
  }, []);

  const handleGo = (idx: number, href: string) => {
    setActiveIdx(idx);
    setShifting(true);
    if (navTimerRef.current) clearTimeout(navTimerRef.current);
    navTimerRef.current = setTimeout(() => {
      setShifting(false);
      setStaircaseOpen(false);
      router.push(href);
    }, reducedMotion ? 0 : 280);
  };

  return (
    <AnimatePresence>
      {staircaseOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#080911]/88 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setStaircaseOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Grand Staircase Quick Navigator"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.28 }}
            onClick={(e) => e.stopPropagation()}
            className="hogwarts-gilded-frame relative w-full max-w-4xl p-4 sm:p-6 shadow-[0_30px_90px_rgba(0,0,0,0.85)] max-h-[92vh] overflow-y-auto"
          >
            <div className="day-panel bg-[#0E1120] border border-gold/30 p-5 sm:p-7">
              <div className="flex items-center justify-between border-b border-gold/25 pb-4 mb-6">
                <div className="flex items-center gap-3">
                  <span className="w-9 h-9 rounded-frame border border-gold/55 bg-gold/10 flex items-center justify-center text-candlelight">
                    <Compass className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-gold">
                      Moving Staircases
                    </p>
                    <h2 className="font-cinzel-dec text-lg font-bold text-gold-pale uppercase">
                      Navigate the Castle
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStaircaseOpen(false)}
                  aria-label="Close staircase navigator"
                  className="p-2 rounded-frame border border-gold/35 text-gold-light hover:bg-gold/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-5">
                  <HogwartsStaircaseWell
                    activeIdx={activeIdx}
                    shifting={shifting}
                    reducedMotion={reducedMotion}
                    showFootprints
                  />
                </div>
                <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {FLOORS.map((f, idx) => {
                    const isActive =
                      f.href === "/" ? pathname === "/" : pathname?.startsWith(f.href);
                    return (
                      <button
                        key={f.href}
                        type="button"
                        onMouseEnter={() => setActiveIdx(idx)}
                        onClick={() => handleGo(idx, f.href)}
                        className={`flex items-center gap-3 px-3.5 py-3 rounded-frame border text-left transition-all cursor-pointer ${
                          isActive
                            ? "border-candlelight day-inverse bg-house-burgundy/75 text-gold-pale"
                            : "border-gold/25 day-panel bg-[#151D30]/65 text-[var(--text-primary)] hover:border-gold"
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-frame border border-gold/45 day-inverse bg-[#0A0C16] flex items-center justify-center font-cinzel font-bold shrink-0 ${
                            f.floor.length > 3 ? "text-[7px] tracking-tight" : "text-[10px]"
                          }`}
                          style={{ color: f.accent }}
                        >
                          {f.floor}
                        </span>
                        <div className="min-w-0">
                          <p className="font-cinzel text-[11px] font-bold uppercase tracking-wider truncate">
                            {f.label}
                          </p>
                          <p className="font-mono text-[10px] text-[var(--text-muted)]">
                            {f.wing}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
