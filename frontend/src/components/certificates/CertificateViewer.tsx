"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  RotateCcw,
  ShieldCheck,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { Certificate } from "@/types/portfolio";

interface CertificateViewerProps {
  certificate: Certificate | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  currentIndex: number;
  totalCount: number;
}

export function CertificateViewer({
  certificate,
  onClose,
  onPrev,
  onNext,
  currentIndex,
  totalCount,
}: CertificateViewerProps) {
  const [mounted, setMounted] = useState(false);
  const open = Boolean(certificate);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, [open]);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [certificate?.id]);

  useEffect(() => {
    if (!certificate) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") onPrev();
      else if (e.key === "ArrowRight") onNext();
      else if (e.key === "+" || e.key === "=") setZoom((z) => Math.min(z + 0.25, 3));
      else if (e.key === "-") setZoom((z) => Math.max(z - 0.25, 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [certificate, onClose, onNext, onPrev]);

  if (!mounted || !certificate) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Certificate preview: ${certificate.title}`}
      onClick={onClose}
      className="fixed inset-0 z-[9998] flex items-center justify-center bg-[#06080E]/88 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-[min(96vw,64rem)] max-h-[94dvh] overflow-auto rounded-frame border-2 border-gold/65 day-panel bg-[#0C1120] text-gold-pale shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
      >
        <div className="flex flex-col">
            {/* Header Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-gold/25 day-panel bg-[#090D18]">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
                  {certificate.category} • {currentIndex + 1} / {totalCount}
                </p>
                <h2 className="font-cinzel text-sm sm:text-base font-bold text-gold-pale truncate">
                  {certificate.title}
                </h2>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, +(z - 0.25).toFixed(2)))}
                  aria-label="Zoom out"
                  className="p-2 rounded-frame border border-gold/30 text-gold-light hover:border-gold cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="font-mono text-[11px] text-gold-pale w-11 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))}
                  aria-label="Zoom in"
                  className="p-2 rounded-frame border border-gold/30 text-gold-light hover:border-gold cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  aria-label="Reset zoom"
                  className="p-2 rounded-frame border border-gold/30 text-gold-light hover:border-gold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close preview"
                  className="ml-2 p-2 rounded-frame border border-gold/45 text-gold-pale hover:bg-gold/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Interactive Zoom & Pan Canvas (original printed certificate untouched!) */}
            <div
              className="relative h-[48dvh] shrink-0 day-inset bg-[#080B12] overflow-hidden flex items-center justify-center p-4 select-none"
              style={{ cursor: zoom > 1 ? (dragging ? "grabbing" : "grab") : "default" }}
              onPointerDown={(e) => {
                if (zoom <= 1) return;
                setDragging(true);
                setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
              }}
              onPointerMove={(e) => {
                if (!dragging || zoom <= 1) return;
                setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
              }}
              onPointerUp={() => setDragging(false)}
              onPointerLeave={() => setDragging(false)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={encodeURI(certificate.thumbnail)}
                alt={certificate.title}
                draggable={false}
                className="max-w-full max-h-full object-contain rounded-[2px] shadow-2xl transition-transform duration-150 bg-white"
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                }}
              />

              {/* Floating Prev / Next Controls */}
              <button
                type="button"
                onClick={onPrev}
                aria-label="Previous certificate"
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full border border-gold/55 day-inset bg-[#080B12]/85 text-gold-pale hover:border-candlelight cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={onNext}
                aria-label="Next certificate"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full border border-gold/55 day-inset bg-[#080B12]/85 text-gold-pale hover:border-candlelight cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Metadata & Actions Footer */}
            <div className="px-4 sm:px-6 py-4 border-t border-gold/25 day-panel bg-[#0B1020] space-y-3 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                <div>
                  <span className="block text-[10px] uppercase text-[var(--text-muted)]">
                    Issuing Organization
                  </span>
                  <span className="text-gold-pale">
                    {certificate.issuer || "Pending manual review"}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[var(--text-muted)]">
                    Completion Date
                  </span>
                  <span className="text-gold-pale">
                    {certificate.issueDate || "Not printed on document"}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-[var(--text-muted)]">
                    Credential ID
                  </span>
                  <span className="text-gold-pale break-all">
                    {certificate.credentialId || "N/A"}
                  </span>
                </div>
              </div>

              {certificate.description && (
                <p className="font-inter text-xs text-ui-secondary leading-relaxed">
                  {certificate.description}
                </p>
              )}

              {certificate.duplicateNote && (
                <p className="font-mono text-[11px] text-amber-300/90 border border-amber-400/30 day-warning bg-amber-950/30 px-3 py-1.5 rounded-frame">
                  Note: {certificate.duplicateNote}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  {certificate.skills.map((skill) => (
                    <span
                      key={skill}
                      className="px-2 py-0.5 rounded-sm border border-gold/30 day-panel bg-[#141C30] font-mono text-[10px] text-gold-light"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {certificate.verificationUrl && (
                    <a
                      href={certificate.verificationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-frame border border-emerald-400/50 day-success bg-emerald-950/50 text-emerald-200 font-cinzel text-[10px] font-bold uppercase tracking-wider hover:bg-emerald-900/50"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Verify Credential</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  <a
                    href={encodeURI(certificate.originalFile)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bevel-slate inline-flex items-center gap-1.5 px-3.5 py-2 rounded-frame font-cinzel text-[10px] uppercase tracking-wider"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View Original</span>
                  </a>
                  <a
                    href={encodeURI(certificate.originalFile)}
                    download={certificate.sourceFilename}
                    className="bevel-gold inline-flex items-center gap-1.5 px-3.5 py-2 rounded-frame font-cinzel text-[10px] font-bold uppercase tracking-wider"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>,
    document.body
  );
}
