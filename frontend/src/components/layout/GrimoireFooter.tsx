"use client";

import React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useGrimoire } from "@/context/GrimoireContext";

export function GrimoireFooter() {
  const { setSecretChamberOpen, replayIntro } = useGrimoire();

  return (
    <footer className="border-t border-gold/25 bg-[var(--bg-canvas)] py-8 px-4 sm:px-6">
      <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
        <p className="font-inter text-[var(--text-muted)] text-center md:text-left">
          © 2026 Hari Sharma — The Developer&apos;s Grimoire.{" "}
          <span className="font-cormorant italic text-sm text-gold">
            Where Logic Meets Magic.
          </span>
        </p>

        <div className="flex flex-wrap items-center justify-center gap-5 font-mono text-[11px] text-[var(--text-muted)]">
          <Link href="/projects" className="hover:text-gold-light transition-colors">
            Restricted Section
          </Link>
          <Link href="/daily-prophet" className="hover:text-gold-light transition-colors">
            Daily Prophet
          </Link>
          <Link href="/resume" className="hover:text-gold-light transition-colors">
            Enchanted Scroll
          </Link>
          <Link href="/contact" className="hover:text-gold-light transition-colors">
            Owl Post
          </Link>
          <Link href="/recruiter" className="hover:text-gold-light transition-colors">
            Recruiter View
          </Link>
          <button
            type="button"
            onClick={replayIntro}
            className="hover:text-gold-light transition-colors cursor-pointer"
          >
            Hogwarts Letter
          </button>
          <button
            type="button"
            onClick={() => setSecretChamberOpen(true)}
            title="Discover the Secret Chamber (Ctrl+Shift+M)"
            className="inline-flex items-center gap-1 text-gold hover:text-gold-pale transition-colors cursor-pointer font-medium"
          >
            <Sparkles className="w-3 h-3" />
            <span>Mischief</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
