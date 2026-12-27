"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Award, Search, SlidersHorizontal, Star } from "lucide-react";
import type { Certificate } from "@/types/portfolio";
import { ChapterHeading } from "@/components/ui/OrnamentalFrame";
import { CertificateFrame } from "@/components/certificates/CertificateFrame";
import { CertificateViewer } from "@/components/certificates/CertificateViewer";

export function LivingGallery({
  certificates,
  limit,
  externalSelected,
  onClearExternal,
}: {
  certificates: Certificate[];
  limit?: number;
  externalSelected?: Certificate | null;
  onClearExternal?: () => void;
}) {
  const [filterMode, setFilterMode] = useState<"all" | "featured">("all");
  const [category, setCategory] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "title">("newest");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(certificates.map((c) => c.category))).sort();
    return ["ALL", ...unique];
  }, [certificates]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = certificates.filter((c) => {
      if (limit) return true;
      if (filterMode === "featured" && !c.featured) return false;
      if (category !== "ALL" && c.category !== category) return false;
      if (q) {
        const hay = `${c.title} ${c.issuer || ""} ${c.category} ${c.skills.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list].sort((a, b) => {
      if (limit && a.featured !== b.featured) return a.featured ? -1 : 1;
      if (sortBy === "title") return a.title.localeCompare(b.title);
      const da = a.issueDate ? Date.parse(a.issueDate) : 0;
      const db = b.issueDate ? Date.parse(b.issueDate) : 0;
      return sortBy === "newest" ? db - da : da - db;
    });
    return limit ? sorted.slice(0, limit) : sorted;
  }, [certificates, filterMode, category, search, sortBy, limit]);

  const activeCert = useMemo(() => {
    if (externalSelected) return externalSelected;
    if (!selectedId) return null;
    return filtered.find((c) => c.id === selectedId) || certificates.find((c) => c.id === selectedId) || null;
  }, [externalSelected, selectedId, filtered, certificates]);

  const [browseAll, setBrowseAll] = useState(false);
  const sequence = externalSelected || browseAll ? certificates : filtered;
  const activeIdx = activeCert
    ? Math.max(0, sequence.findIndex((c) => c.id === activeCert.id))
    : 0;

  const handleClose = () => {
    setBrowseAll(false);
    setSelectedId(null);
    onClearExternal?.();
  };

  const step = (offset: number) => {
    if (!sequence.length) return;
    if (externalSelected) setBrowseAll(true);
    onClearExternal?.();
    setSelectedId(sequence[(activeIdx + offset + sequence.length) % sequence.length].id);
  };

  const verifiedCount = certificates.filter((c) => Boolean(c.verificationUrl)).length;

  return (
    <section
      id="achievements"
      aria-label="The Living Gallery of Achievements"
      className="relative py-20 sm:py-28 px-4 sm:px-6 day-canvas border-t border-gold/25 bg-gradient-to-b from-[#080B12] via-[#0E1322] to-[#080B12]"
    >
      <div className="mx-auto max-w-7xl">
        <ChapterHeading
          eyebrow={`Chapter V • ${certificates.length} Cataloged Credentials (${verifiedCount} with External Links)`}
          title="The Living Gallery of Achievements"
          subtitle="Real Certificates Mounted Inside Antique Gilded Frames — Click Any Frame to Zoom & Inspect"
        />

        {/* Antique Brass Filter Bar */}
        <div className={limit ? "hidden" : "mb-10 p-4 rounded-frame border border-gold/30 day-panel bg-[#0B1020]/90 space-y-4"}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* All / Featured */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFilterMode("all")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-frame font-cinzel text-[11px] uppercase tracking-wider border cursor-pointer ${
                  filterMode === "all"
                    ? "bevel-gold border-gold font-bold"
                    : "border-gold/30 text-gold-pale hover:border-gold"
                }`}
              >
                <Award className="w-3.5 h-3.5" />
                <span>All Certificates ({certificates.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setFilterMode("featured")}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-frame font-cinzel text-[11px] uppercase tracking-wider border cursor-pointer ${
                  filterMode === "featured"
                    ? "bevel-gold border-gold font-bold"
                    : "border-gold/30 text-gold-pale hover:border-gold"
                }`}
              >
                <Star className="w-3.5 h-3.5" />
                <span>Featured ({certificates.filter((c) => c.featured).length})</span>
              </button>
            </div>

            {/* Search & Sort */}
            <div className="flex flex-wrap items-center gap-2.5 flex-1 sm:flex-initial justify-end">
              <label className="relative flex-1 sm:w-60">
                <Search className="w-3.5 h-3.5 text-gold absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="certificate-search"
                  name="certificateSearch"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search title, issuer, skill..."
                  aria-label="Search certificates"
                  className="w-full pl-9 pr-3 py-2 rounded-frame border border-gold/30 day-inset bg-[#080B12] text-xs font-inter text-gold-pale placeholder:text-[var(--text-muted)] focus:outline-none focus:border-gold"
                />
              </label>

              <label className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-frame border border-gold/30 day-inset bg-[#080B12] text-xs font-mono text-gold-pale">
                <SlidersHorizontal className="w-3.5 h-3.5 text-gold" />
                <select
                  id="certificate-sort"
                  name="certificateSort"
                  aria-label="Sort certificates"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "newest" | "oldest" | "title")}
                  className="bg-transparent focus:outline-none cursor-pointer"
                >
                  <option value="newest" className="day-panel bg-[#0B1020]">Newest First</option>
                  <option value="oldest" className="day-panel bg-[#0B1020]">Oldest First</option>
                  <option value="title" className="day-panel bg-[#0B1020]">Title (A–Z)</option>
                </select>
              </label>
            </div>
          </div>

          {/* Category Brass Plaques */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-gold/15">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1 rounded-frame font-mono text-[10px] tracking-wider uppercase border cursor-pointer transition-colors ${
                  category === cat
                    ? "border-candlelight day-inverse bg-house-burgundy/80 text-candlelight"
                    : "border-gold/25 day-panel bg-[#111829] text-[var(--text-muted)] hover:border-gold/60 hover:text-gold-light"
                }`}
              >
                {cat === "ALL" ? "All Categories" : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Living Certificate Frames Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-14 rounded-frame border border-gold/25 day-panel bg-[#0B1020]/70">
            <p className="font-cormorant italic text-xl text-[var(--text-muted)]">
              No certificates match your current filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filtered.map((cert) => (
              <CertificateFrame
                key={cert.id}
                certificate={cert}
                onSelect={(c) => {
                  onClearExternal?.();
                  setSelectedId(c.id);
                }}
              />
            ))}
          </div>
        )}

        {limit && certificates.length > limit && (
          <div className="mt-10 text-center">
            <Link
              href="/achievements"
              className="bevel-gold inline-flex items-center gap-2 px-6 py-3 rounded-frame font-cinzel text-xs font-bold tracking-[0.16em] uppercase"
            >
              <span>See All Certificates ({certificates.length})</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>

      {/* High-Resolution Zoom/Pan Lightbox */}
      <CertificateViewer
        certificate={activeCert}
        onClose={handleClose}
        onPrev={() => step(-1)}
        onNext={() => step(1)}
        currentIndex={activeIdx}
        totalCount={sequence.length}
      />
    </section>
  );
}
