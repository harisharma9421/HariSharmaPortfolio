"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useGrimoire } from "@/context/GrimoireContext";

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  size: number;
  purple: boolean;
}

/**
 * Unique Custom Carved Elder Wand SVG Cursor + glowing spark trail.
 * Replaces the default OS pointer on desktop when enabled (restored in Recruiter Mode or touch devices).
 */
export function MagicWandCursor() {
  const { wandEnabled, recruiterMode, reducedMotion } = useGrimoire();
  const [mounted, setMounted] = useState(false);
  const [desktopPointer, setDesktopPointer] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wandRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
    const mq = window.matchMedia("(min-width: 768px) and (pointer: fine)");
    const sync = () => setDesktopPointer(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const active = wandEnabled && !recruiterMode && !reducedMotion && desktopPointer;
    if (!active || typeof window === "undefined") {
      document.documentElement.classList.remove("wand-cursor-active");
      return;
    }

    document.documentElement.classList.add("wand-cursor-active");

    const canvas = canvasRef.current;
    const wandEl = wandRef.current;
    if (!canvas || !wandEl) {
      return () => document.documentElement.classList.remove("wand-cursor-active");
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return () => document.documentElement.classList.remove("wand-cursor-active");
    }

    let animId = 0;
    let isRunning = false;
    let isHidden = document.hidden;
    const sparks: Spark[] = [];
    let pointerX = -100;
    let pointerY = -100;
    let hovering = false;
    let overEmbed = false;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const startLoop = () => {
      if (isRunning || isHidden) return;
      isRunning = true;
      animId = requestAnimationFrame(render);
    };

    const render = () => {
      if (isHidden) {
        isRunning = false;
        return;
      }
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Soft spell aura directly at the wand tip
      if (!overEmbed && pointerX > 0 && pointerY > 0 && (sparks.length > 0 || hovering)) {
        const radius = hovering ? 19 : 13;
        const grad = ctx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, radius);
        grad.addColorStop(0, hovering ? "rgba(255, 240, 190, 0.78)" : "rgba(244, 201, 120, 0.5)");
        grad.addColorStop(0.5, hovering ? "rgba(155, 134, 212, 0.32)" : "rgba(118, 97, 168, 0.14)");
        grad.addColorStop(1, "rgba(198, 161, 91, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(pointerX, pointerY, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.alpha -= 0.03;
        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = s.purple
          ? `rgba(155, 134, 212, ${s.alpha})`
          : `rgba(246, 210, 139, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      if (sparks.length > 0) {
        animId = requestAnimationFrame(render);
      } else {
        isRunning = false;
      }
    };

    const onOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const isEmbed = Boolean(target?.closest("iframe, object, embed"));
      if (isEmbed !== overEmbed) {
        overEmbed = isEmbed;
        wandEl.style.opacity = isEmbed ? "0" : "1";
      }
    };

    const onMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const isEmbed = Boolean(target?.closest("iframe, object, embed"));
      overEmbed = isEmbed;
      if (isEmbed) {
        wandEl.style.opacity = "0";
        return;
      }

      pointerX = e.clientX;
      pointerY = e.clientY;
      wandEl.style.opacity = "1";
      wandEl.style.transform = `translate3d(${pointerX - 2}px, ${pointerY - 2}px, 0) scale(${hovering ? 1.12 : 1})`;

      hovering = Boolean(target?.closest("a, button, [role='button'], input, select, textarea"));
      wandEl.dataset.hover = hovering ? "true" : "false";

      sparks.push({
        x: pointerX + (Math.random() - 0.5) * 4,
        y: pointerY + (Math.random() - 0.5) * 4,
        vx: (Math.random() - 0.5) * 0.85,
        vy: -0.45 - Math.random() * 0.7,
        alpha: hovering ? 0.92 : 0.65,
        size: hovering ? 2.0 : 1.4,
        purple: Math.random() < 0.3,
      });
      if (sparks.length > 38) sparks.splice(0, sparks.length - 38);
      startLoop();
    };

    const onClick = (e: MouseEvent) => {
      for (let i = 0; i < 12; i++) {
        const angle = (Math.PI * 2 * i) / 12;
        const speed = 1.0 + Math.random() * 1.9;
        sparks.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          size: 1.6 + Math.random() * 1.8,
          purple: i % 3 === 0,
        });
      }
      startLoop();
    };

    const onLeave = () => {
      wandEl.style.opacity = "0";
    };

    const onVisibility = () => {
      isHidden = document.hidden;
      if (isHidden && isRunning) {
        cancelAnimationFrame(animId);
        isRunning = false;
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMove, { passive: true, capture: true });
    window.addEventListener("mouseover", onOver, { passive: true, capture: true });
    window.addEventListener("click", onClick, { passive: true, capture: true });
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      document.documentElement.classList.remove("wand-cursor-active");
      if (isRunning) cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove, { capture: true });
      window.removeEventListener("mouseover", onOver, { capture: true });
      window.removeEventListener("click", onClick, { capture: true });
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [wandEnabled, recruiterMode, reducedMotion, mounted, desktopPointer]);

  if (!mounted || !desktopPointer || !wandEnabled || recruiterMode || reducedMotion) return null;

  return createPortal(
    <>
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-[10050] hidden md:block"
        aria-hidden="true"
      />
      {/* Custom Carved Elder Wand SVG Pointer (always floats above ALL modals!) */}
      <div
        ref={wandRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[10051] hidden md:block opacity-0 will-change-transform transition-opacity duration-150"
        style={{ width: 42, height: 42 }}
      >
        <svg
          viewBox="0 0 42 42"
          width="42"
          height="42"
          fill="none"
          style={{ filter: "drop-shadow(0 0 2px rgba(246, 210, 139, 0.55)) drop-shadow(0 2px 4px rgba(0, 0, 0, 0.45))" }}
        >
          {/* Glowing diamond spell-tip star */}
          <path
            d="M3 0 L4.2 2.8 L7 4 L4.2 5.2 L3 8 L1.8 5.2 L-1 4 L1.8 2.8 Z"
            fill="#FFF6D6"
            filter="drop-shadow(0 0 4px #F6D28B)"
          />
          {/* Tapered dark elder-wood shaft */}
          <path
            d="M4 4 L34 34 L31 37 L2 6 Z"
            fill="url(#elderShaft)"
            stroke="#1B120B"
            strokeWidth="0.9"
          />
          {/* Carved Elder-Wand spherical handle nodes */}
          <circle cx="25.5" cy="25.5" r="2.7" fill="#52351E" stroke="#C9A45C" strokeWidth="0.9" />
          <circle cx="30.5" cy="30.5" r="3.1" fill="#3D2614" stroke="#E8C176" strokeWidth="1" />
          <circle cx="35.5" cy="35.5" r="3.3" fill="#2A190D" stroke="#F6D28B" strokeWidth="1.1" />
          {/* Golden rune collar near tip */}
          <path d="M8.5 11.5 L11.5 8.5" stroke="#F6D28B" strokeWidth="1.6" strokeLinecap="round" />
          <defs>
            <linearGradient id="elderShaft" x1="3" y1="3" x2="36" y2="36" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F6D28B" />
              <stop offset="18%" stopColor="#8F6E2E" />
              <stop offset="45%" stopColor="#5C3B22" />
              <stop offset="100%" stopColor="#26170C" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </>,
    document.body
  );
}
