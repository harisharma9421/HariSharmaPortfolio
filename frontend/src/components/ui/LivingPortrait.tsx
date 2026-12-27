"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { useGrimoire } from "@/context/GrimoireContext";

export type PortraitCharacter = "archivist" | "scholar" | "chronomancer";

interface PortraitMeta {
  name: string;
  role: string;
  quotes: string[];
  portrait: string;
  backdrop: string;
  houseTag: string;
  ctaLabel: string;
  ctaHref: string;
}

const CHARACTERS: Record<PortraitCharacter, PortraitMeta> = {
  archivist: {
    name: "Master Aldous Vane",
    role: "Keeper of the Restricted Section",
    quotes: [
      "Every spellbook holds an architecture worth studying — open any tome for its full schematics.",
      "Clean APIs outlive flashy incantations. Inspect the double-entry logic inside.",
    ],
    portrait: "/images/restricted-wing.webp",
    backdrop: "from-[#3D1622] via-[#1E0F19] to-[#0D0E18]",
    houseTag: "Restricted Wing",
    ctaLabel: "Open Library",
    ctaHref: "/projects",
  },
  scholar: {
    name: "Magistra Lyra Quill",
    role: "Chair of Arcane Disciplines",
    quotes: [
      "True mastery pairs sturdy Java & Spring Boot foundations with resilient frontend craft.",
      "Notice the astrolabe — skills are grouped by craft, never reduced to arbitrary percentages.",
    ],
    portrait: "/images/astrolabe-hall.webp",
    backdrop: "from-[#1F2A4D] via-[#161830] to-[#0D0E18]",
    houseTag: "Astrolabe Hall",
    ctaLabel: "Inspect Arts",
    ctaHref: "/skills",
  },
  chronomancer: {
    name: "Professor Orin Vance",
    role: "Curator of the Pensieve",
    quotes: [
      "Memories drift like silver threads — follow the timeline from Diploma foundations to Spring Boot systems.",
      "Every bug conquered becomes wisdom sealed inside the Pensieve.",
    ],
    portrait: "/images/memory-vault.webp",
    backdrop: "from-[#162C42] via-[#101B2B] to-[#0D0E18]",
    houseTag: "Memory Vault",
    ctaLabel: "Full Chronicle",
    ctaHref: "/experience#memory-vault",
  },
};

function OrnateBaroqueCorners() {
  return (
    <svg
      viewBox="0 0 120 144"
      className="pointer-events-none absolute inset-0 w-full h-full z-20"
      fill="none"
      aria-hidden="true"
    >
      {/* Inner recessed antique brass hairline */}
      <rect x="6" y="6" width="108" height="132" rx="4" stroke="rgba(244,201,120,0.45)" strokeWidth="1" />
      {/* Sculpted corner scrollwork clasps */}
      <path d="M2 22 C2 8 8 2 22 2 M6 14 Q14 14 14 6" stroke="#F4C978" strokeWidth="2" strokeLinecap="round" />
      <path d="M98 2 C112 2 118 8 118 22 M106 6 Q106 14 114 14" stroke="#F4C978" strokeWidth="2" strokeLinecap="round" />
      <path d="M2 122 C2 136 8 142 22 142 M6 130 Q14 130 14 138" stroke="#F4C978" strokeWidth="2" strokeLinecap="round" />
      <path d="M98 142 C112 142 118 136 118 122 M106 138 Q106 130 114 130" stroke="#F4C978" strokeWidth="2" strokeLinecap="round" />
      {/* Top center crown crest */}
      <path d="M48 4 L60 0 L72 4 L60 9 Z" fill="#C6A15B" stroke="#FFDEA4" strokeWidth="0.7" />
    </svg>
  );
}

export function LivingPortrait({
  character,
  className = "",
}: {
  character: PortraitCharacter;
  className?: string;
}) {
  const { recruiterMode } = useGrimoire();
  const [quoteIdx, setQuoteIdx] = useState(0);
  const meta = CHARACTERS[character];
  if (recruiterMode) return null;

  return (
    <div className={`relative inline-flex flex-col sm:flex-row items-center gap-4 group ${className}`}>
      {/* Authentic Hogwarts Baroque Gilded Frame */}
      <button
        type="button"
        onClick={() => setQuoteIdx((prev) => (prev + 1) % meta.quotes.length)}
        title="Click portrait to hear another whisper"
        aria-label={`${meta.houseTag} — ${meta.name}, ${meta.role}. Click for next whisper.`}
        className={`hogwarts-gilded-frame relative w-28 h-36 sm:w-32 sm:h-40 shrink-0 p-2 shadow-[0_14px_34px_rgba(0,0,0,0.72),0_0_24px_rgba(198,161,91,0.18)] hover:shadow-[0_16px_40px_rgba(0,0,0,0.82),0_0_30px_rgba(244,201,120,0.34)] transition-all duration-300 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-candlelight`}
      >
        <OrnateBaroqueCorners />
        <div
          className={`relative w-full h-full border border-gold/40 overflow-hidden bg-gradient-to-b ${meta.backdrop}`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={meta.portrait} alt="" width={480} height={600} loading="lazy" decoding="async" className="h-full w-full object-cover" />
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 35%, transparent 45%, rgba(0,0,0,0.55) 100%)",
            }}
          />
        </div>
        {/* Engraved Brass Plaque */}
        <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-0.5 rounded-sm border border-gold bg-gradient-to-b day-inverse from-[#2E2212] to-[#110C06] font-mono text-[8px] tracking-[0.16em] uppercase text-candlelight shadow-md z-30">
          {meta.houseTag}
        </span>
      </button>

      {/* Parchment Contextual Speech Scroll */}
      <div className="parchment-tooltip relative max-w-sm rounded-frame border-2 border-gold/75 px-4 py-3.5 text-parchment-ink shadow-xl text-left">
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <p className="font-cinzel text-[11px] font-bold tracking-[0.14em] uppercase text-house-burgundy">
            {meta.name}
          </p>
          <Sparkles className="w-3.5 h-3.5 text-gold-deep shrink-0" />
        </div>
        <p className="font-mono text-[9px] uppercase tracking-wider text-parchment-ink/60 mb-1.5">
          {meta.role}
        </p>
        <p className="font-cormorant italic text-sm sm:text-base leading-snug text-parchment-ink/90 mb-2">
          &ldquo;{meta.quotes[quoteIdx]}&rdquo;
        </p>
        <div className="flex items-center justify-between gap-3 pt-1.5 border-t border-parchment-ink/15 text-[10px]">
          <button
            type="button"
            onClick={() => setQuoteIdx((prev) => (prev + 1) % meta.quotes.length)}
            className="font-mono uppercase tracking-wider text-parchment-ink/65 hover:text-house-burgundy cursor-pointer"
          >
            Next whisper ({quoteIdx + 1}/{meta.quotes.length})
          </button>
          <Link
            href={meta.ctaHref}
            className="inline-flex items-center gap-1 font-cinzel font-bold uppercase tracking-wider text-house-burgundy hover:underline"
          >
            <span>{meta.ctaLabel}</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
