"use client";

import React, { useMemo, useState } from "react";
import { DeferredScene } from "@/components/three/DeferredScene";
import { MagicalSceneLoader } from "@/components/three/MagicalSceneLoader";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Code2,
  Compass,
  ExternalLink,
  FastForward,
  FileText,
  GraduationCap,
  Mail,
  Newspaper,
  RotateCcw,
  Sparkles,
  Wand2,
} from "lucide-react";
import { useGrimoire } from "@/context/GrimoireContext";
import { JOURNEY_FLOORS, MAGIC_TECH_TRACKS, matchesTech, type MagicTech } from "@/data/journeyData";
import type { CameraMode } from "@/components/three/StaircaseScene";
import type { Certificate, PublicPortfolioData } from "@/types/portfolio";

const StaircaseScene = dynamic(() => import("@/components/three/StaircaseScene"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[400px] sm:h-[480px] lg:h-[580px] rounded-frame overflow-hidden border border-gold/25">
      <MagicalSceneLoader
        title="Conjuring 3D Grand Staircase"
        subtitle="Building Gothic castle atrium, moving flights & lighting..."
        slowMessage="Still preparing the 3D castle — thanks for your patience."
      />
    </div>
  ),
});

interface GrandStaircaseProps {
  data: PublicPortfolioData;
  certificates: Certificate[];
  onInspectCertificate?: (cert: Certificate) => void;
}

export function GrandStaircase({
  data,
  certificates,
  onInspectCertificate,
}: GrandStaircaseProps) {
  const router = useRouter();
  const { experienceMode, setExperienceMode, reducedMotion } = useGrimoire();
  const [activeFloor, setActiveFloor] = useState(0);
  const [cameraMode, setCameraMode] = useState<CameraMode>("overview");
  const [skipAnim, setSkipAnim] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);
  const [isMoving, setIsMoving] = useState(false);
  const [certIdx, setCertIdx] = useState(0);
  const [selectedMagicTech, setSelectedMagicTech] = useState<MagicTech | null>(null);

  const featuredCerts = useMemo(() => {
    const f = certificates.filter((c) => c.featured);
    return f.length ? f : certificates;
  }, [certificates]);

  const currentFloor = JOURNEY_FLOORS[activeFloor] || JOURNEY_FLOORS[0];
  const currentCert = featuredCerts[certIdx % Math.max(featuredCerts.length, 1)];

  // Dynamic "Follow My Magic" associations built strictly from real portfolio & cert data
  const magicResults = useMemo(() => {
    if (!selectedMagicTech) return null;
    const projects = data.projects.filter(
      (p) =>
        matchesTech(p.techStack, selectedMagicTech) ||
        matchesTech(p.shortDescription, selectedMagicTech) ||
        matchesTech(p.architectureNotes, selectedMagicTech)
    );
    const certs = certificates.filter(
      (c) =>
        matchesTech(c.skills, selectedMagicTech) ||
        matchesTech(c.title, selectedMagicTech) ||
        matchesTech(c.description, selectedMagicTech)
    );
    const experiences = data.experiences.filter(
      (e) =>
        matchesTech(e.techRunes, selectedMagicTech) ||
        matchesTech(e.description, selectedMagicTech) ||
        matchesTech(e.highlights, selectedMagicTech)
    );
    const floors: number[] = [2];
    if (projects.length > 0) floors.push(3);
    if (experiences.length > 0) floors.push(4);
    if (certs.length > 0) floors.push(5);
    return { projects, certs, experiences, floors };
  }, [selectedMagicTech, data.projects, data.experiences, certificates]);

  const useLightweight = experienceMode === "lightweight" || reducedMotion;

  const goFloor = (idx: number) => {
    const bounded = (idx + JOURNEY_FLOORS.length) % JOURNEY_FLOORS.length;
    setActiveFloor(bounded);
  };

  if (experienceMode === "recruiter") return null;

  return (
    <section
      id="grand-staircase"
      aria-label="The Grand Staircase — My Professional Journey"
      className="relative py-16 sm:py-24 px-4 sm:px-6 border-t border-gold/25 day-panel bg-[#0B1020] overflow-hidden"
    >
      {/* Unified Ambient Castle Lighting */}
      <div
        className="staircase-backdrop pointer-events-none absolute inset-0"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1380px]">
        {/* Section Title */}
        <div className="text-center max-w-3xl mx-auto mb-8">
          <p className="font-mono text-[11px] tracking-[0.26em] uppercase text-gold mb-2">
            The Grand Staircase — My Professional Journey
          </p>
          <h2 className="font-magical text-3xl sm:text-5xl gold-engraved uppercase tracking-[0.06em]">
            Ascend the Castle Tower
          </h2>
          <p className="font-cormorant italic text-lg sm:text-xl text-[var(--text-muted)] mt-2">
            Select a floor doorway in 3D or follow a skill path to see how Hari Sharma applies real technologies.
          </p>
        </div>

        {/* Useful Controls Bar (replaces random Shift Stairs!) */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-5 px-4 py-2.5 rounded-frame border border-gold/30 day-panel bg-[#0D1324]/85">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => goFloor(activeFloor - 1)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-frame border border-gold/35 day-panel bg-[#121A2E] text-gold-light hover:border-gold text-xs font-cinzel uppercase tracking-wider cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous Milestone</span>
            </button>
            <button
              type="button"
              onClick={() => goFloor(activeFloor + 1)}
              className="bevel-gold inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-frame text-xs font-cinzel font-bold uppercase tracking-wider cursor-pointer"
            >
              <span>Next Milestone</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <label className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-frame border border-gold/30 day-panel bg-[#121A2E] text-xs font-mono text-gold-pale">
              <Compass className="w-3.5 h-3.5 text-gold" />
              <select
                id="staircase-destination"
                name="destinationFloor"
                aria-label="Choose Destination Floor"
                value={activeFloor}
                onChange={(e) => goFloor(Number(e.target.value))}
                className="bg-transparent text-gold-pale focus:outline-none cursor-pointer"
              >
                {JOURNEY_FLOORS.map((f) => (
                  <option key={f.index} value={f.index} className="day-panel bg-[#0B1020] text-[#E8D6AC]">
                    {f.floorLabel} — {f.title}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-frame border border-gold/35 overflow-hidden">
              <button
                type="button"
                onClick={() => setCameraMode("overview")}
                className={`px-2.5 py-1.5 text-[10px] font-mono uppercase cursor-pointer ${
                  cameraMode === "overview"
                    ? "bg-gold text-[#1B1306] font-bold"
                    : "day-panel bg-[#121A2E] text-[var(--text-muted)] hover:text-gold-light"
                }`}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => setCameraMode("explore")}
                className={`px-2.5 py-1.5 text-[10px] font-mono uppercase cursor-pointer border-l border-gold/30 ${
                  cameraMode === "explore"
                    ? "bg-gold text-[#1B1306] font-bold"
                    : "day-panel bg-[#121A2E] text-[var(--text-muted)] hover:text-gold-light"
                }`}
              >
                Explore
              </button>
            </div>
            <button
              type="button"
              onClick={() => setSkipAnim((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-frame border text-[11px] font-mono uppercase cursor-pointer ${
                skipAnim
                  ? "border-candlelight bg-gold/20 text-candlelight"
                  : "border-gold/30 text-[var(--text-muted)] hover:border-gold"
              }`}
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>{skipAnim ? "Instant Jump" : "Skip Animation"}</span>
            </button>
            <button
              type="button"
              onClick={() => setResetSignal((s) => s + 1)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-frame border border-gold/30 text-[11px] font-mono uppercase text-[var(--text-muted)] hover:border-gold hover:text-gold-light cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Camera</span>
            </button>
            <Link
              href="/daily-prophet"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-frame border border-gold/45 day-panel bg-[#121A2E] text-[11px] font-cinzel uppercase tracking-wider text-gold-pale hover:border-candlelight cursor-pointer"
            >
              <Newspaper className="w-3.5 h-3.5 text-gold" />
              <span>The Daily Prophet</span>
            </Link>
            <button
              type="button"
              onClick={() => setExperienceMode("recruiter")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-frame border border-gold/45 day-burgundy day-inverse bg-house-burgundy/60 text-[11px] font-cinzel uppercase tracking-wider text-gold-pale hover:bg-house-burgundy cursor-pointer"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Recruiter View</span>
            </button>
          </div>
        </div>

        {/* Unified Cinematic Split (60% 3D Castle Atrium / 40% Contextual Mounted Wall Gallery) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 rounded-frame border-2 border-gold/45 day-panel bg-[#0A0E1B]/95 shadow-[0_30px_80px_rgba(0,0,0,0.75)] overflow-hidden">
          {/* LEFT / CENTER (60%): Immersive 3D Grand Staircase */}
          <div className="lg:col-span-7 relative border-b lg:border-b-0 lg:border-r border-gold/30 day-inset bg-[#080B12]">
            {useLightweight ? (
              /* Simplified vertical journey for Lightweight / Reduced Motion devices */
              <div className="p-6 sm:p-8 space-y-2.5 h-full flex flex-col justify-center">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold mb-2">
                  Lightweight Journey Navigator
                </p>
                {JOURNEY_FLOORS.map((f) => {
                  const isAct = f.index === activeFloor;
                  const isHl = magicResults?.floors.includes(f.index);
                  return (
                    <button
                      key={f.index}
                      type="button"
                      onClick={() => goFloor(f.index)}
                      className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-frame border text-left transition-colors cursor-pointer ${
                        isAct
                          ? "day-inverse border-candlelight bg-house-burgundy/85 text-[#FFEAAC]"
                          : isHl
                          ? "day-inverse border-gold/70 bg-hogwarts-navy/90 text-[#FFDEA4]"
                          : "border-gold/25 day-panel bg-[#101627] text-[var(--text-primary)] hover:border-gold/60"
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <span className="font-mono text-[11px] text-gold shrink-0">
                          {f.floorLabel}
                        </span>
                        <span className="font-cinzel text-xs font-bold uppercase tracking-wider truncate">
                          {f.title}
                        </span>
                      </span>
                      <span className="font-cormorant italic text-xs text-[var(--text-muted)] hidden sm:inline">
                        {f.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="relative">
                <DeferredScene className="h-[400px] sm:h-[480px] lg:h-[580px]">
                  <StaircaseScene
                    activeFloor={activeFloor}
                    cameraMode={cameraMode}
                    skipAnimation={skipAnim}
                    resetSignal={resetSignal}
                    highlightedFloors={magicResults?.floors || []}
                    onOpenCertificate={(thumbnail) => {
                      const certificate = featuredCerts.find(c => c.thumbnail === thumbnail);
                      if (certificate) onInspectCertificate?.(certificate);
                    }}
                    certificateThumbnails={featuredCerts.map((c) => c.thumbnail)}
                    onSelectFloor={goFloor}
                    onDoorStart={(href) => router.prefetch(href)}
                    onDoorActivate={(href) => router.push(href)}
                    onMovementStateChange={setIsMoving}
                  />
                </DeferredScene>
                {/* Subtle In-World Floor Status Plaque */}
                <div className="pointer-events-none absolute left-4 bottom-4 right-4 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-frame border border-gold/45 day-inset bg-[#080B12]/80 backdrop-blur-sm">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: currentFloor.accentHex,
                        boxShadow: `0 0 10px ${currentFloor.accentHex}`,
                      }}
                    />
                    <span className="font-cinzel text-xs font-bold tracking-[0.14em] uppercase text-gold-pale">
                      {currentFloor.floorLabel} — {currentFloor.title}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-gold-light">
                    {isMoving ? "Staircase Aligning..." : "Click any door to enter"}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT (40%): Same-Wall Mounted Contextual Showcase */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between staircase-floor-panel">
            <div>
              <div className="flex items-center justify-between gap-2 pb-3 mb-5 border-b border-gold/25">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-gold">
                    {currentFloor.floorLabel}
                  </span>
                  <h3 className="font-cinzel-dec text-xl sm:text-2xl font-bold text-gold-pale uppercase">
                    {currentFloor.title}
                  </h3>
                  <p className="font-cormorant italic text-base text-[var(--text-muted)]">
                    {currentFloor.subtitle}
                  </p>
                </div>
                <Link
                  href={currentFloor.sectionHref}
                  className="shrink-0 px-3 py-1.5 rounded-frame border border-gold/45 font-mono text-[10px] uppercase tracking-wider text-gold-light hover:bg-gold/10"
                >
                  Open Wing →
                </Link>
              </div>

              {/* Contextual Body per Floor */}
              {activeFloor === 0 && (
                <div className="space-y-4">
                  <p className="font-inter text-sm text-ui-secondary leading-relaxed">
                    {data.profile.aboutIntro}
                  </p>
                  <p className="font-cormorant italic text-base text-gold-light border-l-2 border-gold pl-3">
                    {data.profile.careerObjectives}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => goFloor(1)}
                      className="bevel-gold px-4 py-2 rounded-frame font-cinzel text-xs font-bold uppercase tracking-wider cursor-pointer"
                    >
                      Explore My Journey
                    </button>
                    <Link
                      href="/resume"
                      className="bevel-slate px-4 py-2 rounded-frame font-cinzel text-xs uppercase tracking-wider"
                    >
                      View Resume
                    </Link>
                  </div>
                </div>
              )}

              {activeFloor === 1 && (
                <div className="space-y-3">
                  {data.experiences
                    .filter((e) => e.type === "EDUCATION")
                    .map((edu) => (
                      <div key={edu.id} className="p-4 rounded-frame border border-gold/30 day-panel bg-[#0B1020]/80">
                        <div className="flex items-center gap-2 text-gold-light mb-1">
                          <GraduationCap className="w-4 h-4" />
                          <span className="font-mono text-[10px] uppercase">{edu.period}</span>
                        </div>
                        <h4 className="font-cinzel text-sm font-bold text-gold-pale">{edu.title}</h4>
                        <p className="text-xs text-[var(--text-muted)] mb-1">{edu.organization}</p>
                        <p className="text-xs text-ui-secondary">{edu.description}</p>
                      </div>
                    ))}
                </div>
              )}

              {activeFloor === 2 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-candlelight">
                    <Wand2 className="w-4 h-4" />
                    <span className="font-cinzel text-xs font-bold uppercase tracking-wider">
                      Follow My Magic — Click a Technology
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {MAGIC_TECH_TRACKS.map((tech) => (
                      <button
                        key={tech}
                        type="button"
                        onClick={() =>
                          setSelectedMagicTech((prev) => (prev === tech ? null : tech))
                        }
                        className={`px-3 py-1.5 rounded-frame font-mono text-xs border transition-colors cursor-pointer ${
                          selectedMagicTech === tech
                            ? "border-candlelight bg-gold text-[#1B1306] font-bold"
                            : "border-gold/35 day-panel bg-[#111829] text-gold-pale hover:border-gold"
                        }`}
                      >
                        {tech}
                      </button>
                    ))}
                  </div>
                  {magicResults ? (
                    <div className="p-4 rounded-frame border border-gold/35 day-panel bg-[#0B1020]/85 space-y-2.5 text-xs">
                      <p className="font-mono text-[10px] uppercase tracking-widest text-gold">
                        Evidence for {selectedMagicTech}
                      </p>
                      {magicResults.projects.length > 0 && (
                        <div>
                          <span className="text-gold-light font-semibold">Projects: </span>
                          {magicResults.projects.map((p, i) => (
                            <span key={p.id}>
                              <Link href={`/projects/${p.slug}`} className="underline hover:text-candlelight">
                                {p.title}
                              </Link>
                              {i < magicResults.projects.length - 1 ? ", " : ""}
                            </span>
                          ))}
                        </div>
                      )}
                      {magicResults.experiences.length > 0 && (
                        <div>
                          <span className="text-gold-light font-semibold">Experience: </span>
                          <span className="text-ui-secondary">
                            {magicResults.experiences.map((e) => e.organization).join(" • ")}
                          </span>
                        </div>
                      )}
                      {magicResults.certs.length > 0 && (
                        <div>
                          <span className="text-gold-light font-semibold">Certificates: </span>
                          <span className="text-ui-secondary">
                            {magicResults.certs.map((c) => c.title).join(" • ")}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="font-inter text-xs text-[var(--text-muted)]">
                      Select any technology above to illuminate connected floors in the 3D staircase and reveal real projects, internships, and certificates.
                    </p>
                  )}
                </div>
              )}

              {activeFloor === 3 && (
                <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {data.projects.map((p) => (
                    <div key={p.id} className="p-3.5 rounded-frame border border-gold/30 day-panel bg-[#0B1020]/80">
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <Link
                          href={`/projects/${p.slug}`}
                          className="font-cinzel text-xs font-bold text-gold-pale hover:text-candlelight"
                        >
                          {p.title}
                        </Link>
                        {p.githubUrl && (
                          <a
                            href={p.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${p.title} GitHub`}
                            className="text-gold hover:text-candlelight"
                          >
                            <Code2 className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                      <p className="text-xs text-[var(--text-muted)] line-clamp-2 mb-2">
                        {p.shortDescription}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {p.techStack.slice(0, 4).map((t) => (
                          <span key={t} className="px-1.5 py-0.5 rounded-sm day-panel bg-[#151D30] font-mono text-[9px] text-gold-light">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeFloor === 4 && (
                <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
                  {data.experiences
                    .filter((e) => e.type !== "EDUCATION")
                    .map((exp) => (
                      <div key={exp.id} className="p-3.5 rounded-frame border border-[#8BB4D9]/35 day-panel bg-[#0B1020]/80">
                        <span className="font-mono text-[10px] day-info text-[#8BB4D9]">{exp.period}</span>
                        <h4 className="font-cinzel text-xs font-bold text-gold-pale">{exp.title}</h4>
                        <p className="text-xs text-[var(--text-muted)] mb-1">{exp.organization}</p>
                        <p className="text-xs text-ui-secondary line-clamp-2">{exp.description}</p>
                      </div>
                    ))}
                </div>
              )}

              {activeFloor === 5 && currentCert && (
                <div className="space-y-3">
                  {/* Large Mounted Featured Certificate Frame */}
                  <button type="button" onClick={() => onInspectCertificate?.(currentCert)} aria-label={`Reveal certificate: ${currentCert.title}`} className="hogwarts-gilded-frame w-full p-2.5">
                    <div className="bg-[#0B0E17] p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={encodeURI(currentCert.thumbnail)}
                        alt={currentCert.title}
                        className="w-full h-44 object-contain bg-white/95 rounded-sm"
                      />
                    </div>
                  </button>
                  <div className="space-y-1">
                    <p className="font-cinzel text-xs font-bold text-gold-pale">{currentCert.title}</p>
                    <p className="font-mono text-[10px] text-[var(--text-muted)]">
                      {currentCert.issuer || "Issuer pending review"}
                      {currentCert.issueDate ? ` • ${currentCert.issueDate}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setCertIdx((i) => (i - 1 + featuredCerts.length) % featuredCerts.length)}
                      aria-label="Previous certificate"
                      className="p-2 rounded-frame border border-gold/35 text-gold-light hover:border-gold cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCertIdx((i) => (i + 1) % featuredCerts.length)}
                      aria-label="Next certificate"
                      className="p-2 rounded-frame border border-gold/35 text-gold-light hover:border-gold cursor-pointer"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                    {onInspectCertificate && (
                      <button
                        type="button"
                        onClick={() => onInspectCertificate(currentCert)}
                        className="bevel-gold px-3.5 py-2 rounded-frame font-cinzel text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                      >
                        View Certificate
                      </button>
                    )}
                    <Link
                      href="/achievements"
                      className="bevel-slate px-3 py-2 rounded-frame font-cinzel text-[10px] uppercase tracking-wider"
                    >
                      All {certificates.length} Certificates
                    </Link>
                  </div>
                </div>
              )}

              {activeFloor === 6 && (
                <div className="space-y-3 text-xs text-ui-secondary">
                  <div className="p-4 rounded-frame border border-magical-purple/45 day-panel bg-[#141428]/80 space-y-2">
                    <p className="font-cinzel text-xs font-bold uppercase text-gold-pale flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-magical-purple" />
                      Current Focus &amp; Career Goals
                    </p>
                    <p className="leading-relaxed">{data.profile.careerObjectives}</p>
                    <p className="text-[var(--text-muted)] leading-relaxed">
                      <strong className="text-gold-light">Interests:</strong> {data.profile.technicalInterests}
                    </p>
                  </div>
                </div>
              )}

              {activeFloor === 7 && (
                <div className="space-y-3">
                  <a
                    href={`mailto:${data.profile.contactEmail}`}
                    className="flex items-center gap-2.5 p-3 rounded-frame border border-gold/30 day-panel bg-[#0B1020]/80 text-xs text-gold-pale hover:border-gold"
                  >
                    <Mail className="w-4 h-4 text-gold" />
                    <span>{data.profile.contactEmail}</span>
                  </a>
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={data.profile.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bevel-slate flex items-center justify-center gap-1.5 py-2.5 rounded-frame font-cinzel text-[11px] uppercase"
                    >
                      <Code2 className="w-3.5 h-3.5" /> GitHub
                    </a>
                    <a
                      href={data.profile.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bevel-slate flex items-center justify-center gap-1.5 py-2.5 rounded-frame font-cinzel text-[11px] uppercase"
                    >
                      <ExternalLink className="w-3.5 h-3.5" /> LinkedIn
                    </a>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href="/Hari_Sharma_Resume.pdf"
                      download="Hari_Sharma_Resume.pdf"
                      className="bevel-gold flex items-center justify-center gap-1.5 py-2.5 rounded-frame font-cinzel text-[11px] font-bold uppercase"
                    >
                      <FileText className="w-3.5 h-3.5" /> Resume PDF
                    </a>
                    <Link
                      href="/contact"
                      className="flex items-center justify-center gap-1.5 py-2.5 rounded-frame day-inverse bg-house-burgundy border border-gold/50 text-gold-pale font-cinzel text-[11px] font-bold uppercase hover:brightness-110"
                    >
                      <Award className="w-3.5 h-3.5" /> Hire Me
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Floor Dots along bottom (24x24px minimum accessible touch targets) */}
            <div className="mt-6 pt-4 border-t border-gold/20 flex items-center justify-between gap-2">
              <div className="flex items-center gap-0.5">
                {JOURNEY_FLOORS.map((f) => (
                  <button
                    key={f.index}
                    type="button"
                    onClick={() => goFloor(f.index)}
                    title={`${f.floorLabel}: ${f.title}`}
                    aria-label={`Go to ${f.floorLabel}: ${f.title}`}
                    className="group min-w-[24px] h-6 flex items-center justify-center cursor-pointer rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-candlelight"
                  >
                    <span
                      className={`h-2 rounded-full transition-all block ${
                        f.index === activeFloor
                          ? "w-5 bg-candlelight shadow-[0_0_8px_#F6D28B]"
                          : magicResults?.floors.includes(f.index)
                          ? "w-3 bg-gold"
                          : "w-2 bg-gold/35 group-hover:bg-gold/75"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="font-mono text-[10px] text-[var(--text-muted)]">
                {activeFloor + 1} / {JOURNEY_FLOORS.length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
