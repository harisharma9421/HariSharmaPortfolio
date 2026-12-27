"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Feather, Sparkles } from "lucide-react";
import { useGrimoire } from "@/context/GrimoireContext";
import { CornerFlourishes, WaxSealBadge } from "@/components/ui/OrnamentalFrame";

export function HogwartsLetterIntro() {
  const { introSeen, dismissIntro, recruiterMode, reducedMotion } = useGrimoire();
  const [stage, setStage] = useState<"sealed" | "opening" | "letter">("sealed");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  if (introSeen || recruiterMode || reducedMotion) return null;

  const handleOpen = () => {
    setStage("opening");
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setStage("letter"), 650);
  };

  return (
    <AnimatePresence>
      <motion.div
        key="hogwarts-intro"
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.7 }}
        className="fixed inset-0 z-50 flex flex-col justify-between day-panel bg-[#080C14] text-[#EDE4D3] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-label="Hogwarts Invitation Letter"
      >
        {/* Subtle constellation & candlelight background */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 42%, rgba(34,58,89,0.28) 0%, rgba(16,27,45,0.65) 45%, #080C14 100%)",
          }}
          aria-hidden="true"
        />

        {/* Top bar */}
        <div className="relative z-10 flex items-center justify-between px-6 sm:px-10 py-5 border-b border-gold/20">
          <span className="font-cinzel text-xs sm:text-sm tracking-[0.22em] text-gold uppercase">
            The Developer&apos;s Grimoire
          </span>
          <button
            type="button"
            onClick={dismissIntro}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-frame border border-gold/40 bg-surface-low/80 text-xs font-cinzel tracking-[0.16em] uppercase text-gold-light hover:border-gold hover:bg-surface transition-colors"
          >
            <span>Skip Intro</span>
            <Feather className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Center Envelope / Letter */}
        <div className="relative z-10 flex-1 flex items-center justify-center px-4 py-10">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="relative w-full max-w-xl"
          >
            {stage !== "letter" ? (
              <div className="relative parchment-surface rounded-frame border border-gold/60 p-8 sm:p-12 text-center">
                <CornerFlourishes />
                {/* Envelope triangular flap */}
                <motion.div
                  animate={
                    stage === "opening"
                      ? { rotateX: 165, opacity: 0.4, y: -18 }
                      : { rotateX: 0, opacity: 1, y: 0 }
                  }
                  transition={{ duration: 0.6, ease: "easeInOut" }}
                  style={{ transformOrigin: "top center" }}
                  className="mx-auto mb-6 border-b border-parchment-ink/20 pb-4"
                >
                  <p className="font-mono text-[11px] tracking-[0.26em] uppercase text-parchment-ink/65">
                    Owl Post • Private Dispatch
                  </p>
                </motion.div>

                {/* Wax seal */}
                <motion.div
                  animate={
                    stage === "opening"
                      ? { scale: 1.2, opacity: 0, rotate: -18 }
                      : { scale: 1, opacity: 1, rotate: 0 }
                  }
                  transition={{ duration: 0.45 }}
                  className="flex justify-center mb-6"
                >
                  <WaxSealBadge label="H" size="lg" />
                </motion.div>

                <p className="font-cormorant italic text-2xl sm:text-3xl text-parchment-ink leading-snug mb-3">
                  &ldquo;You are invited to explore the magical world of software engineering.&rdquo;
                </p>
                <p className="font-cinzel text-xs tracking-[0.2em] uppercase text-parchment-ink/70 mb-8">
                  Hari Sharma — Full Stack Java Developer
                </p>

                <button
                  type="button"
                  onClick={handleOpen}
                  disabled={stage === "opening"}
                  className="bevel-gold inline-flex items-center gap-2.5 px-7 py-3.5 rounded-frame font-cinzel text-xs sm:text-sm font-bold tracking-[0.2em] uppercase cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{stage === "opening" ? "Breaking Seal..." : "Open the Letter"}</span>
                </button>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 24, scaleY: 0.9 }}
                animate={{ opacity: 1, y: 0, scaleY: 1 }}
                transition={{ duration: 0.55 }}
                className="relative parchment-surface rounded-frame border-2 border-gold p-8 sm:p-12 text-left"
              >
                <CornerFlourishes />
                <div className="flex items-center justify-between border-b border-parchment-ink/20 pb-4 mb-6">
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-parchment-ink/60">
                      Hogwarts School of Software Craft
                    </p>
                    <h2 className="font-cinzel-dec text-xl sm:text-2xl font-bold text-parchment-ink mt-1">
                      Welcome, Traveler
                    </h2>
                  </div>
                  <WaxSealBadge label="HS" size="md" />
                </div>

                <div className="font-cormorant text-lg sm:text-xl text-parchment-ink/90 space-y-3 leading-relaxed mb-8">
                  <p>
                    Dear Visitor &amp; Engineering Recruiter,
                  </p>
                  <p>
                    You are invited to inspect the spellbooks, distributed Java architectures,
                    production systems, and enchanted chronicles crafted by{" "}
                    <strong className="font-semibold">Hari Sharma</strong>.
                  </p>
                  <p className="italic text-parchment-ink/75">
                    Toggle <span className="font-semibold">Lumos / Nox</span> at any time, or
                    activate <span className="font-semibold">Recruiter Mode</span> for an immediate
                    executive summary.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-parchment-ink/15">
                  <span className="font-cormorant italic text-lg text-parchment-ink/80">
                    — Hari Sharma
                  </span>
                  <button
                    type="button"
                    onClick={dismissIntro}
                    className="bevel-gold px-6 py-3 rounded-frame font-cinzel text-xs font-bold tracking-[0.18em] uppercase cursor-pointer"
                  >
                    Enter Hogwarts →
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        </div>

        {/* Bottom signature */}
        <div className="relative z-10 px-6 py-4 text-center border-t border-gold/15">
          <p className="font-mono text-[11px] text-[var(--text-muted)] tracking-wider">
            THE DEVELOPER&apos;S GRIMOIRE • WHERE LOGIC MEETS MAGIC
          </p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
