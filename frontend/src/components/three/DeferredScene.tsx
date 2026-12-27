"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { MagicalSceneLoader } from "@/components/three/MagicalSceneLoader";

export function DeferredScene({
  className,
  children,
  loadingTitle = "Conjuring 3D Grand Staircase",
}: {
  className: string;
  children: ReactNode;
  loadingTitle?: string;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!container.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setMounted(true);
        observer.disconnect();
      }
    }, { rootMargin: "80px" });
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={container} className={className}>
      {mounted ? (
        children
      ) : (
        <MagicalSceneLoader
          title={loadingTitle}
          subtitle="Initializing Gothic castle atrium, stairs & lighting..."
          slowMessage="Almost ready — assembling 3D architecture for smooth exploration."
        />
      )}
    </div>
  );
}
