"use client";

import React, { useImperativeHandle, useRef } from "react";

export const TRAIN_WIDTH = 660;
export const TRAIN_HEIGHT = 160;
/** Local Y of wheel bottoms inside viewBox (must align exactly with world RAIL_Y) */
export const TRAIN_WHEEL_BOTTOM_Y = 148;
/** Local X of chimney smoke emitter inside viewBox */
export const TRAIN_CHIMNEY_LOCAL_X = 588;
export const TRAIN_CHIMNEY_LOCAL_Y = 24;
/** Local X of cylinder steam jet emitter */
export const TRAIN_CYLINDER_LOCAL_X = 562;
export const TRAIN_CYLINDER_LOCAL_Y = 136;
/** Offset from train left edge to the front-center of the locomotive stopping at a station */
export const TRAIN_STOP_ANCHOR_X = 535;
/** Radius of the three main coupled driving wheels */
export const DRIVER_WHEEL_RADIUS = 18;
export const SMALL_WHEEL_RADIUS = 10;

const DRIVER_CENTERS_X = [456, 502, 548];
const CRANK_RADIUS = 7.5;
const DRIVER_CY = 130;
const SMALL_CY = 138;
const SMALL_WHEEL_CENTERS_X = [36, 68, 152, 184, 212, 244, 326, 358, 392, 594, 624];

export interface RailwayTrainHandle {
  /** Imperatively updates wheel rotations, connecting rods, and subtle bounce at 60 FPS */
  updateKinematics: (distancePx: number, speedRatio: number, timeSec: number) => void;
}

interface RailwayTrainProps {
  isLumos?: boolean;
}

export const RailwayTrain = React.forwardRef<RailwayTrainHandle, RailwayTrainProps>(
  function RailwayTrain({ isLumos = false }, ref) {
    const bodyGroupRef = useRef<SVGGElement | null>(null);
    const driverRefs = useRef<(SVGGElement | null)[]>([]);
    const smallWheelRefs = useRef<(SVGGElement | null)[]>([]);
    const couplingRodRef = useRef<SVGRectElement | null>(null);
    const mainRodRef = useRef<SVGLineElement | null>(null);
    const pistonRodRef = useRef<SVGLineElement | null>(null);
    const headlampConeRef = useRef<SVGPolygonElement | null>(null);

    useImperativeHandle(ref, () => ({
      updateKinematics(distancePx: number, speedRatio: number, timeSec: number) {
        const driverAngleRad = distancePx / DRIVER_WHEEL_RADIUS;
        const driverAngleDeg = (driverAngleRad * 180) / Math.PI;
        const smallAngleDeg = ((distancePx / SMALL_WHEEL_RADIUS) * 180) / Math.PI;

        // Rotate large coupled driving wheels
        DRIVER_CENTERS_X.forEach((cx, i) => {
          const el = driverRefs.current[i];
          if (el) {
            el.setAttribute("transform", `rotate(${driverAngleDeg.toFixed(2)} ${cx} ${DRIVER_CY})`);
          }
        });

        // Rotate bogie, tender & carriage wheels
        SMALL_WHEEL_CENTERS_X.forEach((cx, i) => {
          const el = smallWheelRefs.current[i];
          if (el) {
            el.setAttribute("transform", `rotate(${smallAngleDeg.toFixed(2)} ${cx} ${SMALL_CY})`);
          }
        });

        // Mechanically synchronized horizontal coupling rod pinned to crank offset
        const pinDx = Math.cos(driverAngleRad) * CRANK_RADIUS;
        const pinDy = Math.sin(driverAngleRad) * CRANK_RADIUS;

        if (couplingRodRef.current) {
          couplingRodRef.current.setAttribute("x", (DRIVER_CENTERS_X[0] + pinDx - 5).toFixed(2));
          couplingRodRef.current.setAttribute("y", (DRIVER_CY + pinDy - 3).toFixed(2));
        }

        // Main connecting rod from middle driver crank pin to forward piston crosshead
        const midPinX = DRIVER_CENTERS_X[1] + pinDx;
        const midPinY = DRIVER_CY + pinDy;
        const crossheadX = 576 + Math.cos(driverAngleRad) * (CRANK_RADIUS * 0.72);
        const crossheadY = DRIVER_CY + 3;

        if (mainRodRef.current) {
          mainRodRef.current.setAttribute("x1", midPinX.toFixed(2));
          mainRodRef.current.setAttribute("y1", midPinY.toFixed(2));
          mainRodRef.current.setAttribute("x2", crossheadX.toFixed(2));
          mainRodRef.current.setAttribute("y2", crossheadY.toFixed(2));
        }

        if (pistonRodRef.current) {
          pistonRodRef.current.setAttribute("x1", crossheadX.toFixed(2));
          pistonRodRef.current.setAttribute("x2", "608");
        }

        // Subtle mechanical suspension vibration proportional to speed
        if (bodyGroupRef.current) {
          const clamped = Math.min(Math.abs(speedRatio), 1);
          const bounce = clamped > 0.01 ? Math.sin(timeSec * 20) * (0.4 + clamped * 1.1) : Math.sin(timeSec * 2.2) * 0.16;
          bodyGroupRef.current.setAttribute("transform", `translate(0 ${bounce.toFixed(2)})`);
        }

        // Headlamp subtly brightens when moving fast
        if (headlampConeRef.current) {
          const clamped = Math.min(Math.abs(speedRatio), 1);
          const opacity = isLumos ? 0.16 + clamped * 0.12 : 0.34 + clamped * 0.24;
          headlampConeRef.current.setAttribute("opacity", opacity.toFixed(2));
        }
      },
    }));

    return (
      <svg
        width={TRAIN_WIDTH}
        height={TRAIN_HEIGHT}
        viewBox={`0 0 ${TRAIN_WIDTH} ${TRAIN_HEIGHT}`}
        fill="none"
        className="overflow-visible select-none"
        style={{ filter: "drop-shadow(0 8px 18px rgba(0, 0, 0, 0.65))" }}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="locoBurgundy" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9A2635" />
            <stop offset="32%" stopColor="#6D1924" />
            <stop offset="78%" stopColor="#461018" />
            <stop offset="100%" stopColor="#28080D" />
          </linearGradient>
          <linearGradient id="locoBoiler" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4E5566" />
            <stop offset="18%" stopColor="#262B36" />
            <stop offset="56%" stopColor="#14171F" />
            <stop offset="100%" stopColor="#090B10" />
          </linearGradient>
          <linearGradient id="brassTrim" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF0BC" />
            <stop offset="45%" stopColor="#D8B165" />
            <stop offset="100%" stopColor="#7A5A1E" />
          </linearGradient>
          <linearGradient id="coachWindow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFF2B8" />
            <stop offset="55%" stopColor="#F4BE63" />
            <stop offset="100%" stopColor="#C4782B" />
          </linearGradient>
          <linearGradient id="coachRoof" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B3D4A" />
            <stop offset="100%" stopColor="#14161E" />
          </linearGradient>
          <linearGradient id="headlampBeam" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFF5C8" stopOpacity="0.88" />
            <stop offset="35%" stopColor="#F4C978" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#F4C978" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="wheelMetal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#8992A6" />
            <stop offset="50%" stopColor="#2C3240" />
            <stop offset="100%" stopColor="#12151E" />
          </linearGradient>
          <radialGradient id="windowBloom" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#F4C978" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#F4C978" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Forward Headlamp Volumetric Beam */}
        <polygon
          ref={headlampConeRef}
          points="634,88 860,34 860,152 634,98"
          fill="url(#headlampBeam)"
          opacity={isLumos ? "0.18" : "0.38"}
        />

        {/* Dynamic Suspension Body Group */}
        <g ref={bodyGroupRef}>
          {/* === CARRIAGE 2 (Rear Passenger Coach) === */}
          <g>
            {/* Clerestory Roof */}
            <path d="M12 66 Q76 54 140 66 V72 H12 Z" fill="url(#coachRoof)" stroke="#5C6070" strokeWidth="0.7" />
            <rect x="28" y="57" width="96" height="5" rx="2" fill="#2A2E3B" />
            {/* Coach Body */}
            <rect x="14" y="72" width="124" height="54" rx="2" fill="url(#locoBurgundy)" stroke="#C9A45C" strokeWidth="1.1" />
            {/* Cream/Gold Waistband */}
            <rect x="14" y="102" width="124" height="3" fill="url(#brassTrim)" />
            <rect x="14" y="76" width="124" height="2" fill="url(#brassTrim)" opacity="0.7" />
            {/* Lower Skirt & Frame */}
            <rect x="10" y="125" width="132" height="7" rx="1" fill="#171923" />
            {/* Warm Illuminated Compartment Windows */}
            {[24, 46, 68, 90, 112].map((wx) => (
              <g key={wx}>
                <rect x={wx - 4} y="79" width="24" height="25" fill="url(#windowBloom)" />
                <rect x={wx} y="82" width="16" height="17" rx="1.8" fill="url(#coachWindow)" stroke="#C9A45C" strokeWidth="0.9" />
                <line x1={wx + 8} y1="82" x2={wx + 8} y2="99" stroke="#6E3B18" strokeWidth="0.7" opacity="0.55" />
                <rect x={wx + 1.5} y="83.5" width="5" height="6" fill="#FFFFFF" opacity="0.28" />
              </g>
            ))}
            {/* Gold Emblem Crest */}
            <circle cx="76" cy="115" r="5" fill="#1E1418" stroke="url(#brassTrim)" strokeWidth="1.1" />
            <circle cx="76" cy="115" r="2" fill="#F4C978" />
            {/* Gangway Coupling */}
            <rect x="138" y="84" width="14" height="40" fill="#191B24" stroke="#363B4D" strokeWidth="0.8" />
          </g>

          {/* === CARRIAGE 1 (Middle Passenger Coach) === */}
          <g>
            <path d="M150 66 Q216 54 282 66 V72 H150 Z" fill="url(#coachRoof)" stroke="#5C6070" strokeWidth="0.7" />
            <rect x="168" y="57" width="96" height="5" rx="2" fill="#2A2E3B" />
            <rect x="152" y="72" width="128" height="54" rx="2" fill="url(#locoBurgundy)" stroke="#C9A45C" strokeWidth="1.1" />
            <rect x="152" y="102" width="128" height="3" fill="url(#brassTrim)" />
            <rect x="152" y="76" width="128" height="2" fill="url(#brassTrim)" opacity="0.7" />
            <rect x="148" y="125" width="136" height="7" rx="1" fill="#171923" />
            {[164, 186, 208, 230, 252].map((wx) => (
              <g key={wx}>
                <rect x={wx - 4} y="79" width="24" height="25" fill="url(#windowBloom)" />
                <rect x={wx} y="82" width="16" height="17" rx="1.8" fill="url(#coachWindow)" stroke="#C9A45C" strokeWidth="0.9" />
                <line x1={wx + 8} y1="82" x2={wx + 8} y2="99" stroke="#6E3B18" strokeWidth="0.7" opacity="0.55" />
                <rect x={wx + 1.5} y="83.5" width="5" height="6" fill="#FFFFFF" opacity="0.28" />
              </g>
            ))}
            <circle cx="216" cy="115" r="5" fill="#1E1418" stroke="url(#brassTrim)" strokeWidth="1.1" />
            <circle cx="216" cy="115" r="2" fill="#F4C978" />
            {/* Coupling to Coal Tender */}
            <rect x="280" y="114" width="20" height="8" rx="1" fill="#2A2F3D" />
            <line x1="280" y1="118" x2="300" y2="118" stroke="#C9A45C" strokeWidth="1.2" />
          </g>

          {/* === COAL TENDER === */}
          <g>
            {/* Piled coal mound */}
            <path d="M308 82 Q328 66 346 72 Q368 62 396 76 Q408 78 410 86 H308 Z" fill="#171920" stroke="#303546" strokeWidth="0.9" />
            <rect x="302" y="84" width="108" height="40" rx="2" fill="url(#locoBurgundy)" stroke="#C9A45C" strokeWidth="1.2" />
            <rect x="302" y="88" width="108" height="2" fill="url(#brassTrim)" />
            <rect x="302" y="114" width="108" height="2.4" fill="url(#brassTrim)" />
            {/* Emblem on tender */}
            <rect x="328" y="96" width="56" height="12" rx="1" fill="none" stroke="url(#brassTrim)" strokeWidth="0.9" opacity="0.85" />
            <rect x="298" y="124" width="116" height="8" rx="1" fill="#14161F" />
            {/* Tender-to-Cab Drawbar */}
            <rect x="410" y="115" width="14" height="7" fill="#232734" />
          </g>

          {/* === VICTORIAN STEAM LOCOMOTIVE (4-6-0 Style) === */}
          <g>
            {/* Engineer Cab */}
            <path d="M416 62 H478 L480 56 H412 Z" fill="#1C202B" stroke="#C9A45C" strokeWidth="0.9" />
            <rect x="420" y="62" width="56" height="58" rx="1.5" fill="url(#locoBurgundy)" stroke="#C9A45C" strokeWidth="1.3" />
            {/* Glowing Arched Cab Windows */}
            <rect x="428" y="70" width="18" height="22" rx="4" fill="url(#coachWindow)" stroke="#D8B165" strokeWidth="1.2" />
            <rect x="451" y="70" width="18" height="22" rx="4" fill="url(#coachWindow)" stroke="#D8B165" strokeWidth="1.2" />
            {/* Cab gold panel trim */}
            <rect x="424" y="97" width="48" height="18" rx="1" fill="none" stroke="url(#brassTrim)" strokeWidth="0.9" />

            {/* Black Cylindrical Boiler Barrel */}
            <rect x="476" y="62" width="102" height="44" rx="4" fill="url(#locoBoiler)" stroke="#3D4354" strokeWidth="0.9" />
            {/* Decorative Brass Boiler Bands */}
            {[494, 514, 536, 558].map((bx) => (
              <rect key={bx} x={bx} y="62" width="3.5" height="44" fill="url(#brassTrim)" />
            ))}
            {/* Brass Steam Whistle / Safety Valve Dome */}
            <path d="M490 62 Q498 44 506 62 Z" fill="url(#brassTrim)" stroke="#6D4F18" strokeWidth="0.8" />
            <path d="M526 62 Q539 41 552 62 Z" fill="url(#locoBoiler)" stroke="url(#brassTrim)" strokeWidth="1.3" />
            <ellipse cx="539" cy="54" rx="8" ry="2.2" fill="#FFF0BC" opacity="0.22" />

            {/* Smokebox & Flared Chimney */}
            <rect x="572" y="59" width="42" height="49" rx="3" fill="url(#locoBoiler)" stroke="#4E5566" strokeWidth="0.9" />
            {/* Chimney Stack */}
            <path d="M582 59 L580 30 H596 L594 59 Z" fill="#171A23" stroke="#C9A45C" strokeWidth="1" />
            <path d="M576 30 Q588 23 600 30 L597 34 H579 Z" fill="url(#brassTrim)" />
            <ellipse cx="588" cy="27" rx="10" ry="2.2" fill="#1A1C24" />
            {/* Smokebox front face & brass star/dart */}
            <path d="M614 63 Q626 83 614 104 Z" fill="#1E222E" stroke="#4D5468" strokeWidth="0.9" />
            <line x1="617" y1="76" x2="621" y2="83" stroke="url(#brassTrim)" strokeWidth="1.4" />
            <line x1="617" y1="90" x2="621" y2="83" stroke="url(#brassTrim)" strokeWidth="1.4" />

            {/* Forward Brass Headlamp */}
            <rect x="615" y="79" width="12" height="14" rx="2" fill="url(#brassTrim)" />
            <circle cx="628" cy="86" r="6" fill="#FFF8D2" />
            <circle cx="628" cy="86" r="10" fill="url(#windowBloom)" />

            {/* Burgundy Running Board / Splashers */}
            <path d="M416 116 H632 L636 125 H416 Z" fill="url(#locoBurgundy)" stroke="#C9A45C" strokeWidth="1.1" />
            <rect x="416" y="106" width="212" height="5" fill="#181B25" />
            {/* Arch Wheel Splashers over drivers */}
            {DRIVER_CENTERS_X.map((cx) => (
              <path
                key={cx}
                d={`M${cx - 21} 118 A21 18 0 0 1 ${cx + 21} 118`}
                fill="none"
                stroke="url(#brassTrim)"
                strokeWidth="2.2"
              />
            ))}

            {/* Front Cylinder Chest */}
            <rect x="578" y="118" width="38" height="22" rx="3" fill="url(#locoBoiler)" stroke="url(#brassTrim)" strokeWidth="1.1" />
            <circle cx="597" cy="129" r="5" fill="#2A2F3F" stroke="#C9A45C" strokeWidth="0.9" />

            {/* Buffer Beam & Cowcatcher */}
            <rect x="630" y="111" width="10" height="18" rx="1" fill="#8C1D2A" stroke="url(#brassTrim)" strokeWidth="1" />
            <path d="M634 129 L652 145 H634 Z" fill="#1D202C" stroke="#C9A45C" strokeWidth="1.1" />
            <line x1="636" y1="133" x2="646" y2="145" stroke="#4D556A" strokeWidth="1" />
            <line x1="640" y1="130" x2="650" y2="145" stroke="#4D556A" strokeWidth="1" />
          </g>
        </g>

        {/* === SMALL WHEELS (Carriages, Tender & Front Bogie) === */}
        {SMALL_WHEEL_CENTERS_X.map((cx, idx) => (
          <g
            key={cx}
            ref={(el) => {
              smallWheelRefs.current[idx] = el;
            }}
          >
            <circle cx={cx} cy={SMALL_CY} r={SMALL_WHEEL_RADIUS} fill="url(#wheelMetal)" stroke="#D8B165" strokeWidth="1.4" />
            <circle cx={cx} cy={SMALL_CY} r="6.5" fill="#181B24" />
            <line x1={cx - 6.5} y1={SMALL_CY} x2={cx + 6.5} y2={SMALL_CY} stroke="#9BA4B8" strokeWidth="1.2" />
            <line x1={cx} y1={SMALL_CY - 6.5} x2={cx} y2={SMALL_CY + 6.5} stroke="#9BA4B8" strokeWidth="1.2" />
            <circle cx={cx} cy={SMALL_CY} r="2.2" fill="#E8C176" />
          </g>
        ))}

        {/* === LARGE COUPLED DRIVING WHEELS (Exact Bottom = 148) === */}
        {DRIVER_CENTERS_X.map((cx, idx) => (
          <g
            key={cx}
            ref={(el) => {
              driverRefs.current[idx] = el;
            }}
          >
            <circle cx={cx} cy={DRIVER_CY} r={DRIVER_WHEEL_RADIUS} fill="url(#wheelMetal)" stroke="#E8C176" strokeWidth="2" />
            <circle cx={cx} cy={DRIVER_CY} r="13.5" fill="#181B24" stroke="#641C23" strokeWidth="1.5" />
            {/* 10 Radial Metallic Spokes */}
            {Array.from({ length: 10 }).map((_, s) => {
              const a = (s * Math.PI) / 5;
              return (
                <line
                  key={s}
                  x1={cx}
                  y1={DRIVER_CY}
                  x2={(cx + Math.cos(a) * 13.5).toFixed(1)}
                  y2={(DRIVER_CY + Math.sin(a) * 13.5).toFixed(1)}
                  stroke="#A8B0C2"
                  strokeWidth="1.2"
                />
              );
            })}
            {/* Counterweight Crescent */}
            <path
              d={`M${cx - 8} ${DRIVER_CY - 10} A13 13 0 0 1 ${cx + 8} ${DRIVER_CY - 10} L${cx} ${DRIVER_CY} Z`}
              fill="#6D1924"
              opacity="0.85"
            />
            <circle cx={cx} cy={DRIVER_CY} r="3.4" fill="#F4C978" />
            {/* Crank Pin Marker */}
            <circle cx={cx + CRANK_RADIUS} cy={DRIVER_CY} r="2.5" fill="#FFF0C4" stroke="#5A3E12" strokeWidth="0.7" />
          </g>
        ))}

        {/* === MECHANICALLY SYNCHRONIZED RODS === */}
        <line
          ref={pistonRodRef}
          x1="576"
          y1={DRIVER_CY + 3}
          x2="608"
          y2={DRIVER_CY + 3}
          stroke="#CBD2E0"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <line
          ref={mainRodRef}
          x1={DRIVER_CENTERS_X[1] + CRANK_RADIUS}
          y1={DRIVER_CY}
          x2="576"
          y2={DRIVER_CY + 3}
          stroke="#E0E5F0"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <rect
          ref={couplingRodRef}
          x={DRIVER_CENTERS_X[0] + CRANK_RADIUS - 5}
          y={DRIVER_CY - 3}
          width={DRIVER_CENTERS_X[2] - DRIVER_CENTERS_X[0] + 10}
          height="5.5"
          rx="2.6"
          fill="url(#brassTrim)"
          stroke="#4A3210"
          strokeWidth="0.9"
        />
      </svg>
    );
  }
);
