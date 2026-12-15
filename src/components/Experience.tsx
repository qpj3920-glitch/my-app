"use client";

import { useEffect } from "react";
import SceneContainer from "@/components/canvas/SceneContainer";
import BootOverlay from "@/components/ui/BootOverlay";
import MinimalHUD from "@/components/ui/MinimalHUD";
import { setSfxMuted } from "@/lib/sfx";
import { useExperienceStore } from "@/store/useExperienceStore";

export default function Experience() {
  const audioEnabled = useExperienceStore((state) => state.audioEnabled);

  useEffect(() => {
    setSfxMuted(!audioEnabled);
  }, [audioEnabled]);

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#080a0f]">
      <h1 className="sr-only">NARIN V. — Spatial Portfolio</h1>
      <SceneContainer />
      <div className="grain" />
      <div id="scene-flash" className="pointer-events-none fixed inset-0 z-[25] bg-[#f6ecdc] opacity-0" />
      <BootOverlay />
      <MinimalHUD />
    </main>
  );
}
