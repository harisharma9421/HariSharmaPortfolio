"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  Compass,
  Github,
  Menu,
  Moon,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  Wand2,
  X,
} from "lucide-react";
import { useGrimoire } from "@/context/GrimoireContext";
import { CornerFlourishes } from "@/components/ui/OrnamentalFrame";

const NAV_ITEMS: {
  label: string;
  href: string;
  anchor: string;
  tooltip?: string;
  showIcon?: boolean;
}[] = [
  { label: "Home", href: "/", anchor: "#home" },
  { label: "About", href: "/about", anchor: "#about" },
  { label: "Projects", href: "/projects", anchor: "#projects" },
  { label: "Skills", href: "/skills", anchor: "#skills" },
  { label: "Experience", href: "/experience", anchor: "#experience" },
  { label: "Achievements", href: "/achievements", anchor: "#achievements" },
  {
    label: "GitHub",
    href: "/daily-prophet",
    anchor: "#daily-prophet",
    tooltip: "The Daily Prophet — Live GitHub Activity & Developer Chronicles",
    showIcon: true,
  },
  { label: "Resume", href: "/resume", anchor: "#resume" },
  { label: "Contact", href: "/contact", anchor: "#contact" },
];

export function MarauderNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    lighting,
    toggleLighting,
    experienceMode,
    setExperienceMode,
    recruiterMode,
    toggleRecruiterMode,
    wandEnabled,
    toggleWand,
    audioEnabled,
    toggleAudio,
    setStaircaseOpen,
  } = useGrimoire();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(href + "/");
  };

  const handleRecruiterToggle = () => {
    if (!recruiterMode) {
      toggleRecruiterMode();
      router.push("/recruiter");
    } else {
      toggleRecruiterMode();
      if (pathname === "/recruiter") {
        router.push("/");
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-gold/30 bg-[var(--bg-canvas)] transition-colors">
      <div className="mx-auto max-w-[1560px] px-3 sm:px-5 xl:px-4 2xl:px-6 h-16 flex items-center justify-between gap-2 2xl:gap-3">
        {/* Brand */}
        <Link
          href="/"
          className="shrink-0 flex items-center gap-2 group whitespace-nowrap"
          aria-label="The Developer's Grimoire Home"
        >
          <span className="shrink-0 w-7 h-7 rounded-frame border border-gold/50 bg-gold/10 flex items-center justify-center text-gold group-hover:bg-gold/20 transition-colors">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <span
            className={`whitespace-nowrap font-cinzel-dec text-[11px] sm:text-xs xl:text-[11.5px] 2xl:text-sm font-bold tracking-[0.07em] 2xl:tracking-[0.12em] uppercase ${
              lighting === "lumos" ? "text-[#4D3208]" : "text-gold-light"
            }`}
          >
            <span className="hidden sm:inline">The Developer&apos;s </span>Grimoire
          </span>
        </Link>

        {/* Desktop Marauder's Map Links */}
        <nav
          aria-label="Marauder's Map Navigation"
          className="hidden xl:flex items-center gap-0.5 2xl:gap-1"
        >
          {NAV_ITEMS.map((item, idx) => {
            const active = isActive(item.href);
            return (
              <React.Fragment key={item.href}>
                <Link
                  href={item.href}
                  prefetch={true}
                  title={item.tooltip}
                  aria-label={item.tooltip ? `${item.label} — ${item.tooltip}` : item.label}
                  className={`relative inline-flex items-center gap-1 px-1 2xl:px-1.5 py-1.5 font-cinzel text-[9.5px] 2xl:text-[10.5px] tracking-[0.06em] 2xl:tracking-[0.1em] uppercase whitespace-nowrap transition-all ${
                    active
                      ? lighting === "lumos"
                        ? "text-[#4D3208] font-bold"
                        : "text-gold-light font-semibold"
                      : lighting === "lumos"
                      ? "text-[#3A2A1A] hover:text-[#4D3208]"
                      : "text-[var(--text-primary)]/80 hover:text-gold-light hover:drop-shadow-[0_0_8px_rgba(244,201,120,0.45)]"
                  }`}
                >
                  {item.showIcon && (
                    <Github className="w-3 h-3 shrink-0" aria-hidden="true" />
                  )}
                  <span>{item.label}</span>
                  {active && (
                    <>
                      <span
                        className="absolute left-1/2 -top-1 -translate-x-1/2 w-1 h-1 rounded-full bg-candlelight shadow-[0_0_8px_rgba(244,201,120,0.9)]"
                        aria-hidden="true"
                      />
                      <motion.span
                        layoutId="marauder-active-underline"
                        className="absolute left-1 right-1 -bottom-0.5 h-[2px] bg-gradient-to-r from-transparent via-candlelight to-transparent"
                      />
                    </>
                  )}
                </Link>
                {idx < NAV_ITEMS.length - 1 && (
                  <span className="hidden min-[1536px]:inline text-gold/45 text-[7px] select-none" aria-hidden="true">
                    ◆
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {/* Compact Utility Controls */}
        <div className="flex items-center gap-1 2xl:gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setStaircaseOpen(true)}
            title="Open the Grand Moving Staircase Navigator"
            aria-label="Open Grand Staircase navigator"
            className="inline-flex items-center justify-center w-8 h-8 rounded-frame border border-gold/35 bg-surface-low/80 text-candlelight hover:border-gold hover:bg-gold/10 transition-colors cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={toggleLighting}
            title={lighting === "nox" ? "Cast Lumos (Warm Parchment Theme)" : "Cast Nox (Midnight Theme)"}
            aria-label={lighting === "nox" ? "Nox — switch to light theme" : "Lumos — switch to dark theme"}
            aria-pressed={lighting === "lumos"}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-frame border border-gold/35 bg-surface-low/80 text-gold-light hover:border-gold text-[11px] font-cinzel tracking-wider uppercase cursor-pointer"
          >
            {lighting === "nox" ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{lighting === "nox" ? "Nox" : "Lumos"}</span>
          </button>

          <button
            type="button"
            onClick={toggleWand}
            title={wandEnabled ? "Disable Magic Wand Trail" : "Enable Magic Wand Trail"}
            aria-label="Toggle magic wand cursor"
            className={`hidden md:inline-flex items-center justify-center w-8 h-8 rounded-frame border transition-colors cursor-pointer ${
              wandEnabled
                ? "border-gold/50 bg-gold/15 text-gold-light"
                : "border-gold/25 bg-surface-low/60 text-[var(--text-muted)]"
            }`}
          >
            <Wand2 className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={toggleAudio}
            title={audioEnabled ? "Silence Ambient Sound" : "Play Subtle Magical Ambience"}
            aria-label="Toggle ambient audio"
            className={`inline-flex items-center justify-center w-8 h-8 rounded-frame border transition-colors cursor-pointer ${
              audioEnabled
                ? "border-gold/60 bg-gold/20 text-gold-light"
                : "border-gold/25 bg-surface-low/60 text-[var(--text-muted)] hover:text-gold-light"
            }`}
          >
            {audioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() =>
              setExperienceMode(experienceMode === "lightweight" ? "immersive" : "lightweight")
            }
            title={
              experienceMode === "lightweight"
                ? "Switch to Immersive 3D Mode"
                : "Switch to Lightweight Performance Mode"
            }
            aria-label="Toggle immersive and lightweight mode"
            className={`hidden md:inline-flex items-center px-2 py-1.5 rounded-frame border text-[10px] font-mono uppercase cursor-pointer transition-colors ${
              experienceMode === "lightweight"
                ? "border-gold bg-gold/20 text-candlelight"
                : "border-gold/30 bg-surface-low/70 text-[var(--text-muted)] hover:border-gold hover:text-gold-light"
            }`}
          >
            {experienceMode === "lightweight" ? "Lite" : "3D"}
          </button>

          <button
            type="button"
            onClick={handleRecruiterToggle}
            title="Switch to clean, animation-free Recruiter Mode"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-frame border text-[11px] font-cinzel tracking-wider uppercase whitespace-nowrap cursor-pointer transition-colors ${
              recruiterMode
                ? "border-gold bg-gold text-[#1B1306] font-bold"
                : "border-gold/40 bg-surface-low/80 text-gold-light hover:border-gold"
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Recruiter</span>
          </button>

          {/* Mobile/Tablet Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open Marauder's Map Menu"
            className="xl:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-frame border border-gold/45 bg-surface-low text-gold-light text-[11px] font-cinzel uppercase tracking-wider"
          >
            <Menu className="w-4 h-4" />
            <span className="hidden sm:inline">Map</span>
          </button>
        </div>
      </div>

      {/* Expandable Parchment Mobile Navigation Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-midnight/85 backdrop-blur-sm xl:hidden flex justify-end"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "tween", duration: 0.28 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xs h-full parchment-surface border-l-2 border-gold p-6 flex flex-col justify-between overflow-y-auto"
              aria-label="Mobile Navigation Drawer"
            >
              <CornerFlourishes />
              <div>
                <div className="flex items-center justify-between border-b border-parchment-ink/20 pb-4 mb-6">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.22em] uppercase text-parchment-ink/60">
                      The Marauder&apos;s Map
                    </p>
                    <h2 className="font-cinzel-dec text-base font-bold text-parchment-ink">
                      Navigation
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    aria-label="Close menu"
                    className="p-1.5 rounded-frame border border-parchment-ink/25 text-parchment-ink hover:bg-parchment-ink/10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <ul className="space-y-1.5">
                  {NAV_ITEMS.map((item) => {
                    const active = isActive(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          prefetch={true}
                          onClick={() => setMobileOpen(false)}
                          className={`flex items-center justify-between px-3.5 py-2.5 rounded-frame font-cinzel text-xs tracking-[0.16em] uppercase transition-colors ${
                            active
                              ? "day-inverse bg-house-gryffindor text-gold-pale font-bold"
                              : "text-parchment-ink hover:bg-parchment-ink/10"
                          }`}
                        >
                          <span className="inline-flex items-center gap-2">
                            {item.showIcon && <Github className="w-3.5 h-3.5" aria-hidden="true" />}
                            <span>{item.label}</span>
                          </span>
                          <span aria-hidden="true">✦</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="pt-6 border-t border-parchment-ink/20 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    handleRecruiterToggle();
                  }}
                  className="w-full py-2.5 px-3 rounded-frame bg-parchment-ink text-parchment font-cinzel text-xs uppercase tracking-widest"
                >
                  {recruiterMode ? "Exit Recruiter Mode" : "Switch to Recruiter Mode"}
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
