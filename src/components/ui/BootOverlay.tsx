"use client";

import { useExperienceStore } from "@/store/useExperienceStore";
import { requestEnterWorld } from "@/lib/enterWorld";

export default function BootOverlay() {
  const phase = useExperienceStore((state) => state.phase);
  const progress = useExperienceStore((state) => state.progress);

  if (phase === "exploring") return null;

  const ready = phase === "ready";
  const percent = Math.min(100, Math.round(progress));

  return (
    <div
      className="boot"
      style={{
        opacity: phase === "transitioning" ? 0 : 1,
        transition: "opacity 700ms ease",
      }}
    >
      <div className="boot-row">
        <span>narin v. — spatial portfolio</span>
        <span>build 2026.12 · webgl</span>
      </div>
      <div className="boot-row">
        <span>{ready ? "room ready" : "synthesising room · shaders · audio"}</span>
        <span>{String(percent).padStart(3, "0")}%</span>
      </div>
      <div className="boot-bar">
        <i style={{ width: `${percent}%` }} />
      </div>
      {ready ? (
        <button type="button" className="boot-enter" onClick={requestEnterWorld}>
          enter world
        </button>
      ) : (
        <span className="boot-hint">first load takes a few seconds · sound on</span>
      )}
    </div>
  );
}
