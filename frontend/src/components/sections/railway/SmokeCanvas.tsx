"use client";

import React, { useEffect, useImperativeHandle, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  kind: "smoke" | "steam" | "mote";
}

export interface SmokeCanvasHandle {
  emitChimneySmoke: (worldX: number, worldY: number, intensity: number) => void;
  emitSteamBurst: (worldX: number, worldY: number, count?: number) => void;
  step: (
    dt: number,
    cameraX: number,
    scale: number,
    offsetY: number,
    viewportW: number,
    viewportH: number
  ) => void;
}

interface SmokeCanvasProps {
  isLumos?: boolean;
  isMobile?: boolean;
  disabled?: boolean;
}

export const SmokeCanvas = React.forwardRef<SmokeCanvasHandle, SmokeCanvasProps>(
  function SmokeCanvas({ isLumos = false, isMobile = false, disabled = false }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const particlesRef = useRef<Particle[]>([]);
    const sizeRef = useRef({ w: 1, h: 1 });
    const motesInitRef = useRef(false);

    const maxParticles = isMobile ? 65 : 130;

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const resize = () => {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.max(1, Math.floor(rect.width * dpr));
        canvas.height = Math.max(1, Math.floor(rect.height * dpr));
        sizeRef.current = { w: rect.width || 1, h: rect.height || 1 };
        const ctx = canvas.getContext("2d");
        if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resize();
      window.addEventListener("resize", resize);
      return () => window.removeEventListener("resize", resize);
    }, []);

    useImperativeHandle(ref, () => ({
      emitChimneySmoke(worldX: number, worldY: number, intensity: number) {
        if (disabled) return;
        const arr = particlesRef.current;
        if (arr.length >= maxParticles) return;
        const count = Math.random() < Math.min(0.95, 0.25 + intensity * 0.65) ? 1 : 0;
        for (let i = 0; i < count; i++) {
          arr.push({
            x: worldX + (Math.random() - 0.5) * 6,
            y: worldY + (Math.random() - 0.5) * 4,
            vx: -28 - intensity * 38 + (Math.random() - 0.5) * 14,
            vy: -32 - intensity * 24 - Math.random() * 14,
            r: 8 + Math.random() * 7 + intensity * 5,
            life: 0,
            maxLife: 1.9 + Math.random() * 1.1,
            kind: "smoke",
          });
        }
      },

      emitSteamBurst(worldX: number, worldY: number, count = 12) {
        if (disabled) return;
        const arr = particlesRef.current;
        const capped = Math.min(isMobile ? Math.ceil(count * 0.6) : count, maxParticles - arr.length);
        for (let i = 0; i < capped; i++) {
          arr.push({
            x: worldX + (Math.random() - 0.5) * 14,
            y: worldY + (Math.random() - 0.5) * 6,
            vx: (Math.random() - 0.6) * 58,
            vy: -14 - Math.random() * 28,
            r: 5 + Math.random() * 6,
            life: 0,
            maxLife: 0.75 + Math.random() * 0.55,
            kind: "steam",
          });
        }
      },

      step(
        dt: number,
        cameraX: number,
        scale: number,
        offsetY: number,
        viewportW: number,
        viewportH: number
      ) {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        ctx.clearRect(0, 0, sizeRef.current.w, sizeRef.current.h);
        if (disabled) return;

        const arr = particlesRef.current;

        // Seed subtle floating valley dust/fireflies once
        if (!motesInitRef.current) {
          motesInitRef.current = true;
          const moteCount = isMobile ? 12 : 24;
          for (let i = 0; i < moteCount; i++) {
            arr.push({
              x: Math.random() * 2800,
              y: 120 + Math.random() * 380,
              vx: 6 + Math.random() * 10,
              vy: (Math.random() - 0.5) * 4,
              r: 1.4 + Math.random() * 1.8,
              life: Math.random() * 6,
              maxLife: 6 + Math.random() * 4,
              kind: "mote",
            });
          }
        }

        for (let i = arr.length - 1; i >= 0; i--) {
          const p = arr[i];
          p.life += dt;
          if (p.kind !== "mote" && p.life >= p.maxLife) {
            arr.splice(i, 1);
            continue;
          }

          p.x += p.vx * dt;
          p.y += p.vy * dt;

          if (p.kind === "smoke") {
            p.r += dt * 16;
            p.vx *= 0.992;
            p.vy *= 0.985;
          } else if (p.kind === "steam") {
            p.r += dt * 20;
            p.vx *= 0.96;
            p.vy *= 0.94;
          } else {
            if (p.x > 2800) p.x = 0;
            if (p.life > p.maxLife) p.life = 0;
          }

          const sx = (p.x - cameraX) * scale;
          const sy = p.y * scale + offsetY;
          if (sx < -120 || sx > viewportW + 120 || sy < -120 || sy > viewportH + 120) {
            continue;
          }

          const t = p.life / p.maxLife;
          if (p.kind === "smoke") {
            const alpha = (1 - t) * (isLumos ? 0.24 : 0.34) * Math.min(1, p.life * 4);
            const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, p.r * scale);
            if (isLumos) {
              grad.addColorStop(0, `rgba(120,108,92,${alpha})`);
              grad.addColorStop(1, "rgba(120,108,92,0)");
            } else {
              grad.addColorStop(0, `rgba(222,226,238,${alpha})`);
              grad.addColorStop(0.55, `rgba(160,170,194,${alpha * 0.55})`);
              grad.addColorStop(1, "rgba(120,130,158,0)");
            }
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(sx, sy, p.r * scale, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.kind === "steam") {
            const alpha = (1 - t) * (isLumos ? 0.34 : 0.5);
            const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, p.r * scale);
            grad.addColorStop(0, `rgba(248,244,234,${alpha})`);
            grad.addColorStop(1, "rgba(232,224,208,0)");
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(sx, sy, p.r * scale, 0, Math.PI * 2);
            ctx.fill();
          } else {
            const pulse = Math.sin(t * Math.PI);
            const alpha = pulse * (isLumos ? 0.22 : 0.45);
            ctx.fillStyle = isLumos
              ? `rgba(145,98,32,${alpha})`
              : `rgba(244,201,120,${alpha})`;
            ctx.beginPath();
            ctx.arc(sx, sy, p.r * Math.max(0.75, scale), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      },
    }));

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full z-30"
      />
    );
  }
);
