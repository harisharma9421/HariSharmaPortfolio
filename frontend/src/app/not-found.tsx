import Link from "next/link";
import { BookOpen, Compass } from "lucide-react";
import { GrimoireShell } from "@/components/layout/GrimoireShell";
import { CornerFlourishes } from "@/components/ui/OrnamentalFrame";

export default function NotFoundPage() {
  return (
    <GrimoireShell>
      <section className="relative min-h-[calc(100vh-10rem)] flex items-center justify-center px-4 py-20 overflow-hidden day-canvas bg-midnight">
        {/* Original Atmospheric Forbidden Forest SVG Silhouette & Mist */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 50% 45%, rgba(232,193,118,0.08) 0%, rgba(16,27,45,0.5) 45%, #080C14 100%)",
          }}
          aria-hidden="true"
        />
        <svg
          viewBox="0 0 1440 420"
          preserveAspectRatio="xMidYMax slice"
          className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-72 opacity-55"
          aria-hidden="true"
        >
          <path
            d="M0 420 L40 240 L70 420 M110 420 L155 180 L195 420 M240 420 L290 140 L340 420 M1080 420 L1130 150 L1180 420 M1220 420 L1270 190 L1320 420 M1350 420 L1395 230 L1440 420"
            fill="#0A101B"
            stroke="rgba(201,164,92,0.16)"
            strokeWidth="1"
          />
        </svg>

        <div className="relative z-10 w-full max-w-2xl rounded-frame border border-gold/45 bg-surface-lowest/90 p-8 sm:p-14 text-center shadow-2xl">
          <CornerFlourishes />
          <p className="font-mono text-[11px] tracking-[0.26em] uppercase text-gold/80 mb-3">
            Uncharted Territory
          </p>
          <h1 className="font-cinzel-dec text-6xl sm:text-8xl font-bold gold-engraved mb-4">
            404
          </h1>
          <div className="flex items-center justify-center gap-3 mb-5" aria-hidden="true">
            <span className="h-px w-14 bg-gold/40" />
            <span className="text-gold text-xs">◆</span>
            <span className="h-px w-14 bg-gold/40" />
          </div>
          <h2 className="font-cinzel-dec text-xl sm:text-2xl font-bold text-[var(--text-primary)] mb-3 leading-snug">
            You seem to have wandered into the Forbidden Forest.
          </h2>
          <p className="font-cormorant italic text-lg text-[var(--text-muted)] mb-8">
            The scroll or chamber you seek does not exist on the Marauder&apos;s Map.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="bevel-gold inline-flex items-center gap-2 px-6 py-3 rounded-frame font-cinzel text-xs font-bold tracking-[0.16em] uppercase whitespace-nowrap"
            >
              <Compass className="w-4 h-4" />
              <span>Return Home</span>
            </Link>
            <Link
              href="/projects"
              className="bevel-slate inline-flex items-center gap-2 px-6 py-3 rounded-frame font-cinzel text-xs font-semibold tracking-[0.16em] uppercase whitespace-nowrap"
            >
              <BookOpen className="w-4 h-4" />
              <span>Explore The Restricted Section</span>
            </Link>
          </div>
        </div>
      </section>
    </GrimoireShell>
  );
}
