"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Code2, Download, ExternalLink, Mail, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { useGrimoire } from "@/context/GrimoireContext";
import { DISCIPLINE_META, type DisciplineCategory, type PublicPortfolioData } from "@/types/portfolio";

const RESUME_PDF_URL = "/Hari_Sharma_Resume.pdf";

const CATEGORY_ORDER: DisciplineCategory[] = [
  "PROGRAMMING_LANGUAGES",
  "BACKEND",
  "FRONTEND",
  "DATABASES",
  "CLOUD_DEVOPS",
  "DEV_TOOLS",
];

export function RecruiterExecutiveView({ data }: { data: PublicPortfolioData }) {
  const router = useRouter();
  const { setRecruiterMode } = useGrimoire();
  const { profile, projects, skills, experiences, achievements } = data;

  const handleExit = () => {
    setRecruiterMode(false);
    router.push("/");
  };

  return (
    <div className="min-h-screen day-inset bg-[#0D121B] text-ui-body font-inter">
      {/* Clean Sticky Executive Top Bar (single-line, zero crowding) */}
      <header className="sticky top-0 z-40 border-b border-gold/25 day-inset bg-[#0D121B]/95 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-cinzel text-sm font-bold tracking-[0.14em] uppercase text-gold-light whitespace-nowrap">
              {profile.fullName}
            </span>
            <span className="hidden lg:inline text-xs text-ui-muted truncate">
              {profile.title}
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-5 text-xs text-ui-secondary">
            <a href="#summary" className="hover:text-gold-light">Summary</a>
            <a href="#skills" className="hover:text-gold-light">Skills</a>
            <a href="#experience" className="hover:text-gold-light">Experience</a>
            <a href="#projects" className="hover:text-gold-light">Projects</a>
            <a href="#certifications" className="hover:text-gold-light">Certifications</a>
            <a href="#contact" className="hover:text-gold-light">Contact</a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href={RESUME_PDF_URL}
              download={data.activeResume?.originalFilename || "Hari_Sharma_Resume.pdf"}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-frame bg-gold text-[#1B1306] font-semibold text-xs whitespace-nowrap hover:bg-gold-light"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Resume PDF</span>
            </a>
            <button
              type="button"
              onClick={handleExit}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-frame border border-gold/45 text-gold-light text-xs whitespace-nowrap hover:bg-gold/10 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Exit to Grimoire</span>
              <span className="sm:hidden">Grimoire</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Single-Column Executive Layout */}
      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-12 space-y-12">
        {/* Availability & Contact Header */}
        <section className="border-b border-gold/20 pb-8">
          <div className="flex flex-wrap items-center gap-4 mb-4">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-frame border border-emerald-500/40 day-success bg-emerald-950/50 font-mono text-[11px] text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              {profile.availableForHire ? "Available for Opportunities" : "Currently Engaged"}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-ui-muted">
              <MapPin className="w-3.5 h-3.5 text-gold" />
              {profile.location}
            </span>
          </div>

          <h1 className="font-cinzel text-3xl sm:text-4xl font-bold tracking-[0.08em] text-gold-pale uppercase mb-2">
            {profile.fullName}
          </h1>
          <p className="text-lg text-gold-light font-medium mb-5">{profile.title}</p>

          <div className="flex flex-wrap items-center gap-5 text-xs font-mono text-ui-secondary">
            <a href={`mailto:${profile.contactEmail}`} className="inline-flex items-center gap-1.5 hover:text-gold-light">
              <Mail className="w-3.5 h-3.5 text-gold" />
              {profile.contactEmail}
            </a>
            <a href={profile.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-gold-light">
              <Code2 className="w-3.5 h-3.5 text-gold" />
              GitHub
            </a>
            <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-gold-light">
              <ExternalLink className="w-3.5 h-3.5 text-gold" />
              LinkedIn
            </a>
          </div>
        </section>

        {/* 01 / Executive Summary */}
        <section id="summary">
          <h2 className="font-mono text-xs tracking-[0.22em] uppercase text-gold mb-3">
            01 / Executive Summary
          </h2>
          <div className="rounded-frame border border-gold/25 day-panel bg-[#141A26] p-6 space-y-2 text-sm text-ui-secondary leading-relaxed">
            <p>{profile.heroDescription}</p>
            <p className="text-ui-secondary">{profile.aboutIntro}</p>
          </div>
        </section>

        {/* 02 / Technical Skills */}
        <section id="skills">
          <h2 className="font-mono text-xs tracking-[0.22em] uppercase text-gold mb-4">
            02 / Technical Skills
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CATEGORY_ORDER.map((cat) => {
              const items = skills.filter((s) => s.category === cat);
              if (items.length === 0) return null;
              return (
                <div key={cat} className="rounded-frame border border-gold/20 day-panel bg-[#141A26] p-4">
                  <h3 className="font-mono text-[11px] uppercase tracking-wider text-gold-light mb-3">
                    {DISCIPLINE_META[cat].professional}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {items.map((skill) => (
                      <span
                        key={skill.id}
                        className="px-2.5 py-1 rounded-frame border border-stone-700 day-inset bg-[#0D121B] font-mono text-[11px] text-ui-secondary"
                      >
                        {skill.name}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 03 / Experience & Education */}
        <section id="experience">
          <h2 className="font-mono text-xs tracking-[0.22em] uppercase text-gold mb-4">
            03 / Experience &amp; Education
          </h2>
          <div className="space-y-4">
            {experiences.map((exp) => (
              <div key={exp.id} className="rounded-frame border border-gold/20 day-panel bg-[#141A26] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <h3 className="font-semibold text-base text-ui-white">{exp.title}</h3>
                  <span className="font-mono text-xs px-2.5 py-0.5 rounded-frame day-inset bg-[#0D121B] border border-gold/25 text-gold-light">
                    {exp.period}
                  </span>
                </div>
                <p className="text-xs text-gold mb-2">{exp.organization}</p>
                <p className="text-sm text-ui-secondary mb-2">{exp.description}</p>
                {exp.highlights.length > 0 && (
                  <ul className="list-disc list-inside space-y-1 text-xs text-ui-muted">
                    {exp.highlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 04 / Featured Projects */}
        <section id="projects">
          <h2 className="font-mono text-xs tracking-[0.22em] uppercase text-gold mb-4">
            04 / Featured Projects
          </h2>
          <div className="space-y-4">
            {projects.map((p) => (
              <div key={p.id} className="rounded-frame border border-gold/20 day-panel bg-[#141A26] p-5">
                <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-gold">
                      {p.category.replace("_", " ")} • {p.status.replace("_", " ")}
                    </span>
                    <h3 className="font-semibold text-lg text-ui-white">{p.title}</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/projects/${p.slug}`}
                      className="px-3 py-1.5 rounded-frame border border-gold/35 text-xs text-gold-light hover:bg-gold/10"
                    >
                      Case Study
                    </Link>
                    {p.githubUrl && (
                      <a
                        href={p.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-frame border border-stone-700 text-xs text-ui-secondary hover:border-gold"
                      >
                        GitHub
                      </a>
                    )}
                    {p.liveDemoUrl && (
                      <a
                        href={p.liveDemoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-frame border border-stone-700 text-xs text-ui-secondary hover:border-gold"
                      >
                        Live Demo
                      </a>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-ui-secondary mb-3">
                  <div>
                    <span className="block font-mono text-[10px] uppercase text-ui-muted mb-1">
                      Problem
                    </span>
                    <p>{p.problemStatement}</p>
                  </div>
                  <div>
                    <span className="block font-mono text-[10px] uppercase text-ui-muted mb-1">
                      Solution &amp; Architecture
                    </span>
                    <p>{p.solutionOverview}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {p.techStack.map((t) => (
                    <span
                      key={t}
                      className="px-2 py-0.5 rounded-frame day-inset bg-[#0D121B] border border-stone-700 font-mono text-[10px] text-ui-secondary"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 05 / Verified Certifications & Honors */}
        <section id="certifications">
          <h2 className="font-mono text-xs tracking-[0.22em] uppercase text-gold mb-4">
            05 / Certifications &amp; Honors
          </h2>
          <div className="divide-y divide-gold/15 rounded-frame border border-gold/20 day-panel bg-[#141A26]">
            {achievements.map((a) => (
              <div key={a.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="w-4 h-4 text-gold mt-0.5 shrink-0" />
                  <div>
                    <h3 className="text-sm font-semibold text-ui-white">
                      {a.certificateImageUrl || a.verificationUrl ? (
                        <a href={a.certificateImageUrl || a.verificationUrl || undefined} target="_blank" rel="noopener noreferrer" className="underline decoration-gold/50 underline-offset-4">{a.title}</a>
                      ) : a.title}
                    </h3>
                    <p className="text-xs text-ui-muted">
                      {a.issuer} • {a.issueDate}
                      {a.credentialId ? ` • ID: ${a.credentialId}` : ""}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[11px] text-gold-light uppercase">
                  {a.category}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* 06 / Direct Contact & Resume */}
        <section
          id="contact"
          className="rounded-frame border border-gold/35 day-panel bg-[#141A26] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6"
        >
          <div>
            <p className="font-mono text-xs tracking-[0.2em] uppercase text-gold mb-1">
              06 / Direct Contact &amp; Resume
            </p>
            <h2 className="text-xl font-semibold text-ui-white mb-2">
              Ready for technical interviews &amp; architecture discussions.
            </h2>
            <p className="text-sm text-ui-secondary">
              Reach out via{" "}
              <a href={`mailto:${profile.contactEmail}`} className="text-gold-light underline">
                {profile.contactEmail}
              </a>{" "}
              or send a message directly on the{" "}
              <Link href="/contact" className="text-gold-light underline">
                Contact page
              </Link>
              .
            </p>
          </div>
          <a
            href={RESUME_PDF_URL}
            download={data.activeResume?.originalFilename || "Hari_Sharma_Resume.pdf"}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-frame bg-gold text-[#1B1306] font-semibold text-xs uppercase tracking-wider hover:bg-gold-light"
          >
            <Download className="w-4 h-4" />
            <span>Download Resume PDF</span>
          </a>
        </section>
      </main>
    </div>
  );
}
