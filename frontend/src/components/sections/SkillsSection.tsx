"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Box,
  Code2,
  Database,
  Layers,
  Shield,
  Wrench,
} from "lucide-react";
import { useGrimoire } from "@/context/GrimoireContext";
import {
  DISCIPLINE_META,
  type DisciplineCategory,
  type Skill,
} from "@/types/portfolio";
import { ChapterHeading, CornerFlourishes } from "@/components/ui/OrnamentalFrame";
import { LivingPortrait } from "@/components/ui/LivingPortrait";

const CATEGORY_ORDER: DisciplineCategory[] = [
  "PROGRAMMING_LANGUAGES",
  "FRONTEND",
  "BACKEND",
  "DATABASES",
  "CLOUD_DEVOPS",
  "DEV_TOOLS",
];

const CATEGORY_ICON: Record<DisciplineCategory, React.ReactNode> = {
  PROGRAMMING_LANGUAGES: <Code2 className="w-4 h-4" />,
  FRONTEND: <Layers className="w-4 h-4" />,
  BACKEND: <Shield className="w-4 h-4" />,
  DATABASES: <Database className="w-4 h-4" />,
  CLOUD_DEVOPS: <Box className="w-4 h-4" />,
  DEV_TOOLS: <Wrench className="w-4 h-4" />,
};

const HOUSE_EMBLEM_COLOR: Record<string, string> = {
  GRYFFINDOR: "day-inverse bg-house-gryffindor text-gold-pale border-gold/45",
  RAVENCLAW: "day-inverse bg-house-ravenclaw text-sky-100 border-sky-300/35",
  SLYTHERIN: "day-inverse bg-house-slytherin text-emerald-100 border-emerald-400/35",
  HUFFLEPUFF: "day-inverse bg-[#544010] text-gold-pale border-gold/45",
};

export function SkillsSection({ skills }: { skills: Skill[] }) {
  const { reducedMotion, recruiterMode } = useGrimoire();

  const grouped = CATEGORY_ORDER.map((cat) => ({
    category: cat,
    meta: DISCIPLINE_META[cat],
    items: skills.filter((s) => s.category === cat),
  }));

  return (
    <section
      id="skills"
      className="relative py-20 sm:py-28 px-4 sm:px-6 border-t border-gold/20 bg-[var(--bg-chamber)]/35 overflow-hidden"
    >
      {/* Faint Celestial Astrolabe Rings */}
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[760px] h-[760px] rounded-full border border-gold/10"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full border border-dashed border-gold/10"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        <ChapterHeading
          eyebrow="Chapter III • Arcane Disciplines"
          title="The Magical Arts"
          subtitle="Masteries of Logic, Systems & Architecture — Organized Without Arbitrary Ratings"
        />

        <div className="flex justify-center mb-10">
          <LivingPortrait character="scholar" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {grouped.map((group, idx) => (
            <motion.div
              key={group.category}
              initial={reducedMotion || recruiterMode ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.25) }}
              className="relative rounded-frame border border-gold/35 hover:border-gold/75 day-card bg-[var(--bg-canvas)]/90 p-6 transition-colors"
            >
              <CornerFlourishes />
              <div className="flex items-start justify-between gap-3 border-b border-gold/20 pb-4 mb-4">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-gold/80">
                    Discipline {group.meta.roman}
                  </span>
                  <h3 className="font-cinzel text-base sm:text-lg font-bold text-gold-light tracking-wide mt-0.5">
                    {group.meta.professional}
                  </h3>
                  <p className="font-cormorant italic text-base text-[var(--text-muted)]">
                    &ldquo;{group.meta.magical}&rdquo;
                  </p>
                </div>

                <span
                  className={`shrink-0 w-9 h-9 rounded-frame border flex items-center justify-center ${
                    HOUSE_EMBLEM_COLOR[group.meta.house]
                  }`}
                  aria-hidden="true"
                >
                  {CATEGORY_ICON[group.category]}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {group.category === "CLOUD_DEVOPS" && (
                  <span className="learning-badge inline-flex items-center gap-1.5 px-3 py-1 rounded-frame border border-emerald-400/40 bg-emerald-950/45 font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-300 mb-1 w-full">
                    <span className="learning-dot w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                    Currently Learning
                  </span>
                )}
                {group.items.map((skill) => (
                  <span
                    key={skill.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-frame border border-gold/25 bg-surface-low/80 font-mono text-xs text-[var(--text-primary)] hover:border-gold hover:text-gold-pale transition-colors"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-gold/75" aria-hidden="true" />
                    {skill.name}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
