"use client";

import { dimensions } from "@/lib/content";
import { setSfxMuted, sfx } from "@/lib/sfx";
import { requestDimensionToggle } from "@/lib/dimensionSwitch";
import { useExperienceStore, type CameraFocus } from "@/store/useExperienceStore";
import { useMediaQuery } from "@/lib/useMedia";
import MobileSheet from "@/components/ui/MobileSheet";

const sceneMeta: Record<CameraFocus, { num: string; label: string; hint: string }> = {
  overview: { num: "01", label: "OVERVIEW", hint: "drag to look · scroll to step in" },
  monitor: { num: "02", label: "WORK", hint: "click a project · scroll the study" },
  book: { num: "03", label: "ABOUT", hint: "click the right page · grab the CV ribbon" },
  skills: { num: "04", label: "TOOLKIT", hint: "hover an instrument" },
  contact: { num: "05", label: "SIGNAL", hint: "type · transmit" },
};

const stations: { id: CameraFocus; label: string }[] = [
  { id: "overview", label: "ROOM" },
  { id: "monitor", label: "WORK" },
  { id: "book", label: "ABOUT" },
  { id: "skills", label: "TOOLKIT" },
  { id: "contact", label: "SIGNAL" },
];

export default function MinimalHUD() {
  const phase = useExperienceStore((state) => state.phase);
  const focus = useExperienceStore((state) => state.cameraFocus);
  const dimension = useExperienceStore((state) => state.dimension);
  const audioEnabled = useExperienceStore((state) => state.audioEnabled);
  const setCameraFocus = useExperienceStore((state) => state.setCameraFocus);
  const resetCamera = useExperienceStore((state) => state.resetCamera);
  const toggleAudio = useExperienceStore((state) => state.toggleAudio);
  const isMobile = useMediaQuery("(max-width: 760px)");

  if (phase !== "exploring") return null;

  const meta = sceneMeta[focus];
  const scene = dimensions[dimension];

  const go = (next: CameraFocus) => {
    if (next === focus) return;
    sfx.select();
    setCameraFocus(next);
  };

  return (
    <>
      <div className="hud fade-in">
        <div className="hud-brand">
          <strong>NARIN V.</strong>
          <span>SPATIAL PORTFOLIO / 2027</span>
        </div>

        <div className="hud-top-right">
          <button
            type="button"
            className="hud-chip"
            data-on={audioEnabled}
            aria-pressed={audioEnabled}
            onClick={() => {
              toggleAudio();
              setSfxMuted(audioEnabled);
              sfx.click();
            }}
          >
            <span className="dot" />
            {audioEnabled ? "Sound on" : "Sound off"}
          </button>
          <button
            type="button"
            className="hud-chip"
            data-on={dimension === "cyberpunk"}
            onClick={() => {
              sfx.click();
              requestDimensionToggle();
            }}
            aria-label="Toggle day and night dimension"
          >
            <span className="dot" />
            {dimension === "day" ? "Daylight" : "Nightfall"}
          </button>
        </div>

        {focus !== "overview" ? (
          <button
            type="button"
            className="hud-focus-back"
            onClick={() => {
              sfx.back();
              resetCamera();
            }}
          >
            ← Step back <span style={{ opacity: 0.4 }}>esc</span>
          </button>
        ) : null}

        <div className="hud-bottom">
          <div className="hud-caption">
            <span className="kicker">
              SCENE {meta.num} — {meta.label} / {scene.label}
            </span>
            <span className="title">{scene.title}</span>
            <span className="note">
              {scene.note} · {meta.hint}
            </span>
          </div>
          <nav className="hud-nav" aria-label="Rooms">
            {stations.map((station) => (
              <button
                key={station.id}
                type="button"
                data-active={focus === station.id}
                onClick={() => go(station.id)}
              >
                {station.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="hud-hints">
          DRAG TO LOOK · CLICK OBJECTS · DRAG THE MUG · LEVER FOR NIGHT · ESC TO STEP BACK
        </div>
      </div>

      {isMobile ? <MobileSheet /> : null}
    </>
  );
}
