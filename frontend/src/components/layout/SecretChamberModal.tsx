"use client";

import React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { useGrimoire } from "@/context/GrimoireContext";
import { CornerFlourishes, WaxSealBadge } from "@/components/ui/OrnamentalFrame";

export function SecretChamberModal() {
  const { secretChamberOpen, setSecretChamberOpen, replayIntro } = useGrimoire();

  return (
    <AnimatePresence>
      {secretChamberOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-midnight/85 backdrop-blur-sm p-4"
          onClick={() => setSecretChamberOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg parchment-surface rounded-frame border-2 border-gold p-8 text-parchment-ink"
          >
            <CornerFlourishes />
            <button
              type="button"
              onClick={() => setSecretChamberOpen(false)}
              aria-label="Close Secret Chamber"
              className="absolute top-4 right-4 p-1.5 rounded-frame border border-parchment-ink/25 hover:bg-parchment-ink/10"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-4 mb-5">
              <WaxSealBadge label="MM" size="md" />
              <div>
                <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-parchment-ink/60">
                  Secret Chamber Discovered
                </p>
                <h3 className="font-cinzel-dec text-xl font-bold text-house-gryffindor">
                  I Solemnly Swear That I Am Up To Good Code
                </h3>
              </div>
            </div>

            <p className="font-cormorant italic text-lg leading-relaxed text-parchment-ink/90 mb-5">
              &ldquo;Mischief Managed — yet great software architecture leaves zero mystery in its
              invariants, tests, and observability.&rdquo;
            </p>

            <div className="rounded-frame border border-parchment-ink/20 bg-parchment-ink/5 p-4 font-mono text-xs space-y-1.5 mb-6">
              <p>
                <strong>Shortcut:</strong> Press <kbd className="px-1.5 py-0.5 bg-parchment-ink/10 rounded">Ctrl+Shift+M</kbd> anytime to toggle this chamber.
              </p>
              <p>
                <strong>Architecture:</strong> Static Next.js 15 + Three.js + Tailwind + Framer Motion — driven directly by `src/data/resume.json` and `src/data/certificates.json`.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setSecretChamberOpen(false);
                  replayIntro();
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-frame border border-parchment-ink/35 font-cinzel text-xs uppercase tracking-wider hover:bg-parchment-ink/10"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Replay Hogwarts Letter
              </button>

              <Link
                href="/projects"
                onClick={() => setSecretChamberOpen(false)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-frame day-inverse bg-house-gryffindor text-gold-pale font-cinzel text-xs uppercase tracking-wider hover:brightness-110"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Explore Projects
              </Link>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
