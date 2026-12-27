import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Code2, ExternalLink } from "lucide-react";
import { getPortfolioData, getProjectData } from "@/lib/serverPortfolio";
import { resolveBackendAssetUrl } from "@/lib/api";
import { GrimoireShell } from "@/components/layout/GrimoireShell";
import { CornerFlourishes } from "@/components/ui/OrnamentalFrame";

export async function generateStaticParams() {
  const data = await getPortfolioData();
  return data.projects.map((p) => ({ slug: p.slug }));
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectData(slug);

  if (!project) {
    notFound();
  }

  return (
    <GrimoireShell>
      <div className="py-14 sm:py-20 px-4 sm:px-6 bg-[var(--bg-canvas)]">
        <div className="mx-auto max-w-6xl">
          {/* Header & Context Above the Open Book */}
          <div className="mb-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 font-cinzel text-xs tracking-[0.18em] uppercase text-gold hover:text-gold-pale mb-4"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to The Restricted Section</span>
              </Link>

              <div className="flex flex-wrap items-center gap-2.5 mb-2">
                <span className="px-2.5 py-0.5 rounded-frame border border-gold/45 day-inverse bg-house-gryffindor text-gold-pale font-mono text-[10px] tracking-widest uppercase">
                  {project.status.replace("_", " ")} • {project.category.replace("_", " ")}
                </span>
              </div>

              <h1 className="font-cinzel-dec text-3xl sm:text-5xl font-bold gold-engraved uppercase tracking-wide mb-3">
                {project.title}
              </h1>

              <p className="font-mono text-xs text-[var(--text-muted)] tracking-wider uppercase">
                Role: {project.roleLabel || "Full Stack Java Engineer"} | Timeline:{" "}
                {project.timelineLabel || "2025"} | Status: {project.status.replace("_", " ")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              {project.githubUrl ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bevel-slate inline-flex items-center gap-2 px-5 py-2.5 rounded-frame font-cinzel text-xs tracking-[0.16em] uppercase"
                >
                  <Code2 className="w-4 h-4" />
                  <span>GitHub Repository</span>
                </a>
              ) : (
                <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-frame border border-gold/25 font-mono text-xs text-[var(--text-muted)]">
                  <Code2 className="w-4 h-4 text-gold/60" />
                  <span>Source Private / Upon Request</span>
                </span>
              )}

              {project.liveDemoUrl && (
                <a
                  href={project.liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bevel-gold inline-flex items-center gap-2 px-5 py-2.5 rounded-frame font-cinzel text-xs font-bold tracking-[0.16em] uppercase"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Live Demo</span>
                </a>
              )}
            </div>
          </div>

          {/* Open Double-Page Antique Spellbook Spread (Folio XIV & XV) */}
          <div className="rounded-frame border-4 border-[#20160E] bg-[#140E0A] p-2 sm:p-4 shadow-[0_30px_80px_rgba(0,0,0,0.75)]">
            <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#8F6E2E]/40 parchment-surface">
              {/* Left Page — Folio XIV */}
              <article className="relative p-6 sm:p-10 text-parchment-ink">
                <CornerFlourishes />
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.22em] uppercase text-parchment-ink/55 border-b border-parchment-ink/15 pb-3 mb-7">
                  <span>{project.title} — Architecture</span>
                  <span>Folio XIV</span>
                </div>

                <section className="mb-7">
                  <h2 className="font-cinzel text-sm font-bold tracking-[0.18em] uppercase text-house-gryffindor mb-3">
                    I. Problem Statement
                  </h2>
                  <p className="font-inter text-sm leading-relaxed text-parchment-ink/90">
                    <span className="float-left font-cinzel-dec text-4xl font-bold leading-[0.9] pr-2.5 pt-1 text-house-gryffindor">
                      {project.problemStatement.charAt(0)}
                    </span>
                    {project.problemStatement.slice(1)}
                  </p>
                </section>

                <section className="mb-7">
                  <h2 className="font-cinzel text-sm font-bold tracking-[0.18em] uppercase text-house-gryffindor mb-2.5">
                    II. Solution Overview
                  </h2>
                  <p className="font-inter text-sm leading-relaxed text-parchment-ink/90">
                    {project.solutionOverview}
                  </p>
                </section>

                {project.features.length > 0 && (
                  <section className="mb-7">
                    <h2 className="font-cinzel text-sm font-bold tracking-[0.18em] uppercase text-house-gryffindor mb-3">
                      III. Key Grimoire Capabilities
                    </h2>
                    <ul className="space-y-2 font-inter text-sm text-parchment-ink/90">
                      {project.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-2.5">
                          <span className="text-[#8F6E2E] mt-0.5" aria-hidden="true">
                            ◆
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {project.architectureNotes && (
                  <section>
                    <h2 className="font-cinzel text-sm font-bold tracking-[0.18em] uppercase text-house-gryffindor mb-3">
                      IV. Arcane System Schematic
                    </h2>
                    <div className="rounded-frame border border-gold bg-chamber p-5 text-gold-pale">
                      <p className="font-mono text-xs leading-relaxed day-info text-[#D4E3FF]">
                        {project.architectureNotes}
                      </p>
                    </div>
                  </section>
                )}
              </article>

              {/* Right Page — Folio XV */}
              <article className="relative p-6 sm:p-10 text-parchment-ink">
                <CornerFlourishes />
                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.22em] uppercase text-parchment-ink/55 border-b border-parchment-ink/15 pb-3 mb-7">
                  <span>Folio XV</span>
                  <span>Engineering &amp; Outcomes</span>
                </div>

                {project.engineeringDecisions && (
                  <section className="mb-7">
                    <h2 className="font-cinzel text-sm font-bold tracking-[0.18em] uppercase text-house-gryffindor mb-2.5">
                      V. Engineering Decisions
                    </h2>
                    <div className="border-l-2 border-[#8F6E2E] pl-4 font-inter text-sm leading-relaxed text-parchment-ink/90">
                      {project.engineeringDecisions}
                    </div>
                  </section>
                )}

                <section className="mb-7">
                  <h2 className="font-cinzel text-sm font-bold tracking-[0.18em] uppercase text-house-gryffindor mb-3">
                    VI. Alchemical Tech Stack
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-3 py-1 rounded-frame border border-parchment-ink/25 bg-parchment-ink/5 font-mono text-xs font-medium text-parchment-ink"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </section>

                {project.metrics.length > 0 && (
                  <section className="mb-7">
                    <h2 className="font-cinzel text-sm font-bold tracking-[0.18em] uppercase text-house-gryffindor mb-3">
                      VII. Engineering Highlights
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {project.metrics.map((m, i) => (
                        <div
                          key={i}
                          className="rounded-frame border border-parchment-ink/20 bg-parchment-ink/5 p-3 text-center font-mono text-xs font-semibold text-house-gryffindor"
                        >
                          {m}
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                <section>
                  <h2 className="font-cinzel text-sm font-bold tracking-[0.18em] uppercase text-house-gryffindor mb-3">
                    VIII. Illuminated Plates
                  </h2>
                  {project.screenshots.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {project.screenshots.map((shot, i) => (
                        <div
                          key={i}
                          className="rounded-frame border-2 border-[#8F6E2E]/60 overflow-hidden day-canvas bg-midnight"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={resolveBackendAssetUrl(shot)}
                            alt={`${project.title} screenshot ${i + 1}`}
                            className="w-full h-36 object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="rounded-frame border border-dashed border-parchment-ink/30 p-5 text-center font-cormorant italic text-base text-parchment-ink/70">
                      Screenshots can be uploaded and managed in The Room of Requirement.
                    </div>
                  )}
                </section>
              </article>
            </div>
          </div>
        </div>
      </div>
    </GrimoireShell>
  );
}
