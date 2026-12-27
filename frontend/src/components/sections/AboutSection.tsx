"use client";

import React from "react";
import { motion } from "framer-motion";
import { BookOpen, Compass, Cpu, Feather, GraduationCap, Sparkles } from "lucide-react";
import { useGrimoire } from "@/context/GrimoireContext";
import { resolveBackendAssetUrl } from "@/lib/api";
import type { PortfolioProfile } from "@/types/portfolio";
import { ChapterHeading, CornerFlourishes, WaxSealBadge } from "@/components/ui/OrnamentalFrame";
import { FloatingCandles } from "@/components/effects/FloatingCandles";

export function AboutSection({ profile }: { profile: PortfolioProfile }) {
  const { reducedMotion, recruiterMode } = useGrimoire();

  return (
    <section
      id="about"
      className="relative py-20 sm:py-28 px-4 sm:px-6 border-t border-gold/20 bg-[var(--bg-chamber)]/45 overflow-hidden"
    >
      <FloatingCandles density="subtle" />

      {/* Faint Marauder's Map Grid Watermark */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #C9A45C 1px, transparent 1px), linear-gradient(to bottom, #C9A45C 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        <ChapterHeading
          eyebrow="Chapter I • Hogwarts Student Record"
          title="The Wizard Behind the Code"
          subtitle="Disciplined Systems Engineering Meets Thoughtful Craft"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Gothic Arch Portrait & Wizard Registry */}
          <div className="lg:col-span-5 space-y-6">
            <div className="hogwarts-gilded-frame relative max-w-[300px] sm:max-w-[360px] lg:max-w-none mx-auto p-3 sm:p-5 shadow-2xl">
              <div className="relative day-panel bg-[#0E1220] border border-gold/40 p-3 sm:p-4">
              <CornerFlourishes />

              {/* Pointed Gothic Arch Portrait */}
              <div className="relative mx-auto max-w-[230px] sm:max-w-[280px] lg:max-w-[320px] aspect-[4/5] p-2 border border-gold/30 bg-surface-lowest">
                <div className="relative w-full h-full gothic-arch-clip overflow-hidden bg-gradient-to-b day-inverse from-[#1A2942] via-[#101B2D] to-[#080C14] flex flex-col items-center justify-center">
                  {profile.portraitUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={resolveBackendAssetUrl(profile.portraitUrl)}
                      alt={`${profile.fullName} portrait`}
                      className="w-full h-full object-cover object-top bg-[#F5F2EB]"
                    />
                  ) : (
                    /* Original Dark-Academia Architectural Crest Portrait Placeholder */
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center relative">
                      <div
                        className="absolute inset-0 opacity-25"
                        style={{
                          background:
                            "radial-gradient(circle at 50% 35%, rgba(232,193,118,0.35), transparent 65%)",
                        }}
                      />
                      <svg
                        viewBox="0 0 180 220"
                        className="w-40 h-48 text-gold/80 mb-2"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M90 14 C135 28 158 68 158 118 L158 206 L22 206 L22 118 C22 68 45 28 90 14 Z"
                          stroke="currentColor"
                          strokeWidth="1.2"
                          opacity="0.45"
                        />
                        <circle cx="90" cy="78" r="28" stroke="currentColor" strokeWidth="1.5" />
                        <path
                          d="M44 176 C44 136 64 118 90 118 C116 118 136 136 136 176"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />
                        <path d="M90 28 L90 42 M62 40 L68 50 M118 40 L112 50" stroke="currentColor" strokeWidth="1" opacity="0.7" />
                      </svg>
                      <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-gold-light/80">
                        Keeper Portrait
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Nameplate + Non-overlapping Wax Seal Badge */}
              <div className="mt-5 text-center space-y-2.5">
                <h3 className="font-cinzel text-lg tracking-[0.18em] uppercase text-gold-light">
                  {profile.fullName}
                </h3>
                <p className="font-mono text-[11px] tracking-[0.16em] uppercase text-[var(--text-muted)]">
                  House of Logic • Class of 2024
                </p>
                <div className="pt-1 flex justify-center">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-frame day-inverse bg-house-gryffindor border border-gold/45 text-[10px] font-cinzel tracking-[0.16em] uppercase text-gold-pale shadow-md">
                    <Sparkles className="w-3 h-3" />
                    Full Stack Java Architect
                  </span>
                </div>
              </div>
              </div>
            </div>

            {/* Wizard Registry Ledger */}
            <div className="relative rounded-frame border border-gold/35 day-card bg-[var(--bg-canvas)]/85 p-5">
              <CornerFlourishes />
              <div className="flex items-center justify-between border-b border-gold/25 pb-3 mb-4 font-mono text-[11px] uppercase tracking-[0.16em]">
                <span className="text-gold">Wizard Registry</span>
                <span className="text-[var(--text-muted)]">ID: #HS-JAVA-17</span>
              </div>
              <dl className="space-y-3 text-xs font-inter">
                <div className="flex justify-between gap-4 border-b border-gold/10 pb-2">
                  <dt className="text-[var(--text-muted)]">Core Wand</dt>
                  <dd className="text-right font-medium text-[var(--text-primary)]">Java 17/21 &amp; Spring Boot</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-gold/10 pb-2">
                  <dt className="text-[var(--text-muted)]">Secondary Focus</dt>
                  <dd className="text-right font-medium text-[var(--text-primary)]">Cloud/DevOps, System Design &amp; Enterprise Code</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-gold/10 pb-2">
                  <dt className="text-[var(--text-muted)]">Sanctuary</dt>
                  <dd className="text-right font-medium text-[var(--text-primary)]">{profile.location}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[var(--text-muted)]">Alignment</dt>
                  <dd className="text-right font-medium text-gold-light">Distributed Systems &amp; Craft</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Right Column: Parchment Folio + Scholarly Ledger Cards */}
          <div className="lg:col-span-7 space-y-5">
            {/* I. Personal Introduction (Parchment Folio) */}
            <div className="relative parchment-surface rounded-frame border border-gold p-6 sm:p-8">
              <CornerFlourishes />
              <div className="flex items-center justify-between mb-3">
                <span className="inline-flex items-center gap-2 font-cinzel text-xs font-bold tracking-[0.2em] uppercase text-house-gryffindor">
                  <BookOpen className="w-4 h-4" />
                  I. Personal Introduction
                </span>
                <WaxSealBadge label="HS" size="sm" />
              </div>
              <p className="font-cormorant italic text-xl sm:text-2xl text-parchment-ink font-semibold mb-3">
                &ldquo;Any sufficiently advanced architecture is indistinguishable from magic.&rdquo;
              </p>
              <p className="font-inter text-sm sm:text-[15px] text-parchment-ink/90 leading-relaxed">
                {profile.aboutIntro}
              </p>
            </div>

            {/* II & III: Education + Career Objectives */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="relative rounded-frame border border-gold/30 day-card bg-[var(--bg-canvas)]/85 p-6">
                <div className="flex items-center gap-2 font-cinzel text-xs tracking-[0.18em] uppercase text-gold-light mb-3">
                  <GraduationCap className="w-4 h-4" />
                  II. Education
                </div>
                <p className="font-inter text-sm text-[var(--text-primary)]/90 leading-relaxed">
                  {profile.educationSummary}
                </p>
              </div>

              <div className="relative rounded-frame border border-gold/30 day-card bg-[var(--bg-canvas)]/85 p-6">
                <div className="flex items-center gap-2 font-cinzel text-xs tracking-[0.18em] uppercase text-gold-light mb-3">
                  <Compass className="w-4 h-4" />
                  III. Career Objectives
                </div>
                <p className="font-inter text-sm text-[var(--text-primary)]/90 leading-relaxed">
                  {profile.careerObjectives}
                </p>
              </div>
            </div>

            {/* IV. Areas of Expertise */}
            <div className="relative rounded-frame border border-gold/30 day-card bg-[var(--bg-canvas)]/85 p-6">
              <div className="flex items-center gap-2 font-cinzel text-xs tracking-[0.18em] uppercase text-gold-light mb-4">
                <Cpu className="w-4 h-4" />
                IV. Areas of Expertise
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="border border-gold/20 bg-surface-low/50 p-4 rounded-frame">
                  <h4 className="font-cinzel text-xs font-semibold text-gold-pale uppercase tracking-wider mb-1.5">
                    Distributed Java Backends
                  </h4>
                  <p className="font-inter text-xs text-[var(--text-muted)] leading-relaxed">
                    Concurrent systems, JVM tuning, REST &amp; event-driven pipelines.
                  </p>
                </div>
                <div className="border border-gold/20 bg-surface-low/50 p-4 rounded-frame">
                  <h4 className="font-cinzel text-xs font-semibold text-gold-pale uppercase tracking-wider mb-1.5">
                    Spring Boot Microservices
                  </h4>
                  <p className="font-inter text-xs text-[var(--text-muted)] leading-relaxed">
                    Spring Security JWT, JPA/Hibernate, ACID transactions &amp; clean domain models.
                  </p>
                </div>
                <div className="border border-gold/20 bg-surface-low/50 p-4 rounded-frame">
                  <h4 className="font-cinzel text-xs font-semibold text-gold-pale uppercase tracking-wider mb-1.5">
                    Next.js &amp; Cloud Systems
                  </h4>
                  <p className="font-inter text-xs text-[var(--text-muted)] leading-relaxed">
                    TypeScript interfaces, PostgreSQL optimization, Docker &amp; CI/CD automation.
                  </p>
                </div>
              </div>
            </div>

            {/* V & VI: Developer Journey + Technical Interests */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="relative rounded-frame border border-gold/30 day-card bg-[var(--bg-canvas)]/85 p-6">
                <h4 className="font-cinzel text-xs tracking-[0.18em] uppercase text-gold-light mb-3">
                  V. Developer Journey
                </h4>
                <p className="font-inter text-sm text-[var(--text-primary)]/90 leading-relaxed">
                  {profile.developerJourney}
                </p>
              </div>
              <div className="relative rounded-frame border border-gold/30 day-card bg-[var(--bg-canvas)]/85 p-6">
                <h4 className="font-cinzel text-xs tracking-[0.18em] uppercase text-gold-light mb-3">
                  VI. Technical Interests
                </h4>
                <p className="font-inter text-sm text-[var(--text-primary)]/90 leading-relaxed">
                  {profile.technicalInterests}
                </p>
              </div>
            </div>

            {/* Animated Quill & Ink Signature */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <motion.div
                animate={
                  reducedMotion || recruiterMode
                    ? undefined
                    : { rotate: [0, -8, 4, 0], x: [0, 3, -2, 0] }
                }
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                className="text-gold"
                aria-hidden="true"
              >
                <Feather className="w-5 h-5" />
              </motion.div>
              <div className="border-b border-gold/35 pb-1 text-right">
                <p className="font-cormorant italic text-2xl text-gold-light leading-none">
                  {profile.fullName}
                </p>
                <p className="font-mono text-[9px] tracking-[0.22em] uppercase text-[var(--text-muted)] mt-1">
                  Signed in Liquid Gold Ink
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
