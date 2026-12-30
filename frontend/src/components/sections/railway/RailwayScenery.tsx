"use client";

import React from "react";
import type { Experience } from "@/types/portfolio";

export const WORLD_WIDTH = 2800;
export const WORLD_HEIGHT = 540;
/** Exact Y coordinate of the top edge of the metallic rail head */
export const RAIL_Y = 390;

export interface RailwayStationSpec {
  idx: number;
  x: number;
  roman: string;
  boardTitle: string;
  exp: Experience;
  isEducation: boolean;
}

interface RailwayBackdropProps {
  isLumos: boolean;
  skyRef: React.RefObject<HTMLDivElement | null>;
  castleRef: React.RefObject<HTMLDivElement | null>;
  farMtnRef: React.RefObject<HTMLDivElement | null>;
  midMtnRef: React.RefObject<HTMLDivElement | null>;
  valleyRef: React.RefObject<HTMLDivElement | null>;
  forestRef: React.RefObject<HTMLDivElement | null>;
  fogRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Viewport-scaled parallax Scottish Highlands sky, moon, castle, mountains, river & forest.
 * Positioned behind the 1:1 world-space viaduct & train layer.
 */
export function RailwayBackdrop({
  isLumos,
  skyRef,
  castleRef,
  farMtnRef,
  midMtnRef,
  valleyRef,
  forestRef,
  fogRef,
}: RailwayBackdropProps) {
  return (
    <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
      {/* Base Sky Gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: isLumos
            ? "linear-gradient(180deg, #C7BFA9 0%, #DFD6C0 42%, #EFE6D0 76%, #D7C8AA 100%)"
            : "linear-gradient(180deg, #050814 0%, #0A1326 36%, #14223B 68%, #1C2740 100%)",
        }}
      />

      {/* Layer 0: Stars, Glowing Full Moon & Drifting Clouds */}
      <div ref={skyRef} className="absolute top-0 left-0 h-full will-change-transform" style={{ width: WORLD_WIDTH }}>
        <svg width={WORLD_WIDTH} height="100%" viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`} preserveAspectRatio="xMinYMid slice">
          <defs>
            <radialGradient id="rwMoonGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={isLumos ? "#FFFDF5" : "#FFF8DF"} stopOpacity="0.95" />
              <stop offset="28%" stopColor={isLumos ? "#F7E6BF" : "#E8D7AD"} stopOpacity="0.44" />
              <stop offset="62%" stopColor={isLumos ? "#D7BC86" : "#8FA9D4"} stopOpacity="0.14" />
              <stop offset="100%" stopColor="#0A1326" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="rwMoonCore" cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#FFFDF2" />
              <stop offset="55%" stopColor="#F4E4B9" />
              <stop offset="100%" stopColor="#CBB485" />
            </radialGradient>
            <linearGradient id="rwCloud" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isLumos ? "#8C7D66" : "#344A73"} stopOpacity="0.3" />
              <stop offset="100%" stopColor={isLumos ? "#D8CCB4" : "#0A1326"} stopOpacity="0" />
            </linearGradient>
          </defs>

          {!isLumos &&
            Array.from({ length: 84 }).map((_, i) => {
              const sx = ((i * 197 + 43) % 2500) + 20;
              const sy = ((i * 61 + 19) % 210) + 12;
              const r = 0.7 + (i % 3) * 0.5;
              const op = 0.35 + ((i * 29) % 60) / 100;
              return <circle key={i} cx={sx} cy={sy} r={r} fill="#FFF7DE" opacity={op} />;
            })}

          {/* Full Moon with Atmospheric Bloom */}
          <g transform="translate(860 112)">
            <circle cx="0" cy="0" r="150" fill="url(#rwMoonGlow)" />
            <circle cx="0" cy="0" r="46" fill="url(#rwMoonCore)" />
            <circle cx="-13" cy="-8" r="9" fill="#B5A073" opacity="0.22" />
            <circle cx="15" cy="10" r="12" fill="#B5A073" opacity="0.18" />
            <circle cx="-4" cy="19" r="6" fill="#B5A073" opacity="0.16" />
          </g>

          {/* Subtle Cloud Bands */}
          <ellipse cx="380" cy="118" rx="220" ry="26" fill="url(#rwCloud)" />
          <ellipse cx="960" cy="138" rx="280" ry="30" fill="url(#rwCloud)" />
          <ellipse cx="1540" cy="96" rx="240" ry="24" fill="url(#rwCloud)" />
          <ellipse cx="2060" cy="134" rx="260" ry="28" fill="url(#rwCloud)" />
        </svg>
      </div>

      {/* Layer 1: Distant Illuminated Castle Silhouette on Highland Crag */}
      <div ref={castleRef} className="absolute top-0 left-0 h-full will-change-transform" style={{ width: WORLD_WIDTH }}>
        <svg width={WORLD_WIDTH} height="100%" viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`} preserveAspectRatio="xMinYMax slice">
          <g transform="translate(1060 116)" opacity={isLumos ? "0.5" : "0.92"}>
            <path d="M0 185 L58 126 L118 98 L184 86 L252 100 L318 136 L372 185 Z" fill={isLumos ? "#7B6E5B" : "#0C1426"} />
            <path
              d="M95 108 V52 L106 16 L117 52 V100 H134 V40 L147 2 L160 40 V94 H178 V58 L188 28 L198 58 V96 H216 V48 L228 18 L240 48 V112 H258 V74 L268 48 L278 74 V124 Z"
              fill={isLumos ? "#5D5242" : "#080E1C"}
            />
            {[
              [105, 58], [146, 46], [146, 62], [187, 64], [227, 54],
              [138, 84], [150, 84], [162, 84], [174, 84], [186, 84], [198, 84],
              [267, 80],
            ].map(([wx, wy], i) => (
              <rect key={i} x={wx} y={wy} width="3.2" height="6" rx="1" fill="#F6D28B" opacity={i % 3 === 0 ? "0.95" : "0.65"} />
            ))}
          </g>
        </svg>
      </div>

      {/* Layer 2: Far Mountains */}
      <div ref={farMtnRef} className="absolute top-0 left-0 h-full will-change-transform" style={{ width: WORLD_WIDTH }}>
        <svg width={WORLD_WIDTH} height="100%" viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`} preserveAspectRatio="xMinYMax slice">
          <path
            d="M0 395 L0 268 L140 206 L295 258 L460 182 L640 250 L820 198 L1020 260 L1210 176 L1420 254 L1610 194 L1820 262 L2020 186 L2210 248 L2420 200 L2640 266 L2800 220 L2800 395 Z"
            fill={isLumos ? "#B5AA94" : "#111E35"}
          />
        </svg>
      </div>

      {/* Layer 3: Mid Ridges */}
      <div ref={midMtnRef} className="absolute top-0 left-0 h-full will-change-transform" style={{ width: WORLD_WIDTH }}>
        <svg width={WORLD_WIDTH} height="100%" viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`} preserveAspectRatio="xMinYMax slice">
          <path
            d="M0 445 L0 310 L185 246 L360 308 L555 240 L740 312 L945 256 L1160 318 L1380 244 L1580 316 L1790 254 L2000 312 L2220 246 L2460 318 L2660 268 L2800 300 L2800 445 Z"
            fill={isLumos ? "#988B75" : "#0D1729"}
          />
        </svg>
      </div>

      {/* Layer 4: Deep Valley & Moon-Reflecting River */}
      <div ref={valleyRef} className="absolute top-0 left-0 h-full will-change-transform" style={{ width: WORLD_WIDTH }}>
        <svg width={WORLD_WIDTH} height="100%" viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`} preserveAspectRatio="xMinYMax slice">
          <defs>
            <linearGradient id="rwRiver" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={isLumos ? "#95A4AB" : "#1D3252"} />
              <stop offset="50%" stopColor={isLumos ? "#B8C4C4" : "#2D4A73"} />
              <stop offset="100%" stopColor={isLumos ? "#7E8F97" : "#0F1D33"} />
            </linearGradient>
          </defs>
          <rect x="0" y="420" width={WORLD_WIDTH} height="130" fill={isLumos ? "#7D7362" : "#070C17"} />
          <path d="M0 486 Q340 448 680 488 T1360 478 T2040 492 T2800 470 V540 H0 Z" fill="url(#rwRiver)" />
          {Array.from({ length: 30 }).map((_, i) => (
            <ellipse
              key={i}
              cx={90 + i * 92}
              cy={496 + (i % 3) * 10}
              rx={22 + (i % 4) * 9}
              ry="1.8"
              fill={isLumos ? "#FFF7E2" : "#D6E2F5"}
              opacity={i % 2 === 0 ? "0.26" : "0.14"}
            />
          ))}
        </svg>
      </div>

      {/* Layer 5: Dense Pine Forest Silhouettes */}
      <div ref={forestRef} className="absolute top-0 left-0 h-full will-change-transform" style={{ width: WORLD_WIDTH }}>
        <svg width={WORLD_WIDTH} height="100%" viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`} preserveAspectRatio="xMinYMax slice">
          {Array.from({ length: 70 }).map((_, i) => {
            const tx = i * 41 + ((i * 17) % 14);
            const h = 44 + ((i * 23) % 34);
            const baseY = 472 + ((i * 7) % 18);
            const w = 13 + (i % 3) * 4;
            return (
              <polygon
                key={i}
                points={`${tx},${baseY - h} ${tx - w},${baseY} ${tx + w},${baseY}`}
                fill={isLumos ? (i % 2 === 0 ? "#5F5948" : "#6F6854") : (i % 2 === 0 ? "#060B15" : "#0A1322")}
              />
            );
          })}
        </svg>
      </div>

      {/* Layer 6: Slow Volumetric Fog */}
      <div
        ref={fogRef}
        className="absolute -left-24 -right-24 bottom-0 h-[175px] will-change-transform"
        style={{
          background: isLumos
            ? "linear-gradient(180deg, rgba(238,229,208,0) 0%, rgba(238,229,208,0.34) 55%, rgba(220,208,184,0.48) 100%)"
            : "linear-gradient(180deg, rgba(16,28,48,0) 0%, rgba(145,172,212,0.13) 48%, rgba(18,28,48,0.22) 100%)",
        }}
      />
    </div>
  );
}

interface RailwayWorldTrackProps {
  stations: RailwayStationSpec[];
  activeIdx: number;
  isLumos: boolean;
  onSelectStation: (idx: number) => void;
}

const ARCH_WIDTH = 175;
const ARCH_COUNT = Math.ceil(WORLD_WIDTH / ARCH_WIDTH);
const SLEEPER_COUNT = Math.floor(WORLD_WIDTH / 26);

/**
 * 1:1 world-space Victorian stone viaduct, ballast bed, wooden sleepers,
 * metallic steel rails (top edge EXACTLY at RAIL_Y = 390), and 4 interactive stations.
 */
export function RailwayWorldTrack({
  stations,
  activeIdx,
  isLumos,
  onSelectStation,
}: RailwayWorldTrackProps) {
  const viaductPath = [
    `M0 ${RAIL_Y + 8} H${WORLD_WIDTH} V${WORLD_HEIGHT} H0 Z`,
    ...Array.from({ length: ARCH_COUNT }).map((_, i) => {
      const archLeft = i * ARCH_WIDTH + 22;
      const archRight = (i + 1) * ARCH_WIDTH - 22;
      const rx = (archRight - archLeft) / 2;
      return `M${archLeft} ${WORLD_HEIGHT} V472 A ${rx} 50 0 0 1 ${archRight} 472 V${WORLD_HEIGHT} Z`;
    }),
  ].join(" ");

  return (
    <svg
      width={WORLD_WIDTH}
      height={WORLD_HEIGHT}
      viewBox={`0 0 ${WORLD_WIDTH} ${WORLD_HEIGHT}`}
      className="absolute inset-0 w-full h-full pointer-events-auto"
    >
      <defs>
        <pattern id="viaductBrick" width="44" height="24" patternUnits="userSpaceOnUse">
          <rect width="44" height="24" fill={isLumos ? "#9B8A70" : "#252936"} />
          <rect x="1" y="1" width="20" height="10" fill={isLumos ? "#AC9A7E" : "#2D3242"} />
          <rect x="23" y="1" width="20" height="10" fill={isLumos ? "#A29075" : "#282D3B"} />
          <rect x="-10" y="13" width="20" height="10" fill={isLumos ? "#A59378" : "#2B3040"} />
          <rect x="12" y="13" width="20" height="10" fill={isLumos ? "#B2A084" : "#303647"} />
          <rect x="34" y="13" width="20" height="10" fill={isLumos ? "#9E8C72" : "#272C3A"} />
        </pattern>
        <linearGradient id="railSteel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#E4EAF5" />
          <stop offset="45%" stopColor="#7C8599" />
          <stop offset="100%" stopColor="#282D3A" />
        </linearGradient>
        <linearGradient id="viaductShadow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE8A6" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#F4C978" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#F4C978" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="activeStationWash" cx="50%" cy="72%" r="52%">
          <stop offset="0%" stopColor="#F4C978" stopOpacity="0.32" />
          <stop offset="60%" stopColor="#F4C978" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#F4C978" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Stone Viaduct Arches (clean evenodd cutouts) */}
      <path
        d={viaductPath}
        fill="url(#viaductBrick)"
        fillRule="evenodd"
        stroke={isLumos ? "#6E5D43" : "#151924"}
        strokeWidth="1.4"
      />

      {/* Keystones, Moss & Pier Highlights */}
      {Array.from({ length: ARCH_COUNT }).map((_, i) => {
        const px = i * ARCH_WIDTH;
        const archCenter = px + ARCH_WIDTH / 2;
        return (
          <g key={i} pointerEvents="none">
            <polygon
              points={`${archCenter - 7},414 ${archCenter + 7},414 ${archCenter + 5},428 ${archCenter - 5},428`}
              fill={isLumos ? "#C2B295" : "#40475A"}
              stroke={isLumos ? "#6E5D43" : "#151924"}
              strokeWidth="0.9"
            />
            {i % 2 === 0 && (
              <path
                d={`M${px + 8} ${RAIL_Y + 12} Q${px + 18} ${RAIL_Y + 26} ${px + 28} ${RAIL_Y + 14} Q${px + 38} ${RAIL_Y + 24} ${px + 48} ${RAIL_Y + 12} Z`}
                fill={isLumos ? "#5A6B4A" : "#1A2E25"}
                opacity="0.72"
              />
            )}
            <rect
              x={px + 2}
              y={RAIL_Y + 14}
              width="5"
              height="136"
              fill={isLumos ? "#C9B89C" : "#4A5268"}
              opacity="0.16"
            />
          </g>
        );
      })}

      {/* Upper Viaduct Cornice & Drop Shadow */}
      <rect x="0" y={RAIL_Y + 6} width={WORLD_WIDTH} height="7" fill={isLumos ? "#C5B498" : "#3E4457"} />
      <rect x="0" y={RAIL_Y + 13} width={WORLD_WIDTH} height="10" fill="url(#viaductShadow)" />

      {/* Gravel Ballast Bed & Individual Wooden Sleepers */}
      <rect x="0" y={RAIL_Y + 1} width={WORLD_WIDTH} height="6" fill={isLumos ? "#6D6252" : "#1B1E28"} />
      {Array.from({ length: SLEEPER_COUNT }).map((_, i) => (
        <rect
          key={i}
          x={i * 26}
          y={RAIL_Y + 2}
          width="14"
          height="5"
          rx="0.8"
          fill={isLumos ? "#5C4028" : "#35261A"}
        />
      ))}

      {/* Twin Metallic Railway Tracks (top edge EXACTLY at RAIL_Y = 390) */}
      <rect x="0" y={RAIL_Y} width={WORLD_WIDTH} height="3.2" fill="url(#railSteel)" />
      <rect x="0" y={RAIL_Y - 0.6} width={WORLD_WIDTH} height="1" fill="#F0F4FF" opacity="0.65" />

      {/* 4 Miniature Victorian Railway Stations */}
      {stations.map((st) => {
        const isActive = st.idx === activeIdx;
        const accent = st.isEducation ? "#F4C978" : "#8BB4D9";
        const signalColor = isActive ? "#4ADE80" : "#B83A44";
        const shortDate = st.exp.period.replace(/\s+/g, " ");

        return (
          <g
            key={st.exp.id}
            transform={`translate(${st.x} 0)`}
            onClick={() => onSelectStation(st.idx)}
            role="button"
            tabIndex={0}
            aria-label={`Platform ${st.roman}: ${st.boardTitle} (${shortDate})`}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectStation(st.idx);
              }
            }}
            className="cursor-pointer outline-none"
          >
            {isActive && (
              <ellipse cx="0" cy={RAIL_Y - 40} rx="168" ry="122" fill="url(#activeStationWash)" />
            )}

            {/* Raised Stone Platform Deck */}
            <rect
              x="-128"
              y={RAIL_Y - 12}
              width="256"
              height="11"
              rx="1"
              fill={isLumos ? "#B6A58A" : "#34394A"}
              stroke={isActive ? accent : isLumos ? "#7A694F" : "#1C202E"}
              strokeWidth={isActive ? "1.3" : "0.9"}
            />
            <line
              x1="-126"
              y1={RAIL_Y - 11}
              x2="126"
              y2={RAIL_Y - 11}
              stroke={isActive ? accent : "#9E8456"}
              strokeWidth="1.6"
              opacity={isActive ? "0.95" : "0.45"}
            />

            {/* Victorian Station Shelter Canopy */}
            <g opacity={isActive ? 1 : 0.72}>
              <rect
                x="-76"
                y={RAIL_Y - 76}
                width="152"
                height="64"
                fill={isLumos ? "#7A6043" : "#1A1E2B"}
                stroke={isActive ? accent : "#4E473D"}
                strokeWidth="1.2"
              />
              {[-58, -22, 14, 50].map((wx) => (
                <rect
                  key={wx}
                  x={wx}
                  y={RAIL_Y - 64}
                  width="18"
                  height="30"
                  rx="3"
                  fill={isActive ? "#F4C978" : "#2D384F"}
                  opacity={isActive ? "0.48" : "0.42"}
                  stroke={isActive ? "#F6D28B" : "#444D63"}
                  strokeWidth="0.8"
                />
              ))}
              {[-106, -74, 74, 106].map((cx) => (
                <rect key={cx} x={cx - 2} y={RAIL_Y - 82} width="4" height="70" fill={isLumos ? "#3F352A" : "#252936"} />
              ))}
              <path
                d={`M-124 ${RAIL_Y - 80} L-108 ${RAIL_Y - 102} H108 L124 ${RAIL_Y - 80} Z`}
                fill={isActive ? "#4A1822" : isLumos ? "#5D4B38" : "#1B2130"}
                stroke={isActive ? accent : "#6B5D45"}
                strokeWidth="1.5"
              />
              <line x1="-108" y1={RAIL_Y - 102} x2="108" y2={RAIL_Y - 102} stroke={isActive ? "#F6D28B" : "#8A7652"} strokeWidth="2" />
            </g>

            {/* Vintage Wooden Station Nameboard */}
            <g transform={`translate(0 ${RAIL_Y - 144})`} aria-hidden="true">
              <rect x="-78" y="38" width="4" height="24" fill="#3D2A1A" />
              <rect x="74" y="38" width="4" height="24" fill="#3D2A1A" />
              <rect
                x="-104"
                y="-6"
                width="208"
                height="46"
                rx="4"
                fill={isActive ? "#2A1216" : isLumos ? "#3D2B1D" : "#121622"}
                stroke={isActive ? "#F6D28B" : accent}
                strokeWidth={isActive ? "2.4" : "1.2"}
              />
              <text
                x="0"
                y="7"
                textAnchor="middle"
                fill={isActive ? "#F6D28B" : "#B8AE9B"}
                fontFamily="monospace"
                fontSize="8.8"
                fontWeight="700"
                letterSpacing="1.5"
              >
                {`PLATFORM ${st.roman} • ${st.isEducation ? "EDUCATION" : "INTERNSHIP"}`}
              </text>
              <text
                x="0"
                y="24"
                textAnchor="middle"
                fill={isActive ? "#FFF6DE" : "#DCD3C0"}
                fontFamily="Georgia, serif"
                fontSize="13.5"
                fontWeight="700"
                letterSpacing="0.7"
              >
                {st.boardTitle.toUpperCase()}
              </text>
              <text
                x="0"
                y="34.5"
                textAnchor="middle"
                fill={isActive ? "#E8C176" : "#9E9583"}
                fontFamily="monospace"
                fontSize="8"
              >
                {shortDate}
              </text>
            </g>

            {/* Twin Glowing Victorian Lanterns */}
            {[-114, 114].map((lx) => (
              <g key={lx} transform={`translate(${lx} ${RAIL_Y - 12})`}>
                <rect x="-2" y="-58" width="4" height="58" fill="#1F222D" />
                <circle cx="0" cy="-62" r={isActive ? "38" : "18"} fill="url(#lanternGlow)" opacity={isActive ? "1" : "0.4"} />
                <polygon points="-5,-57 5,-57 7,-66 -7,-66" fill="#2A2D38" stroke="#C9A45C" strokeWidth="0.9" />
                <circle cx="0" cy="-62" r={isActive ? "4.2" : "2.6"} fill={isActive ? "#FFF5C2" : "#D4A85B"} />
              </g>
            ))}

            {/* Working Semaphore Railway Signal */}
            <g transform={`translate(138 ${RAIL_Y - 12})`}>
              <rect x="-2.2" y="-94" width="4.4" height="94" fill="#282E3B" stroke="#535A6E" strokeWidth="0.6" />
              <circle cx="0" cy="-82" r={isActive ? "16" : "8"} fill={signalColor} opacity={isActive ? "0.36" : "0.18"} />
              <circle cx="0" cy="-82" r="4.4" fill={signalColor} stroke="#181B24" strokeWidth="1" />
              <g transform={`rotate(${isActive ? -34 : 0} 0 -78)`}>
                <rect x="0" y="-81" width="26" height="6" rx="1" fill="#8C1D2A" stroke="#F4C978" strokeWidth="0.7" />
                <rect x="17" y="-81" width="4" height="6" fill="#F6EDD6" />
              </g>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
