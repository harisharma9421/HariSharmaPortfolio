"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Calendar,
  GraduationCap,
  MapPin,
  RotateCcw,
  Ticket,
} from "lucide-react";
import type { Experience } from "@/types/portfolio";

interface BoardingTicketProps {
  exp: Experience;
  platformRoman: string;
  index: number;
  total: number;
  isLast: boolean;
  isFirst?: boolean;
  onPrev: () => void;
  onNextOrRestart: () => void;
  reducedMotion?: boolean;
}

function splitOrg(org: string): { institution: string; location: string } {
  const parts = org.split("•").map((s) => s.trim());
  return {
    institution: parts[0] || org,
    location: parts[1] || "Maharashtra, India",
  };
}

function getSerialCode(exp: Experience, index: number): string {
  const yearMatch = exp.period.match(/\d{4}/);
  const year = yearMatch ? yearMatch[0] : "2025";
  const prefix = exp.type === "EDUCATION" ? "EDU" : "TRN";
  return `GRIM-${prefix}-${year}-0${index + 1}`;
}

export function BoardingTicket({
  exp,
  platformRoman,
  index,
  total,
  isLast,
  isFirst = false,
  onPrev,
  onNextOrRestart,
  reducedMotion = false,
}: BoardingTicketProps) {
  const isEducation = exp.type === "EDUCATION";
  const { institution, location } = splitOrg(exp.organization);
  const serial = getSerialCode(exp, index);

  return (
    <AnimatePresence mode="wait">
      <motion.article
        key={exp.id}
        initial={reducedMotion ? false : { opacity: 0, y: 18, rotateX: 8 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        exit={reducedMotion ? undefined : { opacity: 0, y: -12 }}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        aria-live="polite"
        className="parchment-surface relative rounded-[6px] border-2 border-[#7A5828] text-[#1E150C] shadow-[0_22px_55px_rgba(0,0,0,0.52),inset_0_0_52px_rgba(116,74,30,0.2)] overflow-hidden"
        style={{
          background:
            "radial-gradient(circle at 22% 18%, #FBF4E1 0%, #EFE1BE 48%, #DCC493 88%, #CAAF74 100%)",
        }}
      >
        {/* Subtle vintage paper grain overlay */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.07]"
        >
          <filter id="ticketGrain">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#ticketGrain)" />
        </svg>

        {/* Double Victorian hairline border */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2 border border-[#6E491C]/45 rounded-[3px]"
        />

        {/* Scalloped side ticket notches */}
        <span
          aria-hidden="true"
          className="hidden md:block absolute -left-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[var(--bg-canvas)] border border-[#7A5828]/70 z-20"
        />
        <span
          aria-hidden="true"
          className="hidden md:block absolute -right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-[var(--bg-canvas)] border border-[#7A5828]/70 z-20"
        />

        <div className="relative z-10 grid grid-cols-1 md:grid-cols-12">
          {/* LEFT PERFORATED STUB */}
          <div className="md:col-span-3 p-5 sm:p-6 flex md:flex-col items-center justify-between md:justify-center gap-3 border-b-2 md:border-b-0 md:border-r-2 border-dashed border-[#6B461B]/45 bg-[#531B2A]/[0.06] text-center">
            <div className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#641C23]">
              <Ticket className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Express Ticket</span>
            </div>

            <div>
              <p className="font-mono text-[9.5px] uppercase tracking-[0.22em] text-[#5C3D1A]/80">
                Platform
              </p>
              <p className="font-magical text-5xl sm:text-6xl leading-none text-[#4D161E] drop-shadow-[0_1px_0_rgba(255,244,214,0.8)]">
                {platformRoman}
              </p>
              <p className="font-mono text-[10px] text-[#5C3D1A]/85 mt-1">
                Stop 0{index + 1} / 0{total}
              </p>
            </div>

            <div className="space-y-2 flex flex-col items-center">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] border text-[10px] font-mono font-bold uppercase tracking-wider ${
                  isEducation
                    ? "border-[#7A5210]/55 bg-[#EFE0B8] text-[#4A2E07]"
                    : "border-[#2D506E]/55 bg-[#D7E4EE] text-[#1A3950]"
                }`}
              >
                {isEducation ? (
                  <GraduationCap className="w-3 h-3" aria-hidden="true" />
                ) : (
                  <Briefcase className="w-3 h-3" aria-hidden="true" />
                )}
                <span>{isEducation ? "Education" : "Internship"}</span>
              </span>
              <span className="font-mono text-[9px] tracking-[0.14em] text-[#5C3D1A]/75">
                NO. {serial}
              </span>
            </div>
          </div>

          {/* RIGHT MAIN BOARDING DISPATCH */}
          <div className="md:col-span-9 p-5 sm:p-7 flex flex-col justify-between gap-4 relative">
            {/* Animated Vintage Circular Railway Stamp */}
            <motion.div
              initial={reducedMotion ? false : { scale: 1.65, opacity: 0, rotate: -26 }}
              animate={{ scale: 1, opacity: 0.72, rotate: -14 }}
              transition={{ delay: 0.16, duration: 0.28, ease: "easeOut" }}
              aria-hidden="true"
              className="hidden sm:flex pointer-events-none select-none absolute top-4 right-5 w-20 h-20 rounded-full border-2 border-dashed border-[#6B1E2A]/65 items-center justify-center text-center p-1"
            >
              <div className="w-full h-full rounded-full border border-[#6B1E2A]/55 flex flex-col items-center justify-center">
                <span className="font-mono text-[7px] font-bold uppercase tracking-[0.18em] text-[#6B1E2A]">
                  Verified
                </span>
                <span className="font-cinzel text-[9px] font-bold uppercase text-[#4D161E] leading-tight my-0.5">
                  Platform {platformRoman}
                </span>
                <span className="font-mono text-[6.5px] uppercase text-[#6B1E2A]">
                  {exp.period.match(/\d{4}/)?.[0] || "2025"}
                </span>
              </div>
            </motion.div>

            <div className="pr-0 sm:pr-24">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-[#641C23]">
                  {isEducation ? "Academic Chronicle" : "Internships & Training"}
                </span>
                <span className="text-[#6B461B]/45" aria-hidden="true">
                  ◆
                </span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#3C2510]">
                  <Calendar className="w-3 h-3 text-[#641C23]" aria-hidden="true" />
                  {exp.period}
                </span>
              </div>

              <h3 className="font-cinzel-dec text-xl sm:text-2xl font-bold text-[#2A160A] leading-snug">
                {exp.title}
              </h3>

              <p className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-sm sm:text-base font-cormorant italic font-semibold text-[#4B3117]">
                <span>{institution}</span>
                <span className="text-[#6B461B]/50" aria-hidden="true">
                  •
                </span>
                <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-mono not-italic font-normal text-[#54371A]">
                  <MapPin className="w-3 h-3 text-[#641C23]" aria-hidden="true" />
                  {location}
                </span>
              </p>

              <p className="mt-3 font-inter text-sm sm:text-[15px] text-[#22180F] leading-relaxed">
                {exp.description}
              </p>

              {exp.highlights && exp.highlights.length > 0 && (
                <ul className="mt-2.5 space-y-1 text-xs text-[#3A2815]">
                  {exp.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-[#641C23] mt-0.5" aria-hidden="true">
                        ◆
                      </span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Bottom Skills + Ticket Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 border-t border-[#6B461B]/25">
              <div className="flex flex-wrap gap-1.5">
                {exp.techRunes.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-0.5 rounded-[3px] border border-[#6B461B]/35 bg-[#FDF7E8]/90 font-mono text-[10.5px] font-semibold text-[#3C240E]"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={onPrev}
                  disabled={isFirst}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[4px] border border-[#5A3916]/50 bg-[#FBF2DC] text-[#3B240E] hover:bg-[#EFE0BC] disabled:opacity-45 disabled:cursor-not-allowed font-cinzel text-[10.5px] font-bold uppercase tracking-wider cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Previous Station</span>
                  <span className="sm:hidden">Prev</span>
                </button>

                <button
                  type="button"
                  onClick={onNextOrRestart}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[4px] bg-gradient-to-b from-[#6B1E2A] to-[#46111A] border border-[#C9A45C] text-[#FFE8B6] hover:brightness-110 font-cinzel text-[10.5px] font-bold uppercase tracking-wider cursor-pointer transition-all shadow-md"
                >
                  {isLast ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Restart Journey</span>
                    </>
                  ) : (
                    <>
                      <span>Next Station</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </motion.article>
    </AnimatePresence>
  );
}
