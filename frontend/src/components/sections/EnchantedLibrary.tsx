"use client";

import React, { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, ChevronLeft, ChevronRight, Code2, ExternalLink, X } from "lucide-react";
import type { Project } from "@/types/portfolio";

export function ProjectBookModal({
  project,
  onClose,
}: {
  project: Project | null;
  onClose: () => void;
}) {
  const [pageIdx, setPageIdx] = useState(0);

  if (!project) return null;

  const pages = [
    {
      title: "Page 1 — Project Overview",
      body: (
        <div className="space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-widest text-house-burgundy">
            {project.category.replace("_", " ")} • {project.status.replace("_", " ")} • {project.timelineLabel || "2025"}
          </p>
          <p className="font-inter text-sm leading-relaxed text-parchment-ink/90">
            {project.shortDescription}
          </p>
          <p className="font-cormorant italic text-base text-parchment-ink/80">
            Role: {project.roleLabel || "Full Stack Developer"}
          </p>
        </div>
      ),
    },
    {
      title: "Page 2 — Problem Statement",
      body: (
        <p className="font-inter text-sm leading-relaxed text-parchment-ink/90">
          {project.problemStatement}
        </p>
      ),
    },
    {
      title: "Page 3 — Technology Stack",
      body: (
        <div className="flex flex-wrap gap-2">
          {project.techStack.map((t) => (
            <span
              key={t}
              className="px-3 py-1 rounded-frame border border-parchment-ink/30 bg-parchment-ink/5 font-mono text-xs text-parchment-ink"
            >
              {t}
            </span>
          ))}
        </div>
      ),
    },
    {
      title: "Page 4 — System Architecture",
      body: (
        <div className="space-y-3">
          <div className="rounded-frame border border-gold day-panel bg-[#0B1020] p-4 font-mono text-xs day-info text-[#B8C7DF] leading-relaxed">
            {project.architectureNotes || project.solutionOverview}
          </div>
          {project.engineeringDecisions && (
            <p className="font-inter text-xs text-parchment-ink/85 leading-relaxed">
              {project.engineeringDecisions}
            </p>
          )}
        </div>
      ),
    },
    {
      title: "Page 5 — Features & Contributions",
      body: (
        <ul className="space-y-2 font-inter text-sm text-parchment-ink/90">
          {project.features.map((f, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-house-burgundy font-bold">◆</span>
              <span>{f}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      title: "Page 6 — Links & Full Case Study",
      body: (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-3">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-frame day-inverse bg-house-burgundy text-gold-pale font-cinzel text-xs uppercase tracking-wider hover:brightness-110"
              >
                <Code2 className="w-4 h-4" /> GitHub Repository
              </a>
            )}
            {project.liveDemoUrl && (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-frame border border-parchment-ink/40 font-cinzel text-xs uppercase tracking-wider hover:bg-parchment-ink/10"
              >
                <ExternalLink className="w-4 h-4" /> Live Demo
              </a>
            )}
          </div>
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex items-center gap-2 text-xs font-cinzel font-bold uppercase tracking-wider text-house-burgundy underline"
          >
            <BookOpen className="w-4 h-4" /> Open Full Double-Page Case Study
          </Link>
        </div>
      ),
    },
  ];

  const cur = pages[pageIdx % pages.length];

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label={`${project.title} spellbook`}
        className="fixed inset-0 z-50 bg-[#06080E]/88 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ opacity: 0, rotateY: -18, scale: 0.94 }}
          animate={{ opacity: 1, rotateY: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.35 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl parchment-surface rounded-frame border-4 border-[#3B2614] p-6 sm:p-9 text-parchment-ink shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
        >
          <div className="flex items-start justify-between gap-4 border-b border-parchment-ink/20 pb-3 mb-5">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-parchment-ink/60">
                Enchanted Library Tome
              </p>
              <h3 className="font-cinzel-dec text-xl sm:text-2xl font-bold text-house-burgundy">
                {project.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close book"
              className="p-1.5 rounded-frame border border-parchment-ink/30 hover:bg-parchment-ink/10 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h4 className="font-cinzel text-xs font-bold uppercase tracking-[0.16em] text-parchment-ink/75 mb-3">
            {cur.title}
          </h4>
          <div className="min-h-[160px] mb-6">{cur.body}</div>

          <div className="flex items-center justify-between pt-4 border-t border-parchment-ink/20">
            <button
              type="button"
              onClick={() => setPageIdx((i) => (i - 1 + pages.length) % pages.length)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-frame border border-parchment-ink/30 font-cinzel text-[11px] uppercase cursor-pointer hover:bg-parchment-ink/10"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Prev
            </button>
            <span className="font-mono text-[11px] text-parchment-ink/65">
              {pageIdx + 1} / {pages.length}
            </span>
            <button
              type="button"
              onClick={() => setPageIdx((i) => (i + 1) % pages.length)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-frame border border-parchment-ink/30 font-cinzel text-[11px] uppercase cursor-pointer hover:bg-parchment-ink/10"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>, document.body
  );
}
