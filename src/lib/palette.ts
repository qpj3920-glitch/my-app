import { Color, Vector3 } from "three";
import type { CameraFocus } from "@/store/useExperienceStore";

export const dimensionState = {
  /** 0 = daylight studio, 1 = cyberpunk night */
  blend: 0,
  /** 0..1 progress of the shockwave after a dimension switch */
  wave: 0,
  origin: new Vector3(-2.8, 0.9, -3.45),
  switching: false,
};

const c = (hex: string) => new Color(hex);

export const palette = {
  day: {
    bg: c("#dfcfb6"),
    fog: c("#e2d2b8"),
    wall: c("#d7c6ab"),
    wallShade: c("#c4b195"),
    floor: c("#a3815c"),
    desk: c("#b48555"),
    deskDark: c("#8d6138"),
    metal: c("#7d7469"),
    trim: c("#efe4d2"),
    neon: c("#ffd7a0"),
    skyTop: c("#8fb6c6"),
    skyHorizon: c("#f3d9b0"),
    sun: c("#ffd59b"),
    rim: c("#9fc6d8"),
    dust: c("#e8d9bf"),
    shadow: c("#6b5136"),
  },
  night: {
    bg: c("#070a12"),
    fog: c("#080c16"),
    wall: c("#161d2b"),
    wallShade: c("#0f1420"),
    floor: c("#10141d"),
    desk: c("#241c20"),
    deskDark: c("#161114"),
    metal: c("#3c4658"),
    trim: c("#2a3448"),
    neon: c("#22e6ff"),
    skyTop: c("#0a1022"),
    skyHorizon: c("#2b1a3e"),
    sun: c("#7aa2ff"),
    rim: c("#ff3d81"),
    dust: c("#7de7ff"),
    shadow: c("#04060b"),
  },
};

export const neonMagenta = c("#ff3d81");
export const neonCyan = c("#22e6ff");

export type CameraPreset = {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
  focusDistance: number;
  bokehScale: number;
  maxDistance: number;
  minDistance: number;
};

export const cameraPresets: Record<CameraFocus, CameraPreset> = {
  overview: {
    position: [0.25, 2.05, 3.65],
    target: [0.2, 1.2, -2.5],
    fov: 50,
    focusDistance: 6.1,
    bokehScale: 2.1,
    maxDistance: 6.7,
    minDistance: 4.2,
  },
  monitor: {
    position: [-1.35, 1.5, -1.28],
    target: [-1.35, 1.42, -3.55],
    fov: 34,
    focusDistance: 2.27,
    bokehScale: 2.6,
    maxDistance: 4.5,
    minDistance: 1.1,
  },
  book: {
    position: [0.42, 1.24, -2.32],
    target: [0.35, 0.82, -2.98],
    fov: 32,
    focusDistance: 1.05,
    bokehScale: 2.8,
    maxDistance: 4,
    minDistance: 0.9,
  },
  skills: {
    position: [2.8, 1.8, 0.1],
    target: [4.95, 1.92, -1.4],
    fov: 34,
    focusDistance: 2.55,
    bokehScale: 2.4,
    maxDistance: 6,
    minDistance: 1.6,
  },
  contact: {
    position: [-3.0, 1.22, 1.08],
    target: [-4.3, 1.06, 0.22],
    fov: 36,
    focusDistance: 1.5,
    bokehScale: 2.4,
    maxDistance: 5,
    minDistance: 1.4,
  },
};
