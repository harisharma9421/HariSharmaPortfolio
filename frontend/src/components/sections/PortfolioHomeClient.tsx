"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { useGrimoire } from "@/context/GrimoireContext";
import certificateManifest from "@/data/certificates.json";
import type { Certificate, PublicPortfolioData } from "@/types/portfolio";
import { GrimoireShell } from "@/components/layout/GrimoireShell";
import { HeroCastleScene } from "@/components/sections/HeroCastleScene";

// Code-split below-the-fold sections while preserving SSR HTML for instant SEO & low TBT
const GrandStaircase = dynamic(() =>
  import("@/components/three/GrandStaircase").then((m) => m.GrandStaircase)
);
const AboutSection = dynamic(() =>
  import("@/components/sections/AboutSection").then((m) => m.AboutSection)
);
const ProjectsSection = dynamic(() =>
  import("@/components/sections/ProjectsSection").then((m) => m.ProjectsSection)
);
const SkillsSection = dynamic(() =>
  import("@/components/sections/SkillsSection").then((m) => m.SkillsSection)
);
const ExperienceSection = dynamic(() =>
  import("@/components/sections/ExperienceSection").then((m) => m.ExperienceSection)
);
const LivingGallery = dynamic(() =>
  import("@/components/certificates/LivingGallery").then((m) => m.LivingGallery)
);
const MagicalNewspaper = dynamic(() =>
  import("@/components/sections/MagicalNewspaper").then((m) => m.MagicalNewspaper)
);
const ResumeSection = dynamic(() =>
  import("@/components/sections/ResumeSection").then((m) => m.ResumeSection)
);
const ContactSection = dynamic(() =>
  import("@/components/sections/ContactSection").then((m) => m.ContactSection)
);
const RecruiterExecutiveView = dynamic(() =>
  import("@/components/sections/RecruiterExecutiveView").then((m) => m.RecruiterExecutiveView)
);

const CERTIFICATES = certificateManifest.certificates as Certificate[];

export function PortfolioHomeClient({ data }: { data: PublicPortfolioData }) {
  const { recruiterMode } = useGrimoire();
  const [selectedCert, setSelectedCert] = useState<Certificate | null>(null);

  if (recruiterMode) {
    return <RecruiterExecutiveView data={data} />;
  }

  return (
    <GrimoireShell>
      <HeroCastleScene profile={data.profile} />
      <GrandStaircase
        data={data}
        certificates={CERTIFICATES}
        onInspectCertificate={setSelectedCert}
      />
      <AboutSection profile={data.profile} />
      <ProjectsSection projects={data.projects} />
      <SkillsSection skills={data.skills} />
      <ExperienceSection experiences={data.experiences} />
      <LivingGallery
        certificates={CERTIFICATES}
        limit={4}
        externalSelected={selectedCert}
        onClearExternal={() => setSelectedCert(null)}
      />
      <MagicalNewspaper
        onInspectCertificate={setSelectedCert}
        projects={data.projects}
        certificates={CERTIFICATES}
        experiences={data.experiences}
      />
      <ResumeSection resume={data.activeResume} profile={data.profile} />
      <ContactSection profile={data.profile} />
    </GrimoireShell>
  );
}
