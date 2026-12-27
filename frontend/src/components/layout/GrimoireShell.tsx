"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useGrimoire } from "@/context/GrimoireContext";
import { trackPageVisit } from "@/lib/api";
import { clearDoorArrival, peekDoorArrival } from "@/lib/doorTransition";
import { HogwartsLetterIntro } from "@/components/effects/HogwartsLetterIntro";
import { MagicWandCursor } from "@/components/effects/MagicWandCursor";
import { AmbientAudioEngine } from "@/components/effects/AmbientAudioEngine";
import { MarauderNavbar } from "@/components/layout/MarauderNavbar";
import { GrimoireFooter } from "@/components/layout/GrimoireFooter";
import { SecretChamberModal } from "@/components/layout/SecretChamberModal";
import { MagicalAtmosphere } from "@/components/effects/MagicalAtmosphere";
import { GrandStaircaseDrawer } from "@/components/three/MovingStaircases";
import { EnchantedMap } from "@/components/layout/EnchantedMap";

export function GrimoireShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { experienceMode, recruiterMode } = useGrimoire();
  const [doorArrival, setDoorArrival] = useState<{ active: boolean; fading: boolean; title: string }>(() => {
    const info = peekDoorArrival();
    return { active: info.arriving, fading: false, title: info.title };
  });

  useEffect(() => {
    trackPageVisit(pathname || "/");
  }, [pathname]);

  useEffect(() => {
    if (!doorArrival.active) return;
    const raf = requestAnimationFrame(() => {
      clearDoorArrival();
      setDoorArrival((prev) => ({ ...prev, fading: true }));
    });
    const timer = setTimeout(() => {
      setDoorArrival({ active: false, fading: false, title: "" });
    }, 620);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [doorArrival.active]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)] relative">
      {doorArrival.active && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[9995] flex items-center justify-center transition-opacity duration-500 ease-out"
          style={{
            opacity: doorArrival.fading ? 0 : 1,
            background:
              "radial-gradient(circle at 50% 50%, #FFF7DB 0%, #F4CE7C 30%, #8A5D20 68%, #10101C 100%)",
          }}
        >
          {doorArrival.title && (
            <span className="font-magical text-2xl sm:text-4xl tracking-[0.08em] text-[#3B1722] uppercase drop-shadow-[0_1px_12px_rgba(255,247,219,0.9)]">
              Entering {doorArrival.title}...
            </span>
          )}
        </div>
      )}
      {!recruiterMode && <HogwartsLetterIntro />}
      {experienceMode === "immersive" && <MagicalAtmosphere />}
      {experienceMode === "immersive" && <MagicWandCursor />}
      <AmbientAudioEngine />
      <MarauderNavbar />
      <main
        key={pathname}
        className={`flex-1 relative z-10 ${recruiterMode ? "" : "animate-page-reveal"}`}
      >
        {children}
      </main>
      <GrimoireFooter />
      <EnchantedMap />
      <GrandStaircaseDrawer />
      <SecretChamberModal />
    </div>
  );
}
