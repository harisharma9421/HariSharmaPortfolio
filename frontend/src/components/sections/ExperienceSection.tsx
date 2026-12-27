"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useGrimoire } from "@/context/GrimoireContext";
import type { Experience } from "@/types/portfolio";
import { ChapterHeading } from "@/components/ui/OrnamentalFrame";
import {
  RAIL_Y,
  RailwayBackdrop,
  RailwayWorldTrack,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type RailwayStationSpec,
} from "@/components/sections/railway/RailwayScenery";
import {
  RailwayTrain,
  TRAIN_CHIMNEY_LOCAL_X,
  TRAIN_CHIMNEY_LOCAL_Y,
  TRAIN_CYLINDER_LOCAL_X,
  TRAIN_CYLINDER_LOCAL_Y,
  TRAIN_STOP_ANCHOR_X,
  TRAIN_WHEEL_BOTTOM_Y,
  type RailwayTrainHandle,
} from "@/components/sections/railway/RailwayTrain";
import { SmokeCanvas, type SmokeCanvasHandle } from "@/components/sections/railway/SmokeCanvas";
import { BoardingTicket } from "@/components/sections/railway/BoardingTicket";

const ROMAN = ["I", "II", "III", "IV", "V", "VI"];
const STATION_X = [600, 1185, 1770, 2355];

function getBoardTitle(exp: Experience): string {
  if (exp.type === "EDUCATION") {
    const base = exp.title.split("–")[0].split("-")[0].trim();
    return base.toLowerCase().includes("b.tech") ? "B.Tech Comp. Eng." : base;
  }
  return exp.organization.split("•")[0].trim();
}

/** Synthesizes gentle steam whistle/chime using Web Audio only when sound is explicitly unmuted */
function playStationChime(ctx: AudioContext | null) {
  if (!ctx || ctx.state !== "running") return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(523.25, now);
  osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.16);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.045, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.6);
}

function playSteamHiss(ctx: AudioContext | null, duration = 0.42, volume = 0.05) {
  if (!ctx || ctx.state !== "running") return;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1100;
  filter.Q.value = 0.7;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start();
}

export function ExperienceSection({ experiences }: { experiences: Experience[] }) {
  const { reducedMotion, recruiterMode, lighting } = useGrimoire();
  const isLumos = lighting === "lumos";

  const stations = useMemo<RailwayStationSpec[]>(
    () =>
      [...experiences]
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((exp, idx) => ({
          idx,
          x: STATION_X[idx] ?? 500 + idx * 585,
          roman: ROMAN[idx] || String(idx + 1),
          boardTitle: getBoardTitle(exp),
          exp,
          isEducation: exp.type === "EDUCATION",
        })),
    [experiences]
  );

  const [targetIdx, setTargetIdx] = useState(0);
  const [arrivedIdx, setArrivedIdx] = useState(0);
  const [isMoving, setIsMoving] = useState(false);
  const [autoRide, setAutoRide] = useState(false);
  const [overview, setOverview] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const worldLayerRef = useRef<HTMLDivElement | null>(null);
  const trainWrapRef = useRef<HTMLDivElement | null>(null);
  const trainRef = useRef<RailwayTrainHandle | null>(null);
  const smokeRef = useRef<SmokeCanvasHandle | null>(null);

  const skyRef = useRef<HTMLDivElement | null>(null);
  const castleRef = useRef<HTMLDivElement | null>(null);
  const farMtnRef = useRef<HTMLDivElement | null>(null);
  const midMtnRef = useRef<HTMLDivElement | null>(null);
  const valleyRef = useRef<HTMLDivElement | null>(null);
  const forestRef = useRef<HTMLDivElement | null>(null);
  const fogRef = useRef<HTMLDivElement | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundOnRef = useRef(false);
  soundOnRef.current = soundOn;

  const overviewRef = useRef(false);
  overviewRef.current = overview;

  const reducedRef = useRef(false);
  reducedRef.current = reducedMotion || recruiterMode;

  // Imperative physics state (zero React re-renders per frame!)
  const physRef = useRef({
    trainX: STATION_X[0], // world X of locomotive anchor
    targetX: STATION_X[0],
    velocity: 0,
    distance: 0,
    cameraX: 0,
    moving: false,
    chugTimer: 0,
    smokeTimer: 0,
    timeSec: 0,
    activeTargetIdx: 0,
  });

  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const toggleSound = () => {
    setSoundOn((prev) => {
      const next = !prev;
      if (next) {
        try {
          if (!audioCtxRef.current) {
            const Ctx =
              window.AudioContext ||
              (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            if (Ctx) audioCtxRef.current = new Ctx();
          }
          audioCtxRef.current?.resume().catch(() => {});
          playSteamHiss(audioCtxRef.current, 0.3, 0.035);
        } catch {
          // Audio unavailable
        }
      }
      return next;
    });
  };

  const goToStation = useCallback(
    (idx: number, keepAuto = false) => {
      const bounded = Math.max(0, Math.min(stations.length - 1, idx));
      if (!keepAuto) setAutoRide(false);
      setTargetIdx(bounded);
      const nextX = stations[bounded]?.x ?? STATION_X[0];
      const p = physRef.current;
      p.activeTargetIdx = bounded;
      p.targetX = nextX;

      if (reducedRef.current) {
        p.trainX = nextX;
        p.velocity = 0;
        p.moving = false;
        setArrivedIdx(bounded);
        setIsMoving(false);
        return;
      }

      if (Math.abs(nextX - p.trainX) > 2) {
        if (!p.moving) {
          p.moving = true;
          setIsMoving(true);
          // Departure burst of cylinder steam!
          const trainLeft = p.trainX - TRAIN_STOP_ANCHOR_X;
          smokeRef.current?.emitSteamBurst(
            trainLeft + TRAIN_CYLINDER_LOCAL_X,
            RAIL_Y - TRAIN_WHEEL_BOTTOM_Y + TRAIN_CYLINDER_LOCAL_Y,
            14
          );
          if (soundOnRef.current) playSteamHiss(audioCtxRef.current, 0.48, 0.045);
        }
      } else {
        setArrivedIdx(bounded);
      }
    },
    [stations]
  );

  // Auto Ride sequencer: pauses comfortably after arrival so visitors can read each ticket
  useEffect(() => {
    if (!autoRide || isMoving || stations.length <= 1) return;
    const timer = setTimeout(() => {
      const next = (arrivedIdx + 1) % stations.length;
      goToStation(next, true);
    }, 4200);
    return () => clearTimeout(timer);
  }, [autoRide, isMoving, arrivedIdx, stations.length, goToStation]);

  // Unified 60 FPS Physics, Camera, Parallax, Rods & Smoke Loop (pauses off-viewport & hidden tabs)
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let visible = true;
    let rafId = 0;
    let lastTs = performance.now();

    const applyFrame = (dt: number) => {
      const p = physRef.current;
      p.timeSec += dt;

      const stageW = stage.clientWidth || 1000;
      const stageH = stage.clientHeight || 460;

      // Physically believable acceleration / cruise / smooth deceleration (supports reverse!)
      const diff = p.targetX - p.trainX;
      const absDiff = Math.abs(diff);

      if (absDiff > 0.8) {
        const dir = Math.sign(diff);
        const maxSpeed = 340; // px/sec in world space
        const decelDist = 240;
        const desiredSpeed =
          absDiff < decelDist
            ? Math.max(24, maxSpeed * Math.sqrt(absDiff / decelDist))
            : maxSpeed;
        const desiredVel = dir * desiredSpeed;
        const accel = desiredSpeed > Math.abs(p.velocity) ? 260 : 380;
        const dv = desiredVel - p.velocity;
        const maxStep = accel * dt;
        p.velocity += Math.abs(dv) > maxStep ? Math.sign(dv) * maxStep : dv;

        const stepDist = p.velocity * dt;
        if (Math.abs(stepDist) >= absDiff) {
          p.trainX = p.targetX;
          p.distance += diff;
          p.velocity = 0;
        } else {
          p.trainX += stepDist;
          p.distance += stepDist;
        }

        // Subtle rhythmic steam chug sound while accelerating/cruising
        if (soundOnRef.current && Math.abs(p.velocity) > 55) {
          p.chugTimer -= dt;
          if (p.chugTimer <= 0) {
            p.chugTimer = Math.max(0.24, 0.56 - Math.abs(p.velocity) / 900);
            playSteamHiss(audioCtxRef.current, 0.14, 0.018);
          }
        }
      } else if (p.moving) {
        // Precise platform arrival!
        p.trainX = p.targetX;
        p.velocity = 0;
        p.moving = false;
        setIsMoving(false);
        setArrivedIdx(p.activeTargetIdx);

        const trainLeft = p.trainX - TRAIN_STOP_ANCHOR_X;
        smokeRef.current?.emitSteamBurst(
          trainLeft + TRAIN_CYLINDER_LOCAL_X,
          RAIL_Y - TRAIN_WHEEL_BOTTOM_Y + TRAIN_CYLINDER_LOCAL_Y,
          18
        );
        if (soundOnRef.current) {
          playSteamHiss(audioCtxRef.current, 0.5, 0.04);
          playStationChime(audioCtxRef.current);
        }
      }

      const speedRatio = p.velocity / 340;

      // Update wheel rotation, synchronized connecting rods & subtle suspension bounce
      trainRef.current?.updateKinematics(p.distance, speedRatio, p.timeSec);

      // Compute camera scale & horizontal follow (or full Overview zoom-out)
      let scale = stageH / WORLD_HEIGHT;
      let targetCamX = 0;
      if (overviewRef.current) {
        scale = Math.min(stageW / WORLD_WIDTH, stageH / WORLD_HEIGHT);
        targetCamX = (WORLD_WIDTH - stageW / scale) / 2;
      } else {
        scale = Math.max(stageH / WORLD_HEIGHT, isMobile ? 0.68 : 0.85);
        const visibleWorldW = stageW / scale;
        const desiredCam = p.trainX - visibleWorldW * 0.56;
        const maxCam = Math.max(0, WORLD_WIDTH - visibleWorldW);
        targetCamX = Math.max(0, Math.min(maxCam, desiredCam));
      }

      if (reducedRef.current) {
        p.cameraX = targetCamX;
      } else {
        p.cameraX += (targetCamX - p.cameraX) * Math.min(1, dt * 4.2);
      }

      // Apply 1:1 world transform (viaduct + tracks + stations + train)
      const verticalOffset = (stageH - WORLD_HEIGHT * scale) / 2;
      if (worldLayerRef.current) {
        worldLayerRef.current.style.transform = `translate3d(${(-p.cameraX * scale).toFixed(1)}px, ${verticalOffset.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      }

      // Place train so its wheel bottoms (local y = 148) sit EXACTLY on RAIL_Y (390)
      const trainLeft = p.trainX - TRAIN_STOP_ANCHOR_X;
      const trainTop = RAIL_Y - TRAIN_WHEEL_BOTTOM_Y;
      if (trainWrapRef.current) {
        trainWrapRef.current.style.transform = `translate3d(${trainLeft.toFixed(1)}px, ${trainTop}px, 0)`;
      }

      // True layered parallax transforms
      const cx = p.cameraX;
      if (skyRef.current) skyRef.current.style.transform = `translate3d(${(-cx * 0.08).toFixed(1)}px, 0, 0)`;
      if (castleRef.current) castleRef.current.style.transform = `translate3d(${(-cx * 0.16).toFixed(1)}px, 0, 0)`;
      if (farMtnRef.current) farMtnRef.current.style.transform = `translate3d(${(-cx * 0.24).toFixed(1)}px, 0, 0)`;
      if (midMtnRef.current) midMtnRef.current.style.transform = `translate3d(${(-cx * 0.38).toFixed(1)}px, 0, 0)`;
      if (valleyRef.current) valleyRef.current.style.transform = `translate3d(${(-cx * 0.5).toFixed(1)}px, 0, 0)`;
      if (forestRef.current) forestRef.current.style.transform = `translate3d(${(-cx * 0.68).toFixed(1)}px, 0, 0)`;
      if (fogRef.current) {
        const mistDrift = Math.sin(p.timeSec * 0.32) * 28;
        fogRef.current.style.transform = `translate3d(${mistDrift.toFixed(1)}px, 0, 0)`;
      }

      // Dynamic chimney smoke intensity scaling with speed
      p.smokeTimer -= dt;
      if (p.smokeTimer <= 0 && !reducedRef.current) {
        p.smokeTimer = Math.abs(speedRatio) > 0.15 ? 0.055 : 0.2;
        smokeRef.current?.emitChimneySmoke(
          trainLeft + TRAIN_CHIMNEY_LOCAL_X,
          trainTop + TRAIN_CHIMNEY_LOCAL_Y,
          Math.abs(speedRatio)
        );
      }

      // Step smoke & valley mote particles on HTML5 Canvas
      smokeRef.current?.step(dt, p.cameraX, scale, verticalOffset, stageW, stageH);
    };

    const tick = (ts: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;
      applyFrame(dt);
    };

    const syncLoop = () => {
      cancelAnimationFrame(rafId);
      if (visible && !document.hidden) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    // Paint initial frame immediately
    applyFrame(0.016);

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        syncLoop();
      },
      { threshold: 0.05 }
    );
    if (sectionRef.current) io.observe(sectionRef.current);
    document.addEventListener("visibilitychange", syncLoop);
    syncLoop();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener("visibilitychange", syncLoop);
    };
  }, [isMobile]);

  const handlePrev = () => {
    if (targetIdx > 0) goToStation(targetIdx - 1);
  };
  const handleNextOrRestart = () => {
    if (targetIdx >= stations.length - 1) {
      goToStation(0);
    } else {
      goToStation(targetIdx + 1);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNextOrRestart();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === "Home") {
      e.preventDefault();
      goToStation(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goToStation(stations.length - 1);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const dx = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) < 42) return;
    if (dx < 0) handleNextOrRestart();
    else handlePrev();
  };

  const activeStation = stations[arrivedIdx] || stations[0];
  if (!activeStation) return null;
  const isFirst = targetIdx <= 0;
  const isLast = targetIdx >= stations.length - 1;

  return (
    <section
      id="experience"
      ref={sectionRef}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className="relative py-20 sm:py-24 px-4 sm:px-6 border-t border-gold/25 overflow-hidden outline-none"
    >
      <div className="relative z-10 mx-auto max-w-6xl">
        <ChapterHeading
          eyebrow="Chapter IV • The Highland Railway"
          title="The Journey Express"
          subtitle="A Journey Through Academic Foundations & Applied Engineering Milestones"
        />

        {/* Compact Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              disabled={isFirst}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-frame border border-gold/35 day-panel bg-[#0E1424]/90 text-gold-light hover:border-gold disabled:opacity-45 disabled:cursor-not-allowed font-cinzel text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Previous Station</span>
              <span className="sm:hidden">Prev</span>
            </button>

            <button
              type="button"
              onClick={handleNextOrRestart}
              className="bevel-gold inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-frame font-cinzel text-[11px] font-bold uppercase tracking-wider cursor-pointer"
            >
              {isLast ? (
                <>
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restart Journey</span>
                </>
              ) : (
                <>
                  <span>Next Station</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!recruiterMode && !reducedMotion && (
              <button
                type="button"
                onClick={() => setAutoRide((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-frame border font-cinzel text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                  autoRide
                    ? "border-candlelight bg-gold/20 text-candlelight"
                    : "border-gold/35 day-panel bg-[#0E1424]/90 text-gold-light hover:border-gold"
                }`}
              >
                {autoRide ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{autoRide ? "Pause Journey" : "Auto Ride"}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setOverview((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-frame border font-mono text-[10.5px] uppercase tracking-wider cursor-pointer transition-colors ${
                overview
                  ? "border-candlelight bg-gold/20 text-candlelight"
                  : "border-gold/35 day-panel bg-[#0E1424]/90 text-[var(--text-muted)] hover:border-gold hover:text-gold-light"
              }`}
            >
              {overview ? <Eye className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              <span>{overview ? "Follow Train" : "Journey Overview"}</span>
            </button>

            <button
              type="button"
              onClick={() => goToStation(0)}
              title="Restart at Platform I"
              aria-label="Restart Journey at Platform I"
              className="inline-flex items-center justify-center w-8 h-8 rounded-frame border border-gold/30 day-panel bg-[#0E1424]/90 text-gold-light hover:border-gold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={toggleSound}
              title={soundOn ? "Mute railway sound" : "Enable gentle steam & station chime"}
              aria-label={soundOn ? "Mute railway sound" : "Enable railway sound"}
              className={`inline-flex items-center justify-center w-8 h-8 rounded-frame border cursor-pointer transition-colors ${
                soundOn
                  ? "border-candlelight bg-gold/20 text-candlelight"
                  : "border-gold/30 day-panel bg-[#0E1424]/90 text-[var(--text-muted)] hover:text-gold-light"
              }`}
            >
              {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* CINEMATIC HIGHLAND RAILWAY STAGE (55-65% viewport presence) */}
        <div
          id="memory-vault"
          ref={stageRef}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className={`relative scroll-mt-24 w-full h-[340px] sm:h-[420px] lg:h-[470px] rounded-frame border-2 overflow-hidden ${
            isLumos
              ? "border-[#8A7045] shadow-[0_14px_40px_rgba(65,48,24,0.16)]"
              : "border-gold/45 shadow-[0_28px_80px_rgba(0,0,0,0.72)]"
          }`}
        >
          {/* Layered Scottish Highlands Parallax Backdrop */}
          <RailwayBackdrop
            isLumos={isLumos}
            skyRef={skyRef}
            castleRef={castleRef}
            farMtnRef={farMtnRef}
            midMtnRef={midMtnRef}
            valleyRef={valleyRef}
            forestRef={forestRef}
            fogRef={fogRef}
          />

          {/* 1:1 Scaled World Layer: Stone Viaduct + Tracks + Stations + Steam Train */}
          <div
            ref={worldLayerRef}
            className="absolute top-0 left-0 origin-top-left will-change-transform z-10"
            style={{ width: WORLD_WIDTH, height: WORLD_HEIGHT }}
          >
            <RailwayWorldTrack
              stations={stations}
              activeIdx={targetIdx}
              isLumos={isLumos}
              onSelectStation={(idx) => goToStation(idx)}
            />

            <div
              ref={trainWrapRef}
              className="pointer-events-none absolute top-0 left-0 will-change-transform z-20"
            >
              <RailwayTrain ref={trainRef} isLumos={isLumos} />
            </div>
          </div>

          {/* 60 FPS Smoke, Steam Bursts & Valley Motes Canvas */}
          <SmokeCanvas
            ref={smokeRef}
            isLumos={isLumos}
            isMobile={isMobile}
            disabled={reducedMotion || recruiterMode}
          />

          {/* Subtle In-Scene Status Pill */}
          <div className="day-inverse pointer-events-none absolute left-3.5 bottom-3 z-40 inline-flex items-center gap-2 px-3 py-1 rounded-frame border border-[#C9A45C]/50 bg-[#080C17]/85 backdrop-blur-sm font-mono text-[10px] uppercase tracking-widest text-[#FFDEA4]">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isMoving ? "bg-[#F4C978] animate-pulse" : "bg-emerald-400"
              }`}
            />
            <span>
              {isMoving
                ? `En Route to Platform ${stations[targetIdx]?.roman}...`
                : `Platform ${activeStation.roman} — ${activeStation.boardTitle}`}
            </span>
          </div>

          {/* Direct Station Quick-Select Pills inside top-right corner on mobile/desktop */}
          <div className="absolute right-3.5 top-3 z-40 flex items-center gap-1.5">
            {stations.map((st) => (
              <button
                key={st.exp.id}
                type="button"
                onClick={() => goToStation(st.idx)}
                aria-label={`Go to Platform ${st.roman}: ${st.boardTitle}`}
                className={`px-2 py-1 rounded-frame border font-cinzel text-[10px] font-bold transition-colors cursor-pointer ${
                  st.idx === targetIdx
                    ? "border-[#F4C978] bg-[#C9A45C] text-[#1A1205]"
                    : "day-inverse border-[#C9A45C]/45 bg-[#080C17]/80 text-[#FFDEA4] hover:border-[#F4C978]"
                }`}
              >
                {st.roman}
              </button>
            ))}
          </div>
        </div>

        {/* VINTAGE BOARDING TICKET BELOW THE LANDSCAPE */}
        <div className="mt-5">
          <BoardingTicket
            exp={activeStation.exp}
            platformRoman={activeStation.roman}
            index={activeStation.idx}
            total={stations.length}
            isFirst={isFirst}
            isLast={isLast}
            onPrev={handlePrev}
            onNextOrRestart={handleNextOrRestart}
            reducedMotion={reducedMotion || recruiterMode}
          />
        </div>
      </div>
    </section>
  );
}
