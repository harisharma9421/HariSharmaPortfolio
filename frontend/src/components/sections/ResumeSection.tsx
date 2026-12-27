"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Briefcase, Download, ExternalLink, Maximize2, X } from "lucide-react";
import { useGrimoire } from "@/context/GrimoireContext";
import type { PortfolioProfile, ResumeDocument } from "@/types/portfolio";
import { ChapterHeading } from "@/components/ui/OrnamentalFrame";

const RESUME_PDF_URL = "/Hari_Sharma_Resume.pdf";
const RESUME_PREVIEW_PAGES = [
  "/images/resume-page-1.webp",
  "/images/resume-page-2.webp",
];

export function ResumeSection({
  resume,
  profile,
}: {
  resume: ResumeDocument | null;
  profile: PortfolioProfile;
}) {
  const { reducedMotion, recruiterMode } = useGrimoire();
  const [fullscreen, setFullscreen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!fullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [fullscreen]);

  const formattedDate = resume?.uploadedAt
    ? new Date(resume.uploadedAt).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      })
    : "December 2026";

  return (
    <section id="resume" className="relative py-20 sm:py-28 px-4 sm:px-6 border-t border-gold/20">
      <div className="mx-auto max-w-5xl">
        <ChapterHeading
          eyebrow="Chapter VI • Curriculum Vitae"
          title="The Enchanted Scroll"
          subtitle="A Conventional, Recruiter-Friendly PDF Document — Sealed Within an Ancient Scroll"
        />

        {/* Metadata Pill */}
        <div className="flex justify-center mb-6">
          <div className="px-4 py-1.5 rounded-frame border border-gold/35 bg-surface-low/80 font-mono text-[11px] tracking-[0.18em] uppercase text-gold-light">
            Last Updated: {formattedDate} • Version {resume?.versionLabel || "v1.0"} • PDF (ATS-Compliant)
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 mb-10">
          <a
            href={RESUME_PDF_URL}
            download={resume?.originalFilename || "Hari_Sharma_Resume.pdf"}
            className="bevel-gold inline-flex items-center gap-2 px-6 py-3 rounded-frame font-cinzel text-xs font-bold tracking-[0.16em] uppercase"
          >
            <Download className="w-4 h-4" />
            <span>Download Resume (PDF)</span>
          </a>

          <button
            type="button"
            onClick={() => setFullscreen(true)}
            className="bevel-slate inline-flex items-center gap-2 px-6 py-3 rounded-frame font-cinzel text-xs font-semibold tracking-[0.16em] uppercase cursor-pointer"
          >
            <Maximize2 className="w-4 h-4" />
            <span>View Fullscreen Resume</span>
          </button>

          <Link
            href="/recruiter"
            className="inline-flex items-center gap-1.5 px-4 py-3 font-cinzel text-xs tracking-[0.14em] uppercase text-gold hover:text-gold-pale underline underline-offset-4"
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Switch to Recruiter Mode</span>
          </Link>
        </div>

        {/* Unrolling Ancient Scroll Container — fluid full width on every viewport */}
        <motion.div
          initial={reducedMotion || recruiterMode ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="relative mx-auto w-full max-w-5xl"
        >
          {/* Top Scroll Rod */}
          <div className="h-4 sm:h-5 rounded-frame bg-gradient-to-b from-[#3A2D1E] via-[#1E1710] to-[#0E0B07] border border-gold/60 flex items-center justify-between px-2 shadow-lg">
            <span className="w-3.5 h-5 sm:w-4 sm:h-6 -ml-2.5 sm:-ml-3 rounded-frame bg-gradient-to-b from-gold-pale to-gold-deep border border-gold" />
            <span className="h-px flex-1 mx-4 bg-gold/35" />
            <span className="w-3.5 h-5 sm:w-4 sm:h-6 -mr-2.5 sm:-mr-3 rounded-frame bg-gradient-to-b from-gold-pale to-gold-deep border border-gold" />
          </div>

          {/* Scroll Parchment & Responsive Live PDF Preview */}
          <div className="mx-1.5 sm:mx-4 border-x-2 border-gold/45 bg-[#F8F6F0] text-[#1C1B18] shadow-2xl">
            <div className="p-2.5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-stone-300">
                <div className="min-w-0">
                  <h3 className="font-inter text-base sm:text-xl font-bold text-stone-900 truncate">
                    {profile.fullName}
                  </h3>
                  <p className="font-inter text-xs text-stone-600 truncate">{profile.title}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline font-mono text-[11px] text-stone-600">
                    {resume?.originalFilename || "Hari_Sharma_Resume.pdf"}
                  </span>
                  <a
                    href={RESUME_PDF_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sm:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-frame border border-stone-400 bg-white text-stone-900 font-mono text-[10px] font-semibold uppercase"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Open PDF</span>
                  </a>
                </div>
              </div>

              {/* Crisp Responsive Full-Width Resume Preview (zero PDFium black box or resize lag) */}
              <div className="w-full space-y-4">
                {RESUME_PREVIEW_PAGES.map((src, idx) => (
                  <div
                    key={src}
                    className="w-full border border-stone-300 bg-white shadow-sm overflow-hidden"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`${profile.fullName} Resume — Page ${idx + 1}`}
                      width={1591}
                      height={2059}
                      loading={idx === 0 ? "eager" : "lazy"}
                      decoding="async"
                      className="w-full h-auto block"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Scroll Rod */}
          <div className="h-4 sm:h-5 rounded-frame bg-gradient-to-b from-[#3A2D1E] via-[#1E1710] to-[#0E0B07] border border-gold/60 flex items-center justify-between px-2 shadow-lg">
            <span className="w-3.5 h-5 sm:w-4 sm:h-6 -ml-2.5 sm:-ml-3 rounded-frame bg-gradient-to-b from-gold-pale to-gold-deep border border-gold" />
            <span className="h-px flex-1 mx-4 bg-gold/35" />
            <span className="w-3.5 h-5 sm:w-4 sm:h-6 -mr-2.5 sm:-mr-3 rounded-frame bg-gradient-to-b from-gold-pale to-gold-deep border border-gold" />
          </div>
        </motion.div>
      </div>

      {/* Fullscreen Resume Modal — rendered via Portal directly into document.body so it sits cleanly above navbar & fills entire screen */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {fullscreen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="fixed inset-0 z-[9999] w-screen h-screen day-inset bg-[#090C14] flex flex-col"
                role="dialog"
                aria-modal="true"
                aria-label="Fullscreen Resume Preview"
              >
                {/* Top Fullscreen Bar */}
                <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-gold/35 day-panel bg-[#0D111C]">
                  <span className="font-cinzel text-xs sm:text-sm font-bold tracking-[0.14em] uppercase text-gold-pale truncate">
                    {resume?.originalFilename || "Hari_Sharma_Resume.pdf"}
                  </span>
                  <div className="flex items-center gap-2">
                    <a
                      href={RESUME_PDF_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-frame border border-gold/45 text-gold-light hover:bg-gold/10 font-cinzel text-[11px] uppercase tracking-wider"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Open Tab</span>
                    </a>
                    <a
                      href={RESUME_PDF_URL}
                      download={resume?.originalFilename || "Hari_Sharma_Resume.pdf"}
                      className="bevel-gold inline-flex items-center gap-1.5 px-4 py-2 rounded-frame font-cinzel text-[11px] font-bold uppercase tracking-wider"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setFullscreen(false)}
                      aria-label="Close fullscreen resume"
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-frame border border-gold/45 bg-surface-low text-gold-pale hover:bg-gold/15 font-cinzel text-[11px] uppercase tracking-wider cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                      <span className="hidden sm:inline">Close</span>
                    </button>
                  </div>
                </div>

                {/* Full-Screen Responsive Resume Scroll (fills full width seamlessly on every screen!) */}
                <div className="flex-1 w-full min-h-0 overflow-y-auto bg-[#171B26] day-inset p-3 sm:p-6">
                  <div className="mx-auto w-full max-w-4xl space-y-4">
                    {RESUME_PREVIEW_PAGES.map((src, idx) => (
                      <div
                        key={src}
                        className="w-full bg-white shadow-2xl border border-stone-300 overflow-hidden"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={src}
                          alt={`${profile.fullName} Fullscreen Resume — Page ${idx + 1}`}
                          width={1591}
                          height={2059}
                          decoding="async"
                          className="w-full h-auto block"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
