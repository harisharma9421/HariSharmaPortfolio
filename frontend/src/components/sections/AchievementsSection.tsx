"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Award, ExternalLink, ShieldCheck, X } from "lucide-react";
import { useGrimoire } from "@/context/GrimoireContext";
import { resolveBackendAssetUrl } from "@/lib/api";
import type { Achievement, AchievementCategory } from "@/types/portfolio";
import { ChapterHeading, CornerFlourishes, WaxSealBadge } from "@/components/ui/OrnamentalFrame";

const FILTERS: { key: "ALL" | AchievementCategory; label: string }[] = [
  { key: "ALL", label: "All Honors" },
  { key: "CERTIFICATION", label: "Certifications" },
  { key: "HACKATHON", label: "Hackathons" },
  { key: "AWARD", label: "Awards" },
  { key: "EXTRACURRICULAR", label: "Extracurriculars" },
];

export function AchievementsSection({ achievements }: { achievements: Achievement[] }) {
  const { reducedMotion, recruiterMode } = useGrimoire();
  const [filter, setFilter] = useState<"ALL" | AchievementCategory>("ALL");
  const [selected, setSelected] = useState<Achievement | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const visible = useMemo(() => {
    if (filter === "ALL") return achievements;
    return achievements.filter((a) => a.category === filter);
  }, [achievements, filter]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  return (
    <section
      id="achievements"
      className="relative py-20 sm:py-28 px-4 sm:px-6 border-t border-gold/20 bg-[var(--bg-chamber)]/35"
    >
      <div className="mx-auto max-w-7xl">
        <ChapterHeading
          eyebrow="Chapter V • Archive of Honors"
          title="Hogwarts Trophy Room"
          subtitle="Every Credential, Accolade & Commendation Preserved Behind Antique Gold"
        />

        {/* Category Tabs */}
        <div
          className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-12"
          role="tablist"
          aria-label="Filter achievements by category"
        >
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.key)}
                className={`px-4 py-2 rounded-frame font-cinzel text-[11px] sm:text-xs tracking-[0.16em] uppercase border transition-all cursor-pointer ${
                  active
                    ? "bevel-gold border-gold font-bold"
                    : "border-gold/30 bg-surface-low/80 text-[var(--text-primary)]/80 hover:border-gold hover:text-gold-light"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Trophy Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visible.map((item, idx) => {
            const isArch = item.frameStyle === "ARCH";
            return (
              <motion.article
                key={item.id}
                initial={reducedMotion || recruiterMode ? false : { opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.2) }}
                onClick={() => setSelected(item)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(item);
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Inspect ${item.title}`}
                className={`group relative cursor-pointer border-2 border-gold/40 hover:border-gold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light bg-gradient-to-b from-[#171E2E] to-[#0B0F18] p-6 transition-all shadow-xl ${
                  isArch ? "rounded-t-[48px] rounded-b-frame" : "rounded-frame"
                }`}
              >
                <CornerFlourishes />

                <div className="flex items-center justify-between gap-3 mb-4 pt-1">
                  <span className="font-mono text-[11px] text-gold-light">{item.issueDate}</span>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-frame day-inverse bg-house-gryffindor/90 border border-gold/40 font-mono text-[10px] tracking-widest uppercase text-gold-pale">
                    <Award className="w-3 h-3" />
                    {item.category}
                  </span>
                </div>

                <p className="font-mono text-[10px] tracking-[0.2em] uppercase text-[var(--text-muted)] mb-1">
                  {item.issuer}
                </p>
                <h3 className="font-cinzel text-lg font-bold text-gold-light group-hover:text-gold-pale transition-colors mb-2.5">
                  {item.title}
                </h3>
                <p className="font-inter text-xs sm:text-sm text-ui-secondary leading-relaxed line-clamp-3 mb-5">
                  {item.description}
                </p>

                <div className="flex items-center justify-between pt-3 border-t border-gold/20 text-[11px] font-cinzel tracking-[0.14em] uppercase">
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">
                    {item.credentialId ? item.credentialId : "HONOR RECORD"}
                  </span>
                  <span className="text-gold group-hover:text-gold-pale transition-colors">
                    Inspect Seal &amp; Verify →
                  </span>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Certificate Preview Modal (portaled above navbar & below wand cursor) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {selected && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[9998] flex items-center justify-center bg-midnight/85 backdrop-blur-sm p-4"
                onClick={() => setSelected(null)}
                role="dialog"
                aria-modal="true"
                aria-label={selected.title}
              >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl parchment-surface rounded-frame border-2 border-gold p-6 sm:p-10 text-parchment-ink max-h-[90vh] overflow-y-auto"
            >
              <CornerFlourishes />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close certificate preview"
                className="absolute top-4 right-4 p-1.5 rounded-frame border border-parchment-ink/25 hover:bg-parchment-ink/10"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="flex items-start justify-between gap-4 mb-5 pr-8">
                <div>
                  <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-parchment-ink/60">
                    Official Parchment Record
                  </p>
                  <p className="font-cormorant italic text-lg text-parchment-ink/80">
                    {selected.issuer}
                  </p>
                </div>
                <WaxSealBadge label="HS" size="md" />
              </div>

              <h3 className="font-cinzel-dec text-2xl sm:text-3xl font-bold text-parchment-ink mb-4">
                {selected.title}
              </h3>

              {selected.certificateImageUrl && (
                <div className="mb-5 border-2 border-gold rounded-frame overflow-hidden bg-surface-lowest">
                  {selected.certificateImageUrl.toLowerCase().endsWith(".pdf") ? (
                    <iframe
                      src={`${encodeURI(resolveBackendAssetUrl(selected.certificateImageUrl))}#toolbar=0&navpanes=0`}
                      title={`${selected.title} certificate PDF`}
                      className="w-full h-96 bg-white"
                    />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={encodeURI(resolveBackendAssetUrl(selected.certificateImageUrl))}
                      alt={`${selected.title} certificate`}
                      className="w-full max-h-96 object-contain"
                    />
                  )}
                </div>
              )}

              <p className="font-inter text-sm text-parchment-ink/90 leading-relaxed mb-6">
                {selected.description}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border border-parchment-ink/20 bg-parchment-ink/5 rounded-frame p-4 mb-6 font-mono text-xs">
                <div>
                  <span className="block text-[10px] uppercase tracking-widest text-parchment-ink/60">
                    Credential ID
                  </span>
                  <span className="font-semibold text-parchment-ink">
                    {selected.credentialId || "N/A — Honor Award"}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase tracking-widest text-parchment-ink/60">
                    Issue Date
                  </span>
                  <span className="font-semibold text-parchment-ink">{selected.issueDate}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-parchment-ink/20">
                <span className="font-cormorant italic text-sm text-parchment-ink/75">
                  Preserved in The Developer&apos;s Grimoire
                </span>
                {selected.verificationUrl ? (
                  <a
                    href={selected.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bevel-gold inline-flex items-center gap-2 px-5 py-2.5 rounded-frame font-cinzel text-xs font-bold tracking-[0.15em] uppercase"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verify Credential</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-frame border border-parchment-ink/25 font-mono text-[11px] text-parchment-ink/70">
                    <ShieldCheck className="w-4 h-4" />
                    Verification URL configurable in Admin
                  </span>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
