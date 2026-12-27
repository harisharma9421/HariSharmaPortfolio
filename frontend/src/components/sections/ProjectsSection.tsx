"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BookOpen, Code2, ExternalLink } from "lucide-react";
import { useGrimoire } from "@/context/GrimoireContext";
import { resolveBackendAssetUrl } from "@/lib/api";
import type { HouseTheme, Project, ProjectCategory } from "@/types/portfolio";
import { ChapterHeading, CornerFlourishes } from "@/components/ui/OrnamentalFrame";
import { LivingPortrait } from "@/components/ui/LivingPortrait";
import { ProjectBookModal } from "@/components/sections/EnchantedLibrary";

const CATEGORIES: { key: "ALL" | ProjectCategory; label: string }[] = [
  { key: "ALL", label: "All Grimoires" },
  { key: "FULL_STACK", label: "Full-Stack" },
  { key: "BACKEND", label: "Backend" },
  { key: "FRONTEND", label: "Frontend" },
  { key: "MOBILE", label: "Mobile" },
];

const HOUSE_STYLES: Record<HouseTheme, { bg: string; badge: string; accent: string }> = {
  GRYFFINDOR: {
    bg: "from-[#2D0E13] via-[#1B090C] to-[#0C0F17]",
    badge: "day-inverse bg-house-gryffindor text-gold-pale border-gold/50",
    accent: "text-[#E9A6AB]",
  },
  SLYTHERIN: {
    bg: "from-[#122620] via-[#0B1814] to-[#0A0E16]",
    badge: "day-inverse bg-house-slytherin text-emerald-100 border-emerald-400/35",
    accent: "text-emerald-300",
  },
  RAVENCLAW: {
    bg: "from-[#132238] via-[#0D1626] to-[#0A0E16]",
    badge: "day-inverse bg-house-ravenclaw text-sky-100 border-sky-300/35",
    accent: "text-sky-200",
  },
  HUFFLEPUFF: {
    bg: "from-[#2B220B] via-[#1A1508] to-[#0A0E16]",
    badge: "day-inverse bg-[#544010] text-gold-pale border-gold/50",
    accent: "text-gold-light",
  },
};

export function ProjectsSection({
  projects,
  limit,
  showSeeAllLink = true,
}: {
  projects: Project[];
  limit?: number;
  showSeeAllLink?: boolean;
}) {
  const { reducedMotion, recruiterMode } = useGrimoire();
  const [selectedCategory, setSelectedCategory] = useState<"ALL" | ProjectCategory>("ALL");
  const [readingProject, setReadingProject] = useState<Project | null>(null);

  const filtered = useMemo(() => {
    const base =
      selectedCategory === "ALL"
        ? projects
        : projects.filter((p) => p.category === selectedCategory);
    return limit ? base.slice(0, limit) : base;
  }, [projects, selectedCategory, limit]);

  return (
    <section id="projects" className="relative py-20 sm:py-28 px-4 sm:px-6 border-t border-gold/20">
      <div className="mx-auto max-w-7xl">
        <ChapterHeading
          eyebrow="Chapter II • Archive of Works"
          title="The Restricted Section"
          subtitle="Annotated Spellbooks, Distributed Architectures & Production Systems"
        />

        <div className="flex justify-center mb-8">
          <LivingPortrait character="archivist" />
        </div>

        {/* Engraved Filter Tabs */}
        <div
          className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-12"
          role="tablist"
          aria-label="Filter projects by engineering category"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat.key)}
                className={`px-4 py-2 rounded-frame font-cinzel text-[11px] sm:text-xs tracking-[0.16em] uppercase border transition-all cursor-pointer ${
                  active
                    ? "bevel-gold border-gold font-bold"
                    : "border-gold/30 bg-surface-low/80 text-[var(--text-primary)]/80 hover:border-gold hover:text-gold-light"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Spellbook Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-14 rounded-frame border border-gold/25 bg-surface-low/60">
            <p className="font-cormorant italic text-xl text-[var(--text-muted)]">
              No grimoires cataloged in this wing yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((project, idx) => {
              const style = HOUSE_STYLES[project.houseTheme] || HOUSE_STYLES.RAVENCLAW;
              return (
                <motion.article
                  key={project.id}
                  initial={reducedMotion || recruiterMode ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.25) }}
                  whileHover={
                    reducedMotion || recruiterMode
                      ? undefined
                      : { y: -6, rotateX: 1.5, rotateY: -1.5 }
                  }
                  style={{ transformPerspective: 900 }}
                  className={`group relative rounded-frame border border-gold/40 hover:border-gold bg-gradient-to-b ${style.bg} day-card spellbook-spine p-5 flex flex-col justify-between shadow-[0_14px_38px_rgba(0,0,0,0.5)] hover:shadow-[0_18px_46px_rgba(201,164,92,0.18)] transition-all duration-300`}
                >
                  <CornerFlourishes />

                  {/* Hover Golden Sparkles */}
                  {!reducedMotion && !recruiterMode && (
                    <div
                      className="pointer-events-none absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                      aria-hidden="true"
                    >
                      <span className="absolute top-3 right-6 w-1.5 h-1.5 rounded-full bg-gold-pale animate-ping" />
                      <span className="absolute bottom-14 left-5 w-1 h-1 rounded-full bg-gold-light" />
                    </div>
                  )}

                  <div>
                    {/* Gothic Arch Thumbnail Window */}
                    <div className="relative h-44 mb-5 rounded-frame border border-gold/30 bg-surface-lowest overflow-hidden">
                      <div className="w-full h-full gothic-arch-clip overflow-hidden">
                        {project.thumbnailUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={resolveBackendAssetUrl(project.thumbnailUrl)}
                            alt={`${project.title} preview`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          /* Clean Architectural Schematic Thumbnail */
                          <div className="w-full h-full bg-gradient-to-br day-inverse from-[#0F172A] via-[#131F36] to-[#080C14] flex flex-col items-center justify-center p-4 text-center">
                            <svg
                              viewBox="0 0 220 110"
                              className="w-full h-24 text-gold/65"
                              fill="none"
                              aria-hidden="true"
                            >
                              <rect x="14" y="34" width="48" height="36" rx="2" stroke="currentColor" strokeWidth="1.1" />
                              <rect x="86" y="18" width="48" height="36" rx="2" stroke="currentColor" strokeWidth="1.1" />
                              <rect x="86" y="64" width="48" height="32" rx="2" stroke="currentColor" strokeWidth="1.1" opacity="0.65" />
                              <rect x="158" y="34" width="48" height="36" rx="2" stroke="currentColor" strokeWidth="1.1" />
                              <path d="M62 52 L86 36 M62 52 L86 80 M134 36 L158 52 M134 80 L158 52" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
                            </svg>
                            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-gold/75">
                              {project.category.replace("_", " ")} • {project.timelineLabel || "2026"}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Status Seal Badge */}
                      <span
                        className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-frame border font-mono text-[10px] tracking-widest uppercase ${style.badge}`}
                      >
                        {project.status.replace("_", " ")}
                      </span>
                    </div>

                    {/* Title & Description */}
                    <h3 className="font-cinzel-dec text-xl font-bold text-gold-light tracking-wide mb-2 group-hover:text-gold-pale transition-colors">
                      {project.title}
                    </h3>
                    <p className="font-inter text-xs sm:text-sm text-ui-secondary leading-relaxed mb-4">
                      {project.shortDescription}
                    </p>

                    {/* Tech Stack Pills */}
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {project.techStack.slice(0, 5).map((tech) => (
                        <span
                          key={tech}
                          className="project-tech-pill px-2 py-0.5 rounded-frame border border-gold/25 bg-midnight/65 font-mono text-[10px] text-gold-pale/90"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 pt-3 border-t border-gold/20">
                    <Link
                      href={`/projects/${project.slug}`}
                      className="bevel-gold flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-frame font-cinzel text-[11px] font-bold tracking-[0.14em] uppercase"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>View Case Study</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => setReadingProject(project)}
                      className="bevel-slate px-2.5 py-2 rounded-frame font-cinzel text-[10px] tracking-[0.1em] uppercase cursor-pointer whitespace-nowrap"
                      title="Open interactive spellbook preview"
                    >
                      Book
                    </button>

                    {project.githubUrl ? (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="GitHub Repository"
                        aria-label={`${project.title} GitHub Repository`}
                        className="bevel-slate p-2 rounded-frame"
                      >
                        <Code2 className="w-4 h-4" />
                      </a>
                    ) : (
                      <span
                        title="Private / Source upon request"
                        className="p-2 rounded-frame border border-gold/15 text-gold/35 cursor-not-allowed"
                        aria-label="Repository private or configurable in Admin"
                      >
                        <Code2 className="w-4 h-4" />
                      </span>
                    )}

                    {project.liveDemoUrl ? (
                      <a
                        href={project.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Live Demo"
                        aria-label={`${project.title} Live Demo`}
                        className="bevel-slate p-2 rounded-frame"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    ) : (
                      <span
                        title="Demo available on request"
                        className="p-2 rounded-frame border border-gold/15 text-gold/35 cursor-not-allowed"
                        aria-hidden="true"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </span>
                    )}
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {showSeeAllLink && (
          <div className="mt-10 text-center">
            <Link
              href="/projects#github-projects"
              className="bevel-gold inline-flex items-center gap-2 px-6 py-3 rounded-frame font-cinzel text-xs font-bold tracking-[0.16em] uppercase"
            >
              <span>See All Projects (Live from GitHub)</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>

      <ProjectBookModal key={readingProject?.id} project={readingProject} onClose={() => setReadingProject(null)} />
    </section>
  );
}
