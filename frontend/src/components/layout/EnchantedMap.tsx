"use client";

import React, { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Compass, Map as MapIcon, X } from "lucide-react";
import { useGrimoire } from "@/context/GrimoireContext";

interface MapNode {
  id: string;
  label: string;
  subtitle: string;
  href: string;
  x: number;
  y: number;
}

const MAP_NODES: MapNode[] = [
  { id: "great-hall", label: "Great Hall", subtitle: "Home", href: "/", x: 50, y: 18 },
  { id: "student-records", label: "Student Records", subtitle: "About", href: "/about", x: 20, y: 30 },
  { id: "staircase", label: "Grand Staircase", subtitle: "Journey", href: "/#grand-staircase", x: 50, y: 42 },
  { id: "library", label: "Enchanted Library", subtitle: "Projects", href: "/projects", x: 80, y: 30 },
  { id: "chamber", label: "Chamber of Knowledge", subtitle: "Skills", href: "/skills", x: 22, y: 58 },
  { id: "pensieve", label: "The Pensieve", subtitle: "Experience", href: "/experience", x: 78, y: 58 },
  { id: "gallery", label: "Living Gallery", subtitle: "Certificates", href: "/achievements", x: 30, y: 80 },
  { id: "prophet", label: "The Daily Prophet", subtitle: "GitHub News", href: "/daily-prophet", x: 50, y: 58 },
  { id: "resume", label: "Enchanted Scroll", subtitle: "Resume", href: "/resume", x: 52, y: 74 },
  { id: "owlery", label: "The Owlery", subtitle: "Contact", href: "/contact", x: 74, y: 82 },
];

export function EnchantedMap() {
  const pathname = usePathname();
  const router = useRouter();
  const { experienceMode, reducedMotion } = useGrimoire();
  const [open, setOpen] = useState(false);
  const [trailTarget, setTrailTarget] = useState<MapNode | null>(null);

  if (experienceMode === "recruiter") return null;

  const currentNode =
    MAP_NODES.find((n) => (n.href === "/" ? pathname === "/" : pathname?.startsWith(n.href.replace("/#grand-staircase", "/#")))) ||
    MAP_NODES[0];

  const handleTravel = (node: MapNode) => {
    setTrailTarget(node);
    setTimeout(() => {
      setOpen(false);
      setTrailTarget(null);
      router.push(node.href);
    }, reducedMotion ? 0 : 380);
  };

  return (
    <>
      {/* Floating Small Parchment Map Trigger */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open The Explorer's Map"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-frame border-2 border-gold day-inverse bg-gradient-to-b from-[#231B12] to-[#120E09] text-candlelight shadow-[0_12px_30px_rgba(0,0,0,0.65)] hover:border-candlelight hover:-translate-y-0.5 transition-all cursor-pointer"
      >
        <MapIcon className="w-4 h-4" />
        <span className="font-cinzel text-[11px] font-bold tracking-[0.14em] uppercase hidden sm:inline">
          Explorer&apos;s Map
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="The Explorer's Map"
            className="fixed inset-0 z-50 bg-[#06080E]/88 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scaleY: 0.72, scaleX: 0.92 }}
              animate={{ opacity: 1, scaleY: 1, scaleX: 1 }}
              exit={{ opacity: 0, scaleY: 0.85 }}
              transition={{ duration: 0.34, ease: "easeOut" }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl parchment-surface rounded-frame border-2 border-gold p-5 sm:p-8 text-parchment-ink shadow-[0_32px_90px_rgba(0,0,0,0.85)] max-h-[92vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-4 border-b border-parchment-ink/20 pb-3 mb-5">
                <div className="flex items-center gap-3">
                  <Compass className="w-6 h-6 text-house-burgundy" />
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-parchment-ink/60">
                      Castle Architectural Blueprint
                    </p>
                    <h2 className="font-cinzel-dec text-xl sm:text-2xl font-bold text-house-burgundy">
                      The Explorer&apos;s Map
                    </h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close Explorer's Map"
                  className="p-2 rounded-frame border border-parchment-ink/30 hover:bg-parchment-ink/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Hand-drawn Castle Blueprint SVG & Interactive Ink Nodes */}
              <div className="relative w-full aspect-[16/10] min-h-[290px] rounded-frame border border-parchment-ink/25 bg-[#E6D4AA]/70 overflow-hidden">
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 w-full h-full"
                  aria-hidden="true"
                >
                  {/* Connecting corridor ink lines */}
                  {MAP_NODES.slice(1).map((n) => (
                    <line
                      key={n.id}
                      x1="50"
                      y1="42"
                      x2={n.x}
                      y2={n.y}
                      stroke="rgba(60,38,18,0.32)"
                      strokeWidth="0.45"
                      strokeDasharray="1.6 1.4"
                    />
                  ))}
                  {/* Animated ink path toward clicked destination */}
                  {trailTarget && (
                    <line
                      x1={currentNode.x}
                      y1={currentNode.y}
                      x2={trailTarget.x}
                      y2={trailTarget.y}
                      stroke="#531B2A"
                      strokeWidth="1"
                    />
                  )}
                  {/* Outer castle wall border */}
                  <rect x="6" y="6" width="88" height="88" rx="3" fill="none" stroke="rgba(60,38,18,0.28)" strokeWidth="0.5" />
                </svg>

                {MAP_NODES.map((node) => {
                  const isCurrent = node.id === currentNode.id;
                  const isTarget = trailTarget?.id === node.id;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => handleTravel(node)}
                      style={{ left: `${node.x}%`, top: `${node.y}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-frame border text-center transition-all cursor-pointer shadow-md ${
                        isCurrent
                          ? "day-inverse bg-house-burgundy border-gold text-gold-pale font-bold scale-105"
                          : isTarget
                          ? "day-inverse bg-[#3A2815] border-gold text-candlelight scale-110"
                          : "bg-[#F4EBD5]/95 border-parchment-ink/40 text-parchment-ink hover:bg-house-burgundy hover:text-gold-pale hover:border-gold"
                      }`}
                    >
                      <span className="block font-cinzel text-[9px] sm:text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
                        {node.label}
                      </span>
                      <span className="block font-mono text-[8px] opacity-80 whitespace-nowrap">
                        {isCurrent ? "You Are Here" : node.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-cormorant italic text-parchment-ink/80">
                <span>Select any chamber on the parchment to trace an ink path and travel there.</span>
                <span className="font-mono text-[10px] uppercase tracking-wider text-parchment-ink/60">
                  Original Castle Cartography
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
