"use client";

import React from "react";
import { Eye, ShieldCheck } from "lucide-react";
import type { Certificate, FrameVariant } from "@/types/portfolio";

const FRAME_STYLES: Record<FrameVariant, { outer: string; inner: string; corner: string }> = {
  gold: {
    outer:
      "bg-[linear-gradient(135deg,#7A5A22_0%,#C9A45C_20%,#F6D28B_36%,#8F6E2E_56%,#E8C176_78%,#5C4115_100%)] border-[#F6D28B]",
    inner: "border-[#F6D28B]/50",
    corner: "#F6D28B",
  },
  wood: {
    outer:
      "bg-[linear-gradient(135deg,#2B1A10_0%,#4A2F1D_25%,#634129_45%,#352115_75%,#1D110A_100%)] border-[#8F6E2E]",
    inner: "border-[#C9A45C]/40",
    corner: "#C9A45C",
  },
  bronze: {
    outer:
      "bg-[linear-gradient(135deg,#47301C_0%,#8C6239_25%,#C69C6D_45%,#5D3F24_75%,#322011_100%)] border-[#C69C6D]",
    inner: "border-[#C69C6D]/45",
    corner: "#E0B98C",
  },
  silver: {
    outer:
      "bg-[linear-gradient(135deg,#3A4352_0%,#8A99B0_24%,#D4DFEE_42%,#556175_72%,#2A313D_100%)] border-[#B8C7DF]",
    inner: "border-[#B8C7DF]/50",
    corner: "#E6EEF9",
  },
  emerald: {
    outer:
      "bg-[linear-gradient(135deg,#0B241E_0%,#123C32_28%,#1E6352_48%,#0E2E26_76%,#071814_100%)] border-[#C9A45C]",
    inner: "border-[#4CA98C]/40",
    corner: "#E8C176",
  },
  burgundy: {
    outer:
      "bg-[linear-gradient(135deg,#2D0E17_0%,#531B2A_28%,#7A283E_48%,#3B121D_76%,#1E080F_100%)] border-[#C9A45C]",
    inner: "border-[#E8C176]/40",
    corner: "#F6D28B",
  },
};

export function CertificateFrame({
  certificate,
  onSelect,
  compact = false,
}: {
  certificate: Certificate;
  onSelect: (cert: Certificate) => void;
  compact?: boolean;
}) {
  const style = FRAME_STYLES[certificate.frameVariant] || FRAME_STYLES.gold;
  const isVerified = Boolean(certificate.verificationUrl);

  return (
    <article
      className="group flex flex-col"
    >
      <a
        href={certificate.originalFile}
        onClick={(event) => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          onSelect(certificate);
        }}
        aria-label={`${certificate.title} — click to preview certificate`}
        className={`relative block w-full text-left p-2.5 sm:p-3 rounded-[4px] border-2 ${style.outer} shadow-[0_14px_34px_rgba(0,0,0,0.65)] transition-all duration-300 ease-out group-hover:-translate-y-1.5 group-hover:shadow-[0_22px_48px_rgba(0,0,0,0.8),0_0_26px_rgba(246,210,139,0.22)] focus:outline-none focus-visible:ring-2 focus-visible:ring-candlelight cursor-pointer`}
      >
        {/* Decorative Antique Corner Dots */}
        {(
          [
            "top-1 left-1",
            "top-1 right-1",
            "bottom-1 left-1",
            "bottom-1 right-1",
          ] as const
        ).map((pos) => (
          <span
            key={pos}
            className={`absolute ${pos} w-1.5 h-1.5 rounded-full pointer-events-none z-20`}
            style={{ backgroundColor: style.corner }}
            aria-hidden="true"
          />
        ))}

        {/* Inner Matte & Exact Aspect-Ratio Certificate Image */}
        <div
          className={`relative border ${style.inner} day-panel bg-[#0B0E16] p-1.5 sm:p-2 overflow-hidden`}
        >
          <div
            className={`relative w-full flex items-center justify-center bg-white/95 rounded-[2px] overflow-hidden ${
              compact ? "h-40" : "h-52 sm:h-56"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={encodeURI(certificate.thumbnail)}
              alt={certificate.title}
              width={certificate.width || 960}
              height={certificate.height || 680}
              loading="lazy"
              style={{
                aspectRatio: `${certificate.width || 960} / ${certificate.height || 680}`,
              }}
              className="max-w-full max-h-full object-contain"
            />
          </div>

          {/* Subtle Glass Reflection Sweep on Hover (restricted to surface overlay, never modifies document) */}
          <div
            className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[linear-gradient(120deg,transparent_25%,rgba(246,210,139,0.18)_48%,transparent_70%)]"
            aria-hidden="true"
          />

          {/* Hover Reveal Prompt */}
          <div className="pointer-events-none absolute inset-x-2 bottom-2 flex items-center justify-center opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-frame day-inset bg-[#080B12]/90 border border-gold/70 font-cinzel text-[10px] font-bold uppercase tracking-[0.14em] text-candlelight shadow-lg">
              <Eye className="w-3 h-3" />
              <span>Reveal Certificate</span>
            </span>
          </div>
        </div>

        {/* Engraved Brass Nameplate */}
        <div className="mt-2.5 px-2.5 py-2 rounded-[2px] border border-gold/55 bg-gradient-to-b day-inverse from-[#1F170E] to-[#0E0B07] text-center transition-colors group-hover:border-candlelight">
          <div className="flex items-center justify-center gap-1.5 mb-0.5">
            {isVerified && (
              <ShieldCheck
                className="w-3 h-3 text-emerald-400 shrink-0"
                aria-label="External verification link available"
              />
            )}
            <h3 className="font-cinzel text-[11px] sm:text-xs font-bold text-gold-pale leading-snug line-clamp-2 group-hover:text-candlelight">
              {certificate.title}
            </h3>
          </div>
          <p className="font-mono text-[9px] text-[var(--text-muted)] truncate">
            {certificate.issuer || "Issuer pending review"}
            {certificate.issueDate ? ` • ${certificate.issueDate}` : ""}
          </p>
        </div>
      </a>

      {/* Associated Technical Skills below frame */}
      {!compact && certificate.skills.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2 px-1">
          {certificate.skills.slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="px-2 py-0.5 rounded-sm border border-gold/25 day-panel bg-[#0D1324] font-mono text-[9px] text-gold-light/90"
            >
              {skill}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}
