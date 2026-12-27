"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MagicalSceneLoader } from "@/components/three/MagicalSceneLoader";

export type OwlDeliveryState = "idle" | "sending" | "flying" | "delivered";

interface OwlerySceneProps {
  deliveryState: OwlDeliveryState;
  skipAnimation: boolean;
  onDeliveryComplete?: () => void;
  stageRef: React.RefObject<HTMLDivElement | null>;
  deskRef: React.RefObject<HTMLDivElement | null>;
  perchRef: React.RefObject<HTMLDivElement | null>;
  portraitRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Responsive 3D Owlery Window loading /images/owl.glb.
 * - Perched mode (idle / sending / delivered) & ALL mobile viewports (< 1024px):
 *   WebGL canvas stays STRICTLY inside the dark moonlit Owlery box (overflow-hidden)
 *   with a live ResizeObserver so the owl ALWAYS rests cleanly on the wooden perch
 *   and can NEVER drift onto the form or buttons.
 * - Desktop delivery flight (deliveryState === "flying" && width >= 1024px):
 *   Expands seamlessly over the 3-column stage so the owl flies from its perch to the
 *   Writing Desk, picks up the sealed envelope, and delivers straight onto Hari's photo.
 */
export default function OwleryScene({
  deliveryState,
  skipAnimation,
  onDeliveryComplete,
  stageRef,
  deskRef,
  perchRef,
  portraitRef,
}: OwlerySceneProps) {
  const localMountRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [loadPct, setLoadPct] = useState<number>(0);

  const stateRef = useRef(deliveryState);
  const skipRef = useRef(skipAnimation);
  const doneRef = useRef(onDeliveryComplete);

  stateRef.current = deliveryState;
  skipRef.current = skipAnimation;
  doneRef.current = onDeliveryComplete;

  useEffect(() => {
    const mount = localMountRef.current;
    const perchEl = perchRef.current;
    const stageEl = stageRef.current;
    if (!mount || !perchEl || !stageEl) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setStatus("error");
      return;
    }

    const scene = new THREE.Scene();
    const CAM_Z = 5.4;
    const FOV = 40;
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 100);
    camera.position.set(0, 0, CAM_Z);
    camera.lookAt(0, 0, 0);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.innerHTML = "";
    mount.appendChild(renderer.domElement);

    const disposables: { dispose: () => void }[] = [];

    // Crisp balanced lighting for feathers & amber eyes
    scene.add(new THREE.AmbientLight("#A6B6D4", 1.25));
    scene.add(new THREE.HemisphereLight("#E8F0FF", "#6B4E2D", 1.2));

    const frontKey = new THREE.DirectionalLight("#FFECC8", 2.1);
    frontKey.position.set(3, 4.5, 6);
    scene.add(frontKey);

    const rimLight = new THREE.DirectionalLight("#C7DAFF", 1.35);
    rimLight.position.set(-3, 3.5, -4);
    scene.add(rimLight);

    // Local perched mode geometry: owl stands centered at local (0, 0, 0) scaled neatly to perch box
    const owlRoot = new THREE.Group();
    scene.add(owlRoot);

    // Wax-sealed envelope visible only during flight delivery
    const envMat = new THREE.MeshStandardMaterial({ color: "#EFE2BF", roughness: 0.62 });
    const sealMat = new THREE.MeshStandardMaterial({ color: "#7C1F2B", roughness: 0.35 });
    const envelope = new THREE.Group();
    const envBody = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.036), envMat);
    const seal = new THREE.Mesh(new THREE.CircleGeometry(0.062, 12), sealMat);
    seal.position.z = 0.022;
    envelope.add(envBody, seal);
    envelope.position.set(0, 0.14, 0.32);
    envelope.visible = false;
    owlRoot.add(envelope);
    disposables.push(envMat, sealMat, envBody.geometry, seal.geometry);

    let mixer: THREE.AnimationMixer | null = null;
    let loadedModel: THREE.Object3D | null = null;
    let normalizedUnitScale = 1;
    let lastModelHeight = 0;

    const applyModelScale = (targetHeight: number) => {
      if (!loadedModel) return;
      if (Math.abs(targetHeight - lastModelHeight) < 0.008) return;
      lastModelHeight = targetHeight;

      // Subtract parent owlRoot position so world-space Box3 normalizes purely in local space
      const prevRotY = owlRoot.rotation.y;
      const prevRotZ = owlRoot.rotation.z;
      owlRoot.rotation.set(0, 0, 0);
      loadedModel.scale.setScalar(normalizedUnitScale * targetHeight);
      loadedModel.position.set(0, 0, 0);
      owlRoot.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(loadedModel);
      const center = new THREE.Vector3();
      box.getCenter(center);

      loadedModel.position.x -= center.x - owlRoot.position.x;
      loadedModel.position.z -= center.z - owlRoot.position.z;
      loadedModel.position.y -= box.min.y - owlRoot.position.y;
      owlRoot.rotation.set(0, prevRotY, prevRotZ);
    };

    const visibleHeightAtZ = (z: number) =>
      2 * (CAM_Z - z) * Math.tan(THREE.MathUtils.degToRad(FOV / 2));

    let currentMode: "perched" | "stageFlight" = "perched";
    let lastW = 0;
    let lastH = 0;

    const syncMountAndRenderer = (mode: "perched" | "stageFlight") => {
      if (mode !== currentMode) {
        currentMode = mode;
      }

      if (mode === "stageFlight") {
        // Expand canvas overlay seamlessly over the 3-column desktop Contact stage
        const sRect = stageEl.getBoundingClientRect();
        const pRect = perchEl.getBoundingClientRect();
        const w = Math.max(Math.round(sRect.width), 1);
        const h = Math.max(Math.round(sRect.height), 1);
        perchEl.style.overflow = "visible";
        mount.style.position = "absolute";
        mount.style.left = `${Math.round(sRect.left - pRect.left)}px`;
        mount.style.top = `${Math.round(sRect.top - pRect.top)}px`;
        mount.style.width = `${w}px`;
        mount.style.height = `${h}px`;
        mount.style.zIndex = "30";
        if (w !== lastW || h !== lastH) {
          lastW = w;
          lastH = h;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      } else {
        // Strictly locked INSIDE the dark moonlit Owlery box!
        const w = Math.max(Math.round(perchEl.clientWidth), 1);
        const h = Math.max(Math.round(perchEl.clientHeight), 1);
        perchEl.style.overflow = "hidden";
        mount.style.position = "absolute";
        mount.style.left = "0px";
        mount.style.top = "0px";
        mount.style.width = "100%";
        mount.style.height = "100%";
        mount.style.zIndex = "10";
        if (w !== lastW || h !== lastH) {
          lastW = w;
          lastH = h;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    };

    const pxToWorld = (pxX: number, pxY: number, viewW: number, viewH: number, z = 0) => {
      const hAtZ = visibleHeightAtZ(z);
      return new THREE.Vector3(
        ((pxX - viewW / 2) / viewH) * hAtZ,
        (-(pxY - viewH / 2) / viewH) * hAtZ,
        z
      );
    };

    // Place owl feet right on top of the CSS wooden perch bar (bottom: 20%, bar height ~13px)
    const getPerchedPosAndHeight = () => {
      const pW = Math.max(perchEl.clientWidth, 1);
      const pH = Math.max(perchEl.clientHeight, 1);
      const barHeightPx = window.innerWidth >= 640 ? 14 : 12;
      const perchTopPxY = pH * 0.8 - barHeightPx + 2;
      const h0 = visibleHeightAtZ(0);
      const owlY = (-(perchTopPxY - pH / 2) / pH) * h0;
      const owlHeight = h0 * 0.58;
      return { pW, pH, owlPos: new THREE.Vector3(0, owlY, 0), owlHeight };
    };

    let cancelled = false;
    let modelRequested = false;

    const loadOwlModel = () => {
      if (modelRequested || cancelled) return;
      modelRequested = true;
      const gltfLoader = new GLTFLoader();
      gltfLoader.load(
        "/images/owl.glb",
        (gltf) => {
          if (cancelled) return;
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          box.getSize(size);
          normalizedUnitScale = 1 / Math.max(size.x, size.y, size.z, 0.001);

          owlRoot.add(model);
          loadedModel = model;

          syncMountAndRenderer("perched");
          const { owlPos, owlHeight } = getPerchedPosAndHeight();
          applyModelScale(owlHeight);
          owlRoot.position.copy(owlPos);

          if (gltf.animations && gltf.animations.length > 0) {
            mixer = new THREE.AnimationMixer(model);
            mixer.clipAction(gltf.animations[0]).play();
          }

          setStatus("ready");
        },
        (progress) => {
          if (progress.total > 0) {
            setLoadPct(Math.round((progress.loaded / progress.total) * 100));
          }
        },
        () => {
          if (!cancelled) setStatus("error");
        }
      );
    };

    // Observe container resize so Chrome DevTools responsive switches resize immediately!
    const ro = new ResizeObserver(() => {
      syncMountAndRenderer(currentMode);
    });
    ro.observe(perchEl);

    let isVisible = false;
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? false;
        syncAnimation();
        if (isVisible) loadOwlModel();
      },
      { rootMargin: "250px", threshold: 0.01 }
    );
    io.observe(perchEl);

    syncMountAndRenderer("perched");

    let flightCurve: THREE.CatmullRomCurve3 | null = null;
    let flightProgress = 0;
    let flyingActive = false;
    let deliveredFired = false;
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
      const isDesktop = window.innerWidth >= 1024;
      const wantsFlight = stateRef.current === "flying";

      if (wantsFlight && skipRef.current) {
        flyingActive = false;
        flightProgress = 0;
        flightCurve = null;
        syncMountAndRenderer("perched");
        const { owlPos, owlHeight } = getPerchedPosAndHeight();
        applyModelScale(owlHeight);
        owlRoot.position.copy(owlPos);
        owlRoot.rotation.set(0, 0, 0);
        envelope.visible = false;
        doneRef.current?.();
        renderer.render(scene, camera);
        return;
      }

      if (wantsFlight && isDesktop) {
        // Desktop cross-stage delivery straight onto Hari's portrait!
        syncMountAndRenderer("stageFlight");
        if (mixer) mixer.update(dt);

        if (!flyingActive || !flightCurve) {
          flyingActive = true;
          flightProgress = 0;
          deliveredFired = false;

          const sRect = stageEl.getBoundingClientRect();
          const sW = Math.max(sRect.width, 1);
          const sH = Math.max(sRect.height, 1);
          const pRect = perchEl.getBoundingClientRect();
          const barHeightPx = 14;
          const startPxX = pRect.left - sRect.left + pRect.width / 2;
          const startPxY = pRect.top - sRect.top + pRect.height * 0.8 - barHeightPx * 0.7;
          const start = pxToWorld(startPxX, startPxY, sW, sH, 0);

          const dRect = deskRef.current?.getBoundingClientRect();
          const desk = dRect
            ? pxToWorld(
                dRect.left - sRect.left + dRect.width * 0.58,
                dRect.top - sRect.top + dRect.height * 0.5,
                sW,
                sH,
                0.7
              )
            : start.clone().add(new THREE.Vector3(-2.4, 0.2, 0.7));

          const portRect = portraitRef.current?.getBoundingClientRect();
          const photo = portRect
            ? pxToWorld(
                portRect.left - sRect.left + portRect.width * 0.5,
                portRect.top - sRect.top + portRect.height * 0.62,
                sW,
                sH,
                0.75
              )
            : start.clone().add(new THREE.Vector3(2.4, 0.1, 0.75));

          const highArc = start.clone().lerp(photo, 0.5).add(new THREE.Vector3(0, 0.95, 1.0));
          const returnArc = photo.clone().lerp(start, 0.5).add(new THREE.Vector3(0, 0.8, 0.6));

          const flightOwlHeight = (pRect.height * 0.54 / sH) * visibleHeightAtZ(0);
          applyModelScale(flightOwlHeight);

          flightCurve = new THREE.CatmullRomCurve3([start, desk, highArc, photo, returnArc, start]);
        }

        flightProgress += dt / 4.4;
        if (flightProgress >= 1) {
          flyingActive = false;
          flightProgress = 0;
          flightCurve = null;
          envelope.visible = false;
          syncMountAndRenderer("perched");
          const { owlPos, owlHeight } = getPerchedPosAndHeight();
          applyModelScale(owlHeight);
          owlRoot.position.copy(owlPos);
          owlRoot.rotation.set(0, 0, 0);
          if (loadedModel) loadedModel.rotation.x = 0;
          if (!deliveredFired) {
            deliveredFired = true;
            doneRef.current?.();
          }
        } else {
          const pos = flightCurve.getPoint(flightProgress);
          const tangent = flightCurve.getTangent(flightProgress);
          owlRoot.position.copy(pos);
          owlRoot.rotation.y = THREE.MathUtils.lerp(
            owlRoot.rotation.y,
            Math.atan2(tangent.x, Math.max(0.25, Math.abs(tangent.z))) * 0.55,
            0.16
          );
          owlRoot.rotation.z = THREE.MathUtils.lerp(owlRoot.rotation.z, -tangent.x * 0.18, 0.16);
          if (loadedModel && !mixer) {
            loadedModel.rotation.x = Math.sin(t * 11) * 0.08;
          }
          envelope.visible = flightProgress >= 0.18 && flightProgress <= 0.68;
        }
      } else if (wantsFlight && !isDesktop) {
        // Mobile delivery animation stays cleanly INSIDE the dark moonlit container!
        syncMountAndRenderer("perched");
        if (mixer) mixer.update(dt);
        if (!flyingActive) {
          flyingActive = true;
          flightProgress = 0;
          deliveredFired = false;
        }
        flightProgress += dt / 2.2;
        const { owlPos, owlHeight } = getPerchedPosAndHeight();
        applyModelScale(owlHeight);
        if (flightProgress >= 1) {
          flyingActive = false;
          flightProgress = 0;
          envelope.visible = false;
          owlRoot.position.copy(owlPos);
          owlRoot.rotation.set(0, 0, 0);
          if (!deliveredFired) {
            deliveredFired = true;
            doneRef.current?.();
          }
        } else {
          const arc = Math.sin(flightProgress * Math.PI);
          owlRoot.position.set(
            owlPos.x + Math.sin(flightProgress * Math.PI * 2) * 0.28,
            owlPos.y + arc * 0.42,
            0.25 * arc
          );
          owlRoot.rotation.y = Math.sin(flightProgress * Math.PI * 2) * 0.28;
          owlRoot.rotation.z = 0;
          envelope.visible = flightProgress > 0.15 && flightProgress < 0.85;
        }
      } else {
        // Perched state: ALWAYS strictly inside the dark moonlit Owlery box!
        flyingActive = false;
        flightCurve = null;
        envelope.visible = false;
        syncMountAndRenderer("perched");
        const { owlPos, owlHeight } = getPerchedPosAndHeight();
        applyModelScale(owlHeight);
        owlRoot.rotation.z = 0;
        if (loadedModel && !mixer) loadedModel.rotation.x = 0;

        if (isDesktop) {
          if (mixer) mixer.update(dt);
          owlRoot.position.set(owlPos.x, owlPos.y + Math.sin(t * 1.4) * 0.03, 0);
          const targetYaw = stateRef.current === "sending" ? -0.42 : Math.sin(t * 0.6) * 0.18;
          owlRoot.rotation.y = THREE.MathUtils.lerp(owlRoot.rotation.y, targetYaw, 0.06);
        } else {
          // Mobile: calm, completely steady owl centered directly on the wooden perch
          owlRoot.position.copy(owlPos);
          owlRoot.rotation.y = stateRef.current === "sending" ? -0.22 : 0;
        }
      }

      renderer.render(scene, camera);
    };

    const syncAnimation = () => {
      cancelAnimationFrame(animId);
      if (isVisible && !document.hidden) animId = requestAnimationFrame(animate);
    };
    document.addEventListener("visibilitychange", syncAnimation);

    return () => {
      cancelled = true;
      perchEl.style.overflow = "hidden";
      document.removeEventListener("visibilitychange", syncAnimation);
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(animId);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      mount.innerHTML = "";
    };
  }, [stageRef, perchRef, deskRef, portraitRef]);

  return (
    <div className="pointer-events-none w-full h-full relative">
      {/* Moonlit disc & wooden perch inside the dark Owlery container */}
      <div
        aria-hidden="true"
        className="absolute top-[12%] left-1/2 -translate-x-1/2 w-20 h-20 sm:w-28 sm:h-28 rounded-full bg-[#F6EED9] shadow-[0_0_40px_rgba(246,238,217,0.45)]"
      />
      <div
        aria-hidden="true"
        className="absolute left-[12%] right-[12%] bottom-[20%] h-3 sm:h-3.5 rounded-full bg-gradient-to-b from-[#6B442A] via-[#4A2E1C] to-[#26160C] border border-[#9E7546]/35 shadow-lg"
      />

      {/* Three.js canvas host — locked strictly inside this dark container except during desktop delivery */}
      <div ref={localMountRef} className="pointer-events-none absolute inset-0 z-10" />

      {status === "loading" && (
        <div className="absolute inset-0 z-20">
          <MagicalSceneLoader
            title="Summoning 3D Owl"
            progress={loadPct}
            subtitle="Loading feathers, animations & moonlit perch..."
            slowMessage="The 3D owl model is high-detail (~32 MB) — taking a moment to arrive on slower connections."
          />
        </div>
      )}
      {status === "error" && (
        <div className="absolute inset-0 z-20 flex items-center justify-center p-4 text-center font-mono text-[11px] text-[#E8C176]">
          Could not load `/images/owl.glb`. Check that the file is readable and served by Next.js.
        </div>
      )}
      {status === "ready" && (
        <div className="absolute bottom-2 inset-x-2 z-20 text-center font-mono text-[9px] uppercase tracking-wider text-[#E8C176]/85">
          3D Messenger Owl • Owlery Perch
        </div>
      )}
    </div>
  );
}
