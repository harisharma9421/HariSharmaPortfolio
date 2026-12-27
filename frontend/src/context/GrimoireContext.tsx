"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ExperienceMode } from "@/types/portfolio";

interface GrimoireContextValue {
  lighting: "nox" | "lumos";
  toggleLighting: () => void;
  experienceMode: ExperienceMode;
  setExperienceMode: (mode: ExperienceMode) => void;
  recruiterMode: boolean;
  setRecruiterMode: (val: boolean) => void;
  toggleRecruiterMode: () => void;
  wandEnabled: boolean;
  toggleWand: () => void;
  audioEnabled: boolean;
  toggleAudio: () => void;
  introSeen: boolean;
  dismissIntro: () => void;
  replayIntro: () => void;
  secretChamberOpen: boolean;
  setSecretChamberOpen: (open: boolean) => void;
  staircaseOpen: boolean;
  setStaircaseOpen: (open: boolean) => void;
  reducedMotion: boolean;
}

const GrimoireContext = createContext<GrimoireContextValue | null>(null);

export function GrimoireProvider({ children }: { children: React.ReactNode }) {
  const [lighting, setLighting] = useState<"nox" | "lumos">("nox");
  const [experienceMode, setExperienceModeState] = useState<ExperienceMode>("immersive");
  const [wandEnabled, setWandEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [introSeen, setIntroSeen] = useState(true);
  const [secretChamberOpen, setSecretChamberOpen] = useState(false);
  const [staircaseOpen, setStaircaseOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const recruiterMode = experienceMode === "recruiter";

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMq = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMq);

    try {
      const savedLighting = localStorage.getItem("grimoire_lighting");
      if (savedLighting === "lumos" || savedLighting === "nox") {
        setLighting(savedLighting);
      }

      const savedMode = localStorage.getItem("grimoire_experience_mode");
      const savedRecruiter = localStorage.getItem("grimoire_recruiter_mode");
      if (savedMode === "immersive" || savedMode === "lightweight" || savedMode === "recruiter") {
        setExperienceModeState(savedMode);
      } else if (savedRecruiter === "true") {
        setExperienceModeState("recruiter");
      } else if (mq.matches) {
        setExperienceModeState("lightweight");
      }

      const savedWand = localStorage.getItem("grimoire_wand");
      if (savedWand === "false") {
        setWandEnabled(false);
      }

      const seen = localStorage.getItem("grimoire_intro_seen");
      if (!seen && !mq.matches) {
        setIntroSeen(false);
      } else {
        setIntroSeen(true);
      }
    } catch {
      // localStorage may be unavailable
    }

    setHydrated(true);

    const handleKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "m") {
        e.preventDefault();
        setSecretChamberOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setSecretChamberOpen(false);
        setStaircaseOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      mq.removeEventListener("change", onMq);
      window.removeEventListener("keydown", handleKey);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle("lumos", lighting === "lumos");
    try {
      localStorage.setItem("grimoire_lighting", lighting);
    } catch {
      // ignore
    }
  }, [hydrated, lighting]);

  useEffect(() => {
    document.documentElement.classList.toggle("recruiter-mode", recruiterMode);
    if (!hydrated) return;
    try {
      localStorage.setItem("grimoire_experience_mode", experienceMode);
      localStorage.setItem("grimoire_recruiter_mode", String(recruiterMode));
    } catch {
      // ignore
    }
  }, [hydrated, experienceMode, recruiterMode]);

  const toggleLighting = useCallback(
    () => setLighting((prev) => (prev === "nox" ? "lumos" : "nox")),
    []
  );

  const setExperienceMode = useCallback((mode: ExperienceMode) => {
    setExperienceModeState(mode);
  }, []);

  const setRecruiterMode = useCallback((val: boolean) => {
    setExperienceModeState(val ? "recruiter" : "immersive");
  }, []);

  const toggleRecruiterMode = useCallback(() => {
    setExperienceModeState((prev) => (prev === "recruiter" ? "immersive" : "recruiter"));
  }, []);

  const toggleWand = useCallback(() => {
    setWandEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("grimoire_wand", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const toggleAudio = useCallback(() => setAudioEnabled((prev) => !prev), []);

  const dismissIntro = useCallback(() => {
    try {
      localStorage.setItem("grimoire_intro_seen", "true");
    } catch {
      // ignore
    }
    setIntroSeen(true);
  }, []);

  const replayIntro = useCallback(() => {
    try {
      localStorage.removeItem("grimoire_intro_seen");
    } catch {
      // ignore
    }
    setIntroSeen(false);
  }, []);

  const value = useMemo<GrimoireContextValue>(
    () => ({
      lighting,
      toggleLighting,
      experienceMode,
      setExperienceMode,
      recruiterMode,
      setRecruiterMode,
      toggleRecruiterMode,
      wandEnabled,
      toggleWand,
      audioEnabled,
      toggleAudio,
      introSeen,
      dismissIntro,
      replayIntro,
      secretChamberOpen,
      setSecretChamberOpen,
      staircaseOpen,
      setStaircaseOpen,
      reducedMotion,
    }),
    [
      lighting,
      toggleLighting,
      experienceMode,
      setExperienceMode,
      recruiterMode,
      setRecruiterMode,
      toggleRecruiterMode,
      wandEnabled,
      toggleWand,
      audioEnabled,
      toggleAudio,
      introSeen,
      dismissIntro,
      replayIntro,
      secretChamberOpen,
      staircaseOpen,
      reducedMotion,
    ]
  );

  return <GrimoireContext.Provider value={value}>{children}</GrimoireContext.Provider>;
}

export function useGrimoire() {
  const ctx = useContext(GrimoireContext);
  if (!ctx) {
    throw new Error("useGrimoire must be used inside GrimoireProvider");
  }
  return ctx;
}
