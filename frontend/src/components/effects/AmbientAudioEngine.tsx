"use client";

import { useEffect, useRef } from "react";
import { useGrimoire } from "@/context/GrimoireContext";

const AUDIO_SRC = "/audio/prologue.m4a";

/**
 * Plays the background soundtrack (/audio/prologue.m4a) while the portfolio is displayed.
 * Attempts autoplay immediately when enabled; if the browser autoplay policy blocks it,
 * resumes smoothly on the visitor's first interaction (click, keydown, or touch).
 */
export function AmbientAudioEngine() {
  const { audioEnabled, recruiterMode } = useGrimoire();
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.volume = 0.35;
    audio.preload = "none";
    audioRef.current = audio;

    return () => {
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const shouldPlay = audioEnabled && !recruiterMode;
    if (!shouldPlay) {
      audio.pause();
      return;
    }

    let cleaned = false;
    const tryPlay = () => {
      if (cleaned) return;
      audio
        .play()
        .then(() => {
          window.removeEventListener("pointerdown", tryPlay);
          window.removeEventListener("keydown", tryPlay);
          window.removeEventListener("touchstart", tryPlay);
        })
        .catch(() => {
          // Browser blocked autoplay until user gesture — listeners below will start it
        });
    };

    tryPlay();
    window.addEventListener("pointerdown", tryPlay, { passive: true });
    window.addEventListener("keydown", tryPlay, { passive: true });
    window.addEventListener("touchstart", tryPlay, { passive: true });

    return () => {
      cleaned = true;
      window.removeEventListener("pointerdown", tryPlay);
      window.removeEventListener("keydown", tryPlay);
      window.removeEventListener("touchstart", tryPlay);
    };
  }, [audioEnabled, recruiterMode]);

  return null;
}
