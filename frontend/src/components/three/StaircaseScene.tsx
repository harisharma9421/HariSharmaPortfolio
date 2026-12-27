"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import * as THREE from "three";
import { JOURNEY_FLOORS } from "@/data/journeyData";
import { markDoorArrival } from "@/lib/doorTransition";

export type CameraMode = "overview" | "explore";

interface StaircaseSceneProps {
  activeFloor: number;
  cameraMode: CameraMode;
  skipAnimation: boolean;
  resetSignal: number;
  highlightedFloors?: number[];
  certificateThumbnails: string[];
  onOpenCertificate: (thumbnail: string) => void;
  onSelectFloor: (idx: number) => void;
  onDoorStart?: (href: string) => void;
  onDoorActivate?: (href: string) => void;
  onMovementStateChange?: (moving: boolean) => void;
}

function easeInOutCubic(x: number): number {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3);
}

function easeInCubic(x: number): number {
  return x * x * x;
}

function createLimestoneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#2E3240";
    ctx.fillRect(0, 0, 512, 512);
    const rows = 10;
    const cols = 5;
    const rh = 512 / rows;
    const cw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const off = r % 2 === 0 ? 0 : cw / 2;
      for (let c = -1; c <= cols; c++) {
        const v = 54 + ((r * 19 + c * 29) & 18);
        ctx.fillStyle = `rgb(${v + 4}, ${v + 3}, ${v + 8})`;
        ctx.fillRect(c * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
        ctx.strokeStyle = "rgba(18, 20, 28, 0.72)";
        ctx.lineWidth = 2;
        ctx.strokeRect(c * cw + off + 1, r * rh + 1, cw - 2, rh - 2);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlaqueTexture(title: string, subtitle: string, accent: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#14100C";
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 116);
    ctx.fillStyle = "#F6D28B";
    ctx.font = "bold 30px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(title.toUpperCase(), 256, 48);
    ctx.fillStyle = "#D4C6AA";
    ctx.font = "600 22px sans-serif";
    ctx.fillText(subtitle.toUpperCase(), 256, 88);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWoodDoorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#4A2C19";
    ctx.fillRect(0, 0, 128, 256);
    for (let x = 0; x < 128; x += 22) {
      ctx.fillStyle = x % 44 === 0 ? "#5C3720" : "#3E2414";
      ctx.fillRect(x, 0, 20, 256);
    }
    ctx.strokeStyle = "#C9A45C";
    ctx.lineWidth = 5;
    ctx.strokeRect(6, 6, 116, 244);
    // Decorative iron/gold hinges
    ctx.fillStyle = "#C9A45C";
    ctx.fillRect(10, 54, 28, 9);
    ctx.fillRect(10, 188, 28, 9);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function detectWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

/**
 * Builds a complete, rigid 3D staircase connecting `start` to `end`
 * with individually calculated steps, stepped underside support beam,
 * vertical balusters, and continuous antique gold handrails on both sides.
 */
function buildConnectedStaircase(
  start: THREE.Vector3,
  end: THREE.Vector3,
  width: number,
  stepMat: THREE.Material,
  beamMat: THREE.Material,
  goldMat: THREE.Material,
  disposables: { dispose: () => void }[]
): { group: THREE.Group; steps: THREE.Vector3[] } {
  const group = new THREE.Group();
  const delta = new THREE.Vector3().subVectors(end, start);
  const horizLen = Math.hypot(delta.x, delta.z) || 0.01;
  const totalLen = delta.length() || 0.01;
  const dir = delta.clone().normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const side = new THREE.Vector3().crossVectors(dir, up).normalize();

  const stepCount = Math.max(7, Math.round(horizLen / 0.55));
  const treadDepth = (horizLen / stepCount) * 1.15;
  const stepThickness = 0.2;
  const stepGeo = new THREE.BoxGeometry(width, stepThickness, treadDepth);
  const balGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.88, 6);
  const supportGeo = new THREE.BoxGeometry(width * 0.22, 0.34, totalLen + 0.15);
  const railGeo = new THREE.BoxGeometry(0.08, 0.08, totalLen + 0.15);
  disposables.push(stepGeo, balGeo, supportGeo, railGeo);

  const yaw = Math.atan2(delta.x, delta.z);
  const pitch = -Math.atan2(delta.y, horizLen);
  const stepCenters: THREE.Vector3[] = [];

  for (let i = 0; i <= stepCount; i++) {
    const t = i / stepCount;
    const p = new THREE.Vector3().lerpVectors(start, end, t);
    stepCenters.push(p.clone());

    const tread = new THREE.Mesh(stepGeo, stepMat);
    tread.position.set(p.x, p.y - stepThickness / 2, p.z);
    tread.rotation.y = yaw;
    tread.castShadow = true;
    tread.receiveShadow = true;
    group.add(tread);

    // Balusters on both sides
    if (i % 1 === 0) {
      [-width / 2 + 0.06, width / 2 - 0.06].forEach((offset) => {
        const b = new THREE.Mesh(balGeo, goldMat);
        b.position.set(p.x + side.x * offset, p.y + 0.44, p.z + side.z * offset);
        group.add(b);
      });
    }
  }

  // Structural underside stringers & top continuous handrails
  const mid = new THREE.Vector3().lerpVectors(start, end, 0.5);
  [-width / 2 + 0.06, width / 2 - 0.06].forEach((offset) => {
    const stringer = new THREE.Mesh(supportGeo, beamMat);
    stringer.position.set(mid.x + side.x * offset, mid.y - 0.28, mid.z + side.z * offset);
    stringer.rotation.order = "YXZ";
    stringer.rotation.y = yaw;
    stringer.rotation.x = pitch;
    stringer.castShadow = true;
    group.add(stringer);

    const rail = new THREE.Mesh(railGeo, goldMat);
    rail.position.set(mid.x + side.x * offset, mid.y + 0.88, mid.z + side.z * offset);
    rail.rotation.order = "YXZ";
    rail.rotation.y = yaw;
    rail.rotation.x = pitch;
    group.add(rail);
  });

  // Central spine support beam underneath
  const spine = new THREE.Mesh(supportGeo, beamMat);
  spine.scale.set(1.6, 1.15, 1);
  spine.position.set(mid.x, mid.y - 0.4, mid.z);
  spine.rotation.order = "YXZ";
  spine.rotation.y = yaw;
  spine.rotation.x = pitch;
  group.add(spine);

  return { group, steps: stepCenters };
}

export default function StaircaseScene({
  activeFloor,
  cameraMode,
  skipAnimation,
  resetSignal,
  highlightedFloors = [],
  certificateThumbnails,
  onOpenCertificate,
  onSelectFloor,
  onDoorStart,
  onDoorActivate,
  onMovementStateChange,
}: StaircaseSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const portalVeilRef = useRef<HTMLDivElement | null>(null);
  const portalTextRef = useRef<HTMLDivElement | null>(null);
  const [mounted, setMounted] = useState(false);
  const [webglOk, setWebglOk] = useState(true);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [hoveredIsDoor, setHoveredIsDoor] = useState(false);
  const [enteringLabel, setEnteringLabel] = useState<string | null>(null);

  const activeFloorRef = useRef(activeFloor);
  const cameraModeRef = useRef(cameraMode);
  const skipRef = useRef(skipAnimation);
  const highlightedRef = useRef<number[]>(highlightedFloors);
  const certificateRef = useRef(onOpenCertificate);
  certificateRef.current = onOpenCertificate;
  const onSelectRef = useRef(onSelectFloor);
  const onDoorStartRef = useRef(onDoorStart);
  const onDoorRef = useRef(onDoorActivate);
  const onMovingRef = useRef(onMovementStateChange);
  const resetCamRef = useRef(false);

  activeFloorRef.current = activeFloor;
  cameraModeRef.current = cameraMode;
  skipRef.current = skipAnimation;
  highlightedRef.current = highlightedFloors;
  onSelectRef.current = onSelectFloor;
  onDoorStartRef.current = onDoorStart;
  onDoorRef.current = onDoorActivate;
  onMovingRef.current = onMovementStateChange;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    resetCamRef.current = true;
  }, [resetSignal, cameraMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    if (!detectWebGL()) {
      setWebglOk(false);
      return;
    }

    const width = container.clientWidth || 860;
    const height = container.clientHeight || 580;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0B1020");
    scene.fog = new THREE.FogExp2("#0B1020", 0.014);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.5, 120);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const disposables: { dispose: () => void }[] = [];
    const stoneTex = createLimestoneTexture();
    const doorTex = createWoodDoorTexture();
    disposables.push(stoneTex, doorTex);

    // Rich, well-lit PBR materials (NO black silhouettes!)
    const wallMat = new THREE.MeshStandardMaterial({
      map: stoneTex,
      roughness: 0.88,
      metalness: 0.06,
      color: "#A4A0B0",
    });
    const limestoneMat = new THREE.MeshStandardMaterial({
      color: "#6C6A75",
      roughness: 0.78,
      metalness: 0.08,
    });
    const supportMat = new THREE.MeshStandardMaterial({
      color: "#434656",
      roughness: 0.82,
      metalness: 0.14,
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: "#D1AA60",
      roughness: 0.32,
      metalness: 0.82,
    });
    const doorMat = new THREE.MeshStandardMaterial({
      map: doorTex,
      roughness: 0.68,
      metalness: 0.16,
    });
    const bannerMat = new THREE.MeshStandardMaterial({
      color: "#5C1E2E",
      roughness: 0.9,
      side: THREE.DoubleSide,
    });
    const emeraldBannerMat = new THREE.MeshStandardMaterial({
      color: "#16483C",
      roughness: 0.9,
      side: THREE.DoubleSide,
    });
    disposables.push(wallMat, limestoneMat, supportMat, goldMat, doorMat, bannerMat, emeraldBannerMat);

    // Multi-layered Lighting (warm interior bounce + moonlight + front key fill)
    scene.add(new THREE.AmbientLight("#6E7A9C", 0.95));
    scene.add(new THREE.HemisphereLight("#C4D4F0", "#4B3A28", 1.05));

    const frontKey = new THREE.DirectionalLight("#FFE8BD", 1.35);
    frontKey.position.set(10, 18, 22);
    frontKey.castShadow = true;
    frontKey.shadow.mapSize.set(512, 512);
    scene.add(frontKey);

    const moonRim = new THREE.DirectionalLight("#B8C7DF", 0.85);
    moonRim.position.set(-14, 22, -4);
    scene.add(moonRim);

    const centerWarm = new THREE.PointLight("#F6D28B", 70, 38, 1.2);
    centerWarm.position.set(0, 6.5, 4.5);
    scene.add(centerWarm);

    const activeSpot = new THREE.PointLight("#FFE1A0", 50, 14, 1.3);
    scene.add(activeSpot);

    // Open 3-Wall Gothic Atrium (BACK, LEFT, RIGHT — completely open FRONT, ZERO central pillar!)
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(24, 18), wallMat);
    backWall.position.set(0, 6.5, -6.2);
    backWall.receiveShadow = true;
    scene.add(backWall);

    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 18), wallMat);
    leftWall.position.set(-11.2, 6.5, 1.8);
    leftWall.rotation.y = Math.PI / 2;
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(16, 18), wallMat);
    rightWall.position.set(11.2, 6.5, 1.8);
    rightWall.rotation.y = -Math.PI / 2;
    scene.add(rightWall);

    const floorPlane = new THREE.Mesh(new THREE.PlaneGeometry(24, 16), supportMat);
    floorPlane.rotation.x = -Math.PI / 2;
    floorPlane.position.set(0, -1.6, 1.8);
    floorPlane.receiveShadow = true;
    scene.add(floorPlane);
    disposables.push(backWall.geometry, leftWall.geometry, rightWall.geometry, floorPlane.geometry);

    // Perimeter Stone Columns (along outer walls only — zero obstruction!)
    const colGeo = new THREE.CylinderGeometry(0.38, 0.46, 17.5, 10);
    disposables.push(colGeo);
    [
      [-10.8, -5.8], [-3.4, -5.8], [3.4, -5.8], [10.8, -5.8],
      [-10.8, 4.2], [10.8, 4.2],
    ].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(colGeo, limestoneMat);
      col.position.set(cx, 6.5, cz);
      scene.add(col);
    });

    // Tall Stained-Glass Windows letting cool moonlight into the open atrium
    const winGeo = new THREE.PlaneGeometry(2.1, 6.5);
    const winMat = new THREE.MeshBasicMaterial({
      color: "#A4C2ED",
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    });
    disposables.push(winGeo, winMat);
    [-3.4, 3.4].forEach((wx) => {
      const w = new THREE.Mesh(winGeo, winMat);
      w.position.set(wx, 11.4, -6.08);
      scene.add(w);
    });

    // Hanging Medieval Banners
    const bannerGeo = new THREE.PlaneGeometry(1.15, 3.4);
    disposables.push(bannerGeo);
    const banners: THREE.Mesh[] = [];
    [
      { x: -9.6, y: 10.6, z: -5.8, mat: bannerMat },
      { x: 9.6, y: 10.6, z: -5.8, mat: emeraldBannerMat },
    ].forEach((b) => {
      const m = new THREE.Mesh(bannerGeo, b.mat);
      m.position.set(b.x, b.y, b.z);
      scene.add(m);
      banners.push(m);
    });

    // Interactive Elevated Balconies + Large Arched Wooden Doors + Plaques (Floors 0–7)
    const interactiveTargets: THREE.Object3D[] = [];
    const doorPivots: THREE.Group[] = [];
    const frameGlowMats: THREE.MeshStandardMaterial[] = [];
    const innerGlowMats: THREE.MeshBasicMaterial[] = [];
    const doorGeometryMeta: {
      worldCenter: THREE.Vector3;
      forward: THREE.Vector3;
      approachPos: THREE.Vector3;
      thresholdPos: THREE.Vector3;
      insidePos: THREE.Vector3;
      lookDeep: THREE.Vector3;
    }[] = [];
    const yAxis = new THREE.Vector3(0, 1, 0);
    const landingGeo = new THREE.BoxGeometry(3.4, 0.36, 2.5);
    const doorGeo = new THREE.BoxGeometry(1.38, 2.25, 0.14);
    const handleGeo = new THREE.SphereGeometry(0.08, 8, 8);
    const archGeo = new THREE.TorusGeometry(0.76, 0.1, 8, 18, Math.PI);
    const glowBackGeo = new THREE.PlaneGeometry(1.36, 2.22);
    const plaqueGeo = new THREE.PlaneGeometry(2.5, 0.62);
    disposables.push(landingGeo, doorGeo, handleGeo, archGeo, glowBackGeo, plaqueGeo);

    const loader = new THREE.TextureLoader();

    JOURNEY_FLOORS.forEach((fl, idx) => {
      const g = new THREE.Group();
      g.position.set(fl.pos[0], fl.pos[1], fl.pos[2]);
      g.rotation.y = fl.facingY;

      // Precompute world-space approach/threshold/inside positions for the cinematic entrance zoom
      const localDoorOffset = new THREE.Vector3(0, 1.32, -0.98).applyAxisAngle(yAxis, fl.facingY);
      const forward = new THREE.Vector3(0, 0, 1).applyAxisAngle(yAxis, fl.facingY).normalize();
      const worldCenter = new THREE.Vector3(fl.pos[0], fl.pos[1], fl.pos[2]).add(localDoorOffset);
      doorGeometryMeta.push({
        worldCenter,
        forward,
        approachPos: worldCenter.clone().addScaledVector(forward, 5.2).add(new THREE.Vector3(0, 0.38, 0)),
        thresholdPos: worldCenter.clone().addScaledVector(forward, 1.05).add(new THREE.Vector3(0, 0.08, 0)),
        insidePos: worldCenter.clone().addScaledVector(forward, -0.75),
        lookDeep: worldCenter.clone().addScaledVector(forward, -2.6),
      });

      // Balcony stone slab + underside bracket
      const slab = new THREE.Mesh(landingGeo, limestoneMat);
      slab.receiveShadow = true;
      slab.castShadow = true;
      slab.userData = { floorIndex: idx, label: `${fl.title} — ${fl.subtitle}` };
      g.add(slab);
      interactiveTargets.push(slab);

      const bracket = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, 1.5), supportMat);
      bracket.position.set(0, -0.42, -0.25);
      g.add(bracket);
      disposables.push(bracket.geometry);

      // Warm golden light revealed when door opens
      const innerGlowMat = new THREE.MeshBasicMaterial({ color: "#FFE5A3" });
      const glowBack = new THREE.Mesh(glowBackGeo, innerGlowMat);
      glowBack.position.set(0, 1.32, -1.04);
      g.add(glowBack);
      innerGlowMats.push(innerGlowMat);
      disposables.push(innerGlowMat);

      // Hinged clickable wooden door
      const pivot = new THREE.Group();
      pivot.position.set(-0.69, 0.2, -0.98);
      const doorMesh = new THREE.Mesh(doorGeo, doorMat);
      doorMesh.position.set(0.69, 1.12, 0);
      doorMesh.userData = { floorIndex: idx, isDoor: true, href: fl.sectionHref, label: `${fl.title} — ${fl.subtitle}` };
      pivot.add(doorMesh);
      const handle = new THREE.Mesh(handleGeo, goldMat);
      handle.position.set(1.18, 1.05, 0.12);
      pivot.add(handle);
      g.add(pivot);
      doorPivots.push(pivot);
      interactiveTargets.push(doorMesh);

      // Ornate illuminated arch frame
      const fm = new THREE.MeshStandardMaterial({
        color: fl.accentHex,
        emissive: fl.accentHex,
        emissiveIntensity: idx === activeFloorRef.current ? 1.5 : 0.22,
        roughness: 0.3,
        metalness: 0.75,
      });
      frameGlowMats.push(fm);
      disposables.push(fm);
      const arch = new THREE.Mesh(archGeo, fm);
      arch.position.set(0, 2.4, -0.9);
      g.add(arch);

      // Engraved destination plaque above the door
      const pTex = createPlaqueTexture(fl.title, fl.subtitle, fl.accentHex);
      const pMat = new THREE.MeshBasicMaterial({ map: pTex });
      const plaque = new THREE.Mesh(plaqueGeo, pMat);
      plaque.position.set(0, 3.05, -0.82);
      plaque.userData = { floorIndex: idx, isDoor: true, href: fl.sectionHref, label: `${fl.title} — ${fl.subtitle}` };
      g.add(plaque);
      interactiveTargets.push(plaque);
      disposables.push(pTex, pMat);

      scene.add(g);
    });

    // Connected Rigid 3D Staircase Flights linking every floor cleanly!
    const stairGroup = new THREE.Group();
    const pairs: [number, number][] = [
      [0, 2],
      [1, 3],
      [0, 3],
      [2, 5],
      [3, 4],
      [3, 5],
      [4, 6],
      [5, 7],
      [6, 7],
    ];
    const stairRecords: {
      from: number;
      to: number;
      group: THREE.Group;
      steps: THREE.Vector3[];
      baseY: number;
      phase: number;
    }[] = [];

    pairs.forEach(([fromIdx, toIdx], i) => {
      const a = JOURNEY_FLOORS[fromIdx];
      const b = JOURNEY_FLOORS[toIdx];
      const start = new THREE.Vector3(a.pos[0], a.pos[1] + 0.14, a.pos[2] + (a.wall === "back" ? 1.15 : 0));
      const end = new THREE.Vector3(b.pos[0], b.pos[1] + 0.14, b.pos[2] + (b.wall === "back" ? 1.15 : 0));
      const { group, steps } = buildConnectedStaircase(
        start,
        end,
        1.48,
        limestoneMat,
        supportMat,
        goldMat,
        disposables
      );
      stairGroup.add(group);
      stairRecords.push({ from: fromIdx, to: toIdx, group, steps, baseY: 0, phase: i * 0.9 });
    });
    scene.add(stairGroup);

    // One Dynamic Moving Bridge Staircase anchored visually to the open center
    const dynamicPivot = new THREE.Group();
    const dynamicBuilt = buildConnectedStaircase(
      new THREE.Vector3(-4.2, 1.8, -1.8),
      new THREE.Vector3(4.2, 4.4, -1.8),
      1.6,
      limestoneMat,
      supportMat,
      goldMat,
      disposables
    );
    dynamicPivot.add(dynamicBuilt.group);
    // Keep it softly parked beneath active level until rotating
    dynamicPivot.position.set(0, 0, 1.6);
    scene.add(dynamicPivot);

    // Subtle Mounted Living Certificate Portrait Frames on the back wall
    const certFrames = certificateThumbnails.slice(0, 2);
    certFrames.forEach((url, i) => {
      const fg = new THREE.Group();
      fg.position.set(i === 0 ? -3.2 : 3.2, 7.6, -5.95);
      const bdr = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.55, 0.12), goldMat);
      fg.add(bdr);
      const pMat = new THREE.MeshBasicMaterial({ color: "#E8D6AC" });
      const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.82, 1.28), pMat);
      pic.position.z = 0.08;
      fg.add(pic);
      pic.userData = bdr.userData = { thumbnail: url, label: "Inspect certificate" };
      interactiveTargets.push(pic, bdr);
      disposables.push(bdr.geometry, pic.geometry, pMat);
      loader.load(
        encodeURI(url),
        (t) => {
          t.colorSpace = THREE.SRGBColorSpace;
          pMat.map = t;
          pMat.color.set("#ffffff");
          pMat.needsUpdate = true;
          disposables.push(t);
        },
        undefined,
        () => {}
      );
      scene.add(fg);
    });

    // Instanced Floating Candles (subtle, realistic vertical drift)
    const candleCount = 24;
    const cbGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.44, 6);
    const cbMat = new THREE.MeshStandardMaterial({ color: "#F4EBD5", roughness: 0.72 });
    const flGeo = new THREE.ConeGeometry(0.055, 0.18, 6);
    const flMat = new THREE.MeshBasicMaterial({ color: "#F6D28B" });
    const candleBodies = new THREE.InstancedMesh(cbGeo, cbMat, candleCount);
    const candleFlames = new THREE.InstancedMesh(flGeo, flMat, candleCount);
    disposables.push(cbGeo, cbMat, flGeo, flMat);

    const candleInfo = Array.from({ length: candleCount }, (_, i) => ({
      x: ((i * 3.7) % 18) - 9,
      y: 2.2 + ((i * 1.9) % 10.5),
      z: -3.2 + (i % 4) * 2.1,
      phase: i * 0.8,
    }));
    scene.add(candleBodies, candleFlames);

    // Suspended Grand Chandelier in high vault (well above camera sightline!)
    const chandelier = new THREE.Group();
    chandelier.position.set(0, 13.8, -0.4);
    const chRing = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.09, 8, 28), goldMat);
    chRing.rotation.x = Math.PI / 2;
    chandelier.add(chRing);
    disposables.push(chRing.geometry);
    scene.add(chandelier);

    // Animated Golden Footsteps riding the active staircase connection
    const footGeo = new THREE.SphereGeometry(0.095, 8, 8);
    const footMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < 6; i++) {
      const fm = new THREE.MeshBasicMaterial({ color: "#F6D28B", transparent: true, opacity: 0.9 });
      const m = new THREE.Mesh(footGeo, fm);
      scene.add(m);
      footMeshes.push(m);
      disposables.push(fm);
    }
    disposables.push(footGeo);

    // Atmospheric Dust Motes
    const dustCount = 90;
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 20;
      dustPos[i * 3 + 1] = Math.random() * 14;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 11;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: "#F6D28B",
      size: 0.085,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.Points(dustGeo, dustMat));
    disposables.push(dustGeo, dustMat);

    // Dynamically compute Overview camera from THREE.Box3 bounding box of the ENTIRE atrium!
    const box = new THREE.Box3();
    JOURNEY_FLOORS.forEach((f) => {
      box.expandByPoint(new THREE.Vector3(f.pos[0] - 1.8, f.pos[1] - 0.5, f.pos[2] - 1.2));
      box.expandByPoint(new THREE.Vector3(f.pos[0] + 1.8, f.pos[1] + 3.2, f.pos[2] + 1.8));
    });
    const center = new THREE.Vector3();
    const size = new THREE.Vector3();
    box.getCenter(center);
    box.getSize(size);

    const getOverviewPosition = () => {
      const fovRad = THREE.MathUtils.degToRad(camera.fov);
      const fitHeightDist = size.y / (2 * Math.tan(fovRad / 2));
      const fitWidthDist = size.x / (2 * Math.tan(fovRad / 2) * camera.aspect);
      const dist = Math.max(fitHeightDist, fitWidthDist) * 1.12;
      return new THREE.Vector3(center.x + 1.6, center.y + 1.8, center.z + dist);
    };

    camera.position.copy(getOverviewPosition());
    camera.lookAt(center);

    // Explore Orbit Dragging + Raycasting
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let dragDist = 0;
    let exploreYaw = 0.08;
    let explorePitch = 0.08;

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onMove = (e: PointerEvent) => {
      if (enterState.active) return;
      updatePointer(e);
      if (dragging && cameraModeRef.current === "explore") {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        dragDist += Math.hypot(dx, dy);
        exploreYaw = THREE.MathUtils.clamp(exploreYaw - dx * 0.004, -0.58, 0.58);
        explorePitch = THREE.MathUtils.clamp(explorePitch + dy * 0.003, -0.25, 0.45);
        lastX = e.clientX;
        lastY = e.clientY;
        return;
      }
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveTargets, false);
      if (hits.length > 0 && hits[0].object.userData?.label) {
        renderer.domElement.style.cursor = "pointer";
        setHoveredLabel(hits[0].object.userData.label);
        setHoveredIsDoor(Boolean(hits[0].object.userData.isDoor));
      } else {
        renderer.domElement.style.cursor = cameraModeRef.current === "explore" ? "grab" : "default";
        setHoveredLabel(null);
        setHoveredIsDoor(false);
      }
    };

    const onDown = (e: PointerEvent) => {
      dragging = true;
      dragDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    // Cinematic "Enter the Door" sequence state (3 phases: align+open -> zoom in -> enter & navigate)
    const BASE_FOV = 44;
    const ENTER_FOV = 52;
    const PHASE_OPEN_END = 0.85;
    const PHASE_ZOOM_END = 1.72;
    const PHASE_ENTER_END = 2.18;
    const enterState = {
      active: false,
      fadingOut: false,
      floorIndex: 0,
      href: "/",
      title: "",
      elapsed: 0,
      fadeElapsed: 0,
      navigated: false,
      startCamPos: new THREE.Vector3(),
      startLookTarget: new THREE.Vector3(),
      phaseLabel: "",
    };
    let unmounted = false;
    let sameRouteTimer: ReturnType<typeof setTimeout> | null = null;

    const setVeilOpacity = (opacity: number, bloom = 0, label?: string) => {
      const veil = portalVeilRef.current;
      if (!veil) return;
      veil.style.opacity = String(THREE.MathUtils.clamp(opacity, 0, 1));
      veil.style.transform = `scale(${1 + bloom * 0.14})`;
      if (portalTextRef.current) {
        if (label) {
          portalTextRef.current.textContent = label;
        }
        portalTextRef.current.style.opacity = String(
          THREE.MathUtils.clamp((opacity - 0.55) / 0.4, 0, 1)
        );
      }
    };

    const normalizePath = (p: string) => p.replace(/\/+$/, "") || "/";

    const startDoorEntrance = (floorIndex: number, href: string) => {
      const fl = JOURNEY_FLOORS[floorIndex];
      if (!fl || enterState.active) return;

      onSelectRef.current(floorIndex);

      if (skipRef.current) {
        onDoorRef.current?.(href);
        return;
      }

      onDoorStartRef.current?.(href);
      enterState.active = true;
      enterState.fadingOut = false;
      enterState.floorIndex = floorIndex;
      enterState.href = href;
      enterState.title = fl.title;
      enterState.elapsed = 0;
      enterState.fadeElapsed = 0;
      enterState.navigated = false;
      enterState.startCamPos.copy(camera.position);
      enterState.startLookTarget.copy(lookTarget);
      enterState.phaseLabel = `Opening ${fl.title}...`;
      setHoveredLabel(null);
      setEnteringLabel(enterState.phaseLabel);
      onMovingRef.current?.(true);
      renderer.domElement.style.cursor = "default";
    };

    const onUp = (e: PointerEvent) => {
      dragging = false;
      if (dragDist > 8 || enterState.active) return;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(interactiveTargets, false);
      if (hits.length > 0) {
        const data = hits[0].object.userData;
        if (data.thumbnail) {
          certificateRef.current(data.thumbnail);
          return;
        }
        if (typeof data?.floorIndex === "number") {
          if (data.isDoor && data.href) {
            startDoorEntrance(data.floorIndex, data.href);
          } else {
            onSelectRef.current(data.floorIndex);
          }
        }
      }
    };

    renderer.domElement.addEventListener("pointermove", onMove);
    renderer.domElement.addEventListener("pointerdown", onDown);
    renderer.domElement.addEventListener("pointerup", onUp);

    let isVisible = false;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        syncAnimation();
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onResize = () => {
      const w = container.clientWidth || 860;
      const h = container.clientHeight || 580;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    const dummy = new THREE.Object3D();
    const camTarget = new THREE.Vector3();
    const lookTarget = center.clone();
    let dynYaw = 0;
    let wasMoving = false;
    let animId = 0;
    let lastNow = performance.now();
    let elapsedSec = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);

      const now = performance.now();
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      elapsedSec += dt;
      const t = elapsedSec;
      const flIdx = enterState.active ? enterState.floorIndex : activeFloorRef.current;
      const fl = JOURNEY_FLOORS[flIdx] || JOURNEY_FLOORS[0];

      // Subtle living banner sway & dynamic bridge rotation toward active floor
      banners.forEach((b, i) => {
        b.rotation.z = Math.sin(t * 0.9 + i) * 0.025;
      });
      const targetDynYaw = (flIdx - 3.5) * 0.085;
      const diffYaw = targetDynYaw - dynYaw;
      const stairEase = enterState.active ? 0.12 : 0.06;
      dynYaw += skipRef.current ? diffYaw : diffYaw * stairEase;
      dynamicPivot.rotation.y = dynYaw;
      dynamicPivot.position.y = THREE.MathUtils.lerp(
        dynamicPivot.position.y,
        Math.max(0, fl.pos[1] * 0.35),
        skipRef.current ? 1 : enterState.active ? 0.12 : 0.05
      );

      const moving = enterState.active || Math.abs(diffYaw) > 0.01;
      if (moving !== wasMoving) {
        wasMoving = moving;
        onMovingRef.current?.(moving);
      }

      // Spotlight & door open glow
      activeSpot.position.set(fl.pos[0], fl.pos[1] + 2.4, fl.pos[2] + (fl.wall === "back" ? 1.8 : 0));
      activeSpot.intensity = enterState.active ? 95 : 50;

      // Golden footsteps travelling along the stair connected to active floor
      const activeStair = stairRecords.find((r) => r.to === flIdx || r.from === flIdx) || stairRecords[0];
      const footSpeed = enterState.active ? 1.15 : 0.35;
      footMeshes.forEach((fm, i) => {
        const p = (t * footSpeed + i / footMeshes.length) % 1;
        const sIdx = Math.min(
          activeStair.steps.length - 1,
          Math.floor(p * activeStair.steps.length)
        );
        const pt = activeStair.steps[sIdx];
        if (pt) {
          fm.position.set(pt.x, pt.y + 0.24, pt.z);
          (fm.material as THREE.MeshBasicMaterial).opacity = Math.sin(p * Math.PI) * (enterState.active ? 1 : 0.9);
        }
      });

      // Floating candles gentle independent drift & flicker
      candleInfo.forEach((c, i) => {
        const y = c.y + Math.sin(t * 1.1 + c.phase) * 0.14;
        dummy.position.set(c.x, y, c.z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        candleBodies.setMatrixAt(i, dummy.matrix);
        dummy.position.set(c.x, y + 0.3, c.z);
        dummy.scale.set(1, 0.88 + Math.sin(t * 8 + c.phase) * 0.16, 1);
        dummy.updateMatrix();
        candleFlames.setMatrixAt(i, dummy.matrix);
      });
      candleBodies.instanceMatrix.needsUpdate = true;
      candleFlames.instanceMatrix.needsUpdate = true;

      // Handle cinematic "Open Door -> Zoom In -> Walk Through" sequence
      if (enterState.active) {
        enterState.elapsed += dt;
        const e = enterState.elapsed;
        const meta = doorGeometryMeta[enterState.floorIndex];

        // Door swings wide open outward (-1.78 rad ≈ 102°) so portal is fully revealed
        const openProgress = easeOutCubic(THREE.MathUtils.clamp(e / PHASE_OPEN_END, 0, 1));
        doorPivots.forEach((p, idx) => {
          const targetOpen = idx === enterState.floorIndex ? -1.78 * openProgress : 0;
          p.rotation.y = THREE.MathUtils.lerp(p.rotation.y, targetOpen, idx === enterState.floorIndex ? 0.26 : 0.12);
        });

        // Door arch & golden interior glow flare brilliantly as door opens
        frameGlowMats.forEach((m, idx) => {
          m.emissiveIntensity =
            idx === enterState.floorIndex ? 1.8 + openProgress * 2.2 : 0.18;
        });
        innerGlowMats.forEach((gm, idx) => {
          if (idx === enterState.floorIndex) {
            const pulse = 0.92 + Math.sin(t * 10) * 0.08;
            gm.color.setRGB(1.0 * pulse, 0.92 * pulse, 0.72 + openProgress * 0.26);
          } else {
            gm.color.set("#FFE5A3");
          }
        });

        if (e <= PHASE_OPEN_END) {
          // PHASE 1: Frame & focus the doorway while it unlocks and swings wide open
          const k = easeInOutCubic(e / PHASE_OPEN_END);
          camera.position.lerpVectors(enterState.startCamPos, meta.approachPos, k);
          lookTarget.lerpVectors(enterState.startLookTarget, meta.worldCenter, k);
          setVeilOpacity(0, 0);
        } else if (e <= PHASE_ZOOM_END) {
          // PHASE 2: Smooth dolly zoom right toward the open glowing threshold
          const k = easeInOutCubic((e - PHASE_OPEN_END) / (PHASE_ZOOM_END - PHASE_OPEN_END));
          camera.position.lerpVectors(meta.approachPos, meta.thresholdPos, k);
          lookTarget.lerpVectors(meta.worldCenter, meta.lookDeep, k);
          const nextFov = THREE.MathUtils.lerp(BASE_FOV, ENTER_FOV, k);
          if (Math.abs(camera.fov - nextFov) > 0.05) {
            camera.fov = nextFov;
            camera.updateProjectionMatrix();
          }
          // Subtle golden light blooms as the doorway fills the viewport
          setVeilOpacity(Math.pow(k, 2.2) * 0.42, k * 0.45);
          const label = `Approaching ${enterState.title}...`;
          if (enterState.phaseLabel !== label) {
            enterState.phaseLabel = label;
            setEnteringLabel(label);
          }
        } else {
          // PHASE 3: Step through the doorway threshold into warm light & open destination route
          const k = easeInCubic(THREE.MathUtils.clamp((e - PHASE_ZOOM_END) / (PHASE_ENTER_END - PHASE_ZOOM_END), 0, 1));
          camera.position.lerpVectors(meta.thresholdPos, meta.insidePos, k);
          lookTarget.copy(meta.lookDeep);
          const label = `Entering ${enterState.title}...`;
          setVeilOpacity(0.42 + k * 0.58, 0.45 + k * 0.55, label);
          if (enterState.phaseLabel !== label) {
            enterState.phaseLabel = label;
            setEnteringLabel(label);
          }

          if (!enterState.navigated && e >= PHASE_ENTER_END) {
            enterState.navigated = true;
            const destHref = enterState.href;
            const currentPath = normalizePath(window.location.pathname);
            const targetPath = normalizePath(destHref);
            const isSameRoute = targetPath === currentPath;

            if (!isSameRoute) {
              // Keep the golden doorway veil at full opacity until Next.js swaps in the new route.
              setVeilOpacity(1, 0.4, `Entering ${enterState.title}...`);
              markDoorArrival(enterState.title);
              onDoorRef.current?.(destHref);

              // Generous safety fallback only in case client navigation fails to unmount this scene.
              sameRouteTimer = setTimeout(() => {
                if (unmounted) return;
                enterState.active = false;
                enterState.fadingOut = true;
                enterState.fadeElapsed = 0;
                camera.fov = BASE_FOV;
                camera.updateProjectionMatrix();
                setEnteringLabel(null);
                onMovingRef.current?.(false);
              }, 12000);
            } else {
              onDoorRef.current?.(destHref);
              // Clicking the doorway for the page we're already on: gently dissolve back to overview.
              sameRouteTimer = setTimeout(() => {
                if (unmounted) return;
                enterState.active = false;
                enterState.fadingOut = true;
                enterState.fadeElapsed = 0;
                camera.fov = BASE_FOV;
                camera.updateProjectionMatrix();
                setEnteringLabel(null);
                onMovingRef.current?.(false);
              }, 260);
            }
          }
        }

        camera.lookAt(lookTarget);
        renderer.render(scene, camera);
        return;
      }

      // Fade out golden portal veil cleanly when returning to the same page
      if (enterState.fadingOut) {
        enterState.fadeElapsed += dt;
        const fk = THREE.MathUtils.clamp(enterState.fadeElapsed / 0.55, 0, 1);
        setVeilOpacity(1 - fk, 1 - fk);
        if (fk >= 1) {
          enterState.fadingOut = false;
          setVeilOpacity(0, 0);
        }
      }

      // Idle frame & door animations
      frameGlowMats.forEach((m, idx) => {
        const active = idx === flIdx;
        const hl = highlightedRef.current.includes(idx);
        m.emissiveIntensity = active ? 2.0 : hl ? 1.25 : 0.2;
      });
      innerGlowMats.forEach((gm) => gm.color.set("#FFE5A3"));
      doorPivots.forEach((p, idx) => {
        const targetOpen = idx === flIdx ? -0.92 : 0;
        p.rotation.y = THREE.MathUtils.lerp(p.rotation.y, targetOpen, skipRef.current ? 1 : 0.08);
      });

      // Reset FOV if returning from an entrance zoom
      if (Math.abs(camera.fov - BASE_FOV) > 0.05) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, BASE_FOV, 0.12);
        camera.updateProjectionMatrix();
      }

      // Camera Mode Framing
      if (resetCamRef.current) {
        exploreYaw = 0.08;
        explorePitch = 0.08;
        resetCamRef.current = false;
      }

      const ov = getOverviewPosition();
      if (cameraModeRef.current === "overview") {
        camTarget.copy(ov);
        lookTarget.lerp(center, skipRef.current ? 1 : 0.08);
      } else {
        const r = 18.5;
        camTarget.set(
          center.x + Math.sin(exploreYaw) * r,
          center.y + 2.0 + explorePitch * 12,
          center.z + Math.cos(exploreYaw) * r
        );
        lookTarget.lerp(new THREE.Vector3(fl.pos[0] * 0.35, fl.pos[1] + 1.2, fl.pos[2] * 0.35), 0.08);
      }

      camera.position.lerp(camTarget, skipRef.current ? 1 : 0.06);
      camera.lookAt(lookTarget);

      renderer.render(scene, camera);
    };
    const syncAnimation = () => {
      cancelAnimationFrame(animId);
      if (isVisible && !document.hidden) animId = requestAnimationFrame(animate);
    };
    document.addEventListener("visibilitychange", syncAnimation);

    return () => {
      unmounted = true;
      if (sameRouteTimer) clearTimeout(sameRouteTimer);
      setVeilOpacity(0, 0);
      cancelAnimationFrame(animId);
      document.removeEventListener("visibilitychange", syncAnimation);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      renderer.domElement.removeEventListener("pointermove", onMove);
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("pointerup", onUp);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
    // Scene initializes once; reactive changes flow via refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!webglOk) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[400px] p-8 text-center day-panel bg-[#0B1020] border border-gold/30 rounded-frame">
        <p className="font-cinzel text-sm tracking-[0.18em] uppercase text-gold-light mb-2">
          WebGL Unavailable — Architectural Mode Active
        </p>
        <p className="font-inter text-xs text-[var(--text-muted)] max-w-sm">
          Use the floor selector and direct links beside this view to explore every wing of Hari Sharma&apos;s portfolio.
        </p>
      </div>
    );
  }

  return (
    <div className="relative w-full h-[400px] sm:h-[480px] lg:h-[580px] rounded-frame overflow-hidden day-panel bg-[#0B1020]">
      <div ref={mountRef} className="w-full h-full" aria-label="Interactive Open 3D Grand Staircase Atrium" />
      {enteringLabel && (
        <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-frame border border-candlelight bg-[#0B1020]/90 font-cinzel text-[11px] font-bold tracking-[0.16em] uppercase text-candlelight shadow-[0_0_20px_rgba(244,201,120,0.45)]">
          {enteringLabel}
        </div>
      )}
      {!enteringLabel && hoveredLabel && (
        <div className="pointer-events-none absolute top-3 left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-frame border border-candlelight day-panel bg-[#0B1020]/90 font-cinzel text-[11px] font-bold tracking-[0.14em] uppercase text-candlelight shadow-lg">
          {hoveredLabel}
          {hoveredLabel !== "Inspect certificate" && (
            <> &middot; {hoveredIsDoor ? "Click to Enter" : "Click to Align"}</>
          )}
        </div>
      )}
      {mounted &&
        createPortal(
          <div
            ref={portalVeilRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[9995] flex items-center justify-center"
            style={{
              opacity: 0,
              background:
                "radial-gradient(circle at 50% 50%, #FFF7DB 0%, #F4CE7C 30%, #8A5D20 68%, #10101C 100%)",
              willChange: "opacity, transform",
            }}
          >
            <div
              ref={portalTextRef}
              className="font-magical text-2xl sm:text-4xl tracking-[0.08em] text-[#3B1722] uppercase drop-shadow-[0_1px_12px_rgba(255,247,219,0.9)]"
              style={{ opacity: 0, transition: "opacity 180ms ease" }}
            />
          </div>,
          document.body
        )}
    </div>
  );
}
