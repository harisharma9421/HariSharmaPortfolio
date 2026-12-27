"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, ChevronLeft, ChevronRight, Feather } from "lucide-react";
import type { Certificate, Experience, Project } from "@/types/portfolio";

export function MagicalNewspaper({ projects, certificates, experiences, onInspectCertificate }: {
  projects: Project[];
  certificates: Certificate[];
  experiences: Experience[];
  onInspectCertificate: (certificate: Certificate) => void;
}) {
  const [edition, setEdition] = useState(0);
  const project = projects[edition % projects.length];
  const clippings = certificates.filter(c => c.issueDate)
    .sort((a, b) => (b.issueDate || "").localeCompare(a.issueDate || "")).slice(0, 3);
  const memory = experiences.find(e => e.type !== "EDUCATION");
  return (
    <section aria-labelledby="dispatch-heading" className="day-inset bg-[#100d12] py-16 px-4 sm:py-24">
      <div className="parchment-surface mx-auto max-w-6xl border-double border-4 border-[#866a42] p-5 text-parchment-ink shadow-2xl sm:p-10">
        <header className="border-y-4 border-double border-[#614b35] py-4 text-center">
          <div className="flex justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-house-burgundy">
            <span>Hogsmeade evening post</span><span>Owl edition {edition + 1}</span>
          </div>
          <h2 id="dispatch-heading" className="my-2 font-cinzel-dec text-3xl font-bold sm:text-5xl">The Developer&apos;s Dispatch</h2>
          <p className="font-cormorant text-lg italic">From the Restricted Section, the examination hall and the Pensieve</p>
        </header>
        <div className="grid gap-8 pt-6 md:grid-cols-[1.35fr_1fr]">
          {project && <article>
            <div className="flex items-center gap-2 text-house-burgundy"><Feather size={15}/><span className="font-mono text-xs uppercase tracking-widest">From the Restricted Section</span></div>
            <h3 className="my-3 font-cinzel text-3xl font-bold">{project.title}</h3>
            <p className="font-cormorant text-xl leading-snug">{project.shortDescription}</p>
            <div className="my-5 border-l-4 border-gold day-inverse bg-[#352027] p-5 text-[#f3e4c9]">
              <h4 className="mb-2 font-cinzel text-sm text-candlelight">Inside the spellwork</h4>
              <p className="text-sm leading-relaxed">{project.architectureNotes || project.solutionOverview}</p>
            </div>
            <Link href={`/projects/${project.slug}`} className="inline-flex items-center gap-2 font-bold text-house-burgundy underline"><BookOpen size={16}/> Read the case study</Link>
            {projects.length > 1 && <nav aria-label="Dispatch editions" className="mt-6 flex justify-between border-t border-parchment-ink/30 pt-3 text-sm">
              <button onClick={() => setEdition((edition + projects.length - 1) % projects.length)} className="inline-flex items-center"><ChevronLeft size={16}/> Previous edition</button>
              <button onClick={() => setEdition((edition + 1) % projects.length)} className="inline-flex items-center">Next edition <ChevronRight size={16}/></button>
            </nav>}
          </article>}
          <aside className="space-y-5 md:border-l md:border-parchment-ink/30 md:pl-7">
            <h3 className="border-b border-parchment-ink/40 pb-2 font-cinzel text-xl font-bold">Examination register</h3>
            {clippings.map(c => <button key={c.id} onClick={() => onInspectCertificate(c)} className="group flex w-full items-center gap-3 text-left">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.thumbnail} alt="" width={72} height={52} loading="lazy" className="h-12 w-[72px] border border-parchment-ink/30 bg-white object-contain"/>
              <span className="flex-1"><strong className="block font-cinzel text-sm group-hover:underline">{c.title}</strong><small>{c.issuer} ? {c.issueDate}</small></span><ArrowUpRight size={16}/>
            </button>)}
            {memory && <div className="border-t-2 border-double border-parchment-ink/40 pt-3">
              <p className="font-mono text-[10px] uppercase tracking-widest text-house-burgundy">A memory from the Pensieve</p>
              <Link href="/experience" className="my-1 inline-flex items-center gap-1 font-cinzel font-bold hover:underline">{memory.title}<ArrowUpRight size={16}/></Link>
              <p className="font-cormorant text-lg">{memory.organization} ? {memory.period}</p>
            </div>}
          </aside>
        </div>
      </div>
    </section>
  );
}
