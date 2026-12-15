import { create } from "zustand";

export type Phase = "loading" | "ready" | "transitioning" | "exploring";
export type CameraFocus = "overview" | "monitor" | "book" | "skills" | "contact";
export type Dimension = "day" | "cyberpunk";

interface ExperienceState {
  phase: Phase;
  progress: number;
  cameraFocus: CameraFocus;
  dimension: Dimension;
  audioEnabled: boolean;
  muted: boolean;
  activeProject: string | null;
  hoveredSkill: string | null;
  enteredAt: number | null;
  setPhase: (phase: Phase) => void;
  setProgress: (progress: number) => void;
  setCameraFocus: (focus: CameraFocus) => void;
  resetCamera: () => void;
  setDimension: (dimension: Dimension) => void;
  toggleAudio: () => void;
  toggleMuted: () => void;
  setActiveProject: (id: string | null) => void;
  setHoveredSkill: (id: string | null) => void;
  markEntered: () => void;
}

export const useExperienceStore = create<ExperienceState>((set) => ({
  phase: "loading",
  progress: 0,
  cameraFocus: "overview",
  dimension: "day",
  audioEnabled: true,
  muted: false,
  activeProject: "halo",
  hoveredSkill: null,
  enteredAt: null,
  setPhase: (phase) => set({ phase }),
  setProgress: (progress) => set({ progress: Math.max(0, Math.min(100, progress)) }),
  setCameraFocus: (cameraFocus) => set({ cameraFocus }),
  resetCamera: () => set({ cameraFocus: "overview" }),
  setDimension: (dimension) => set({ dimension }),
  toggleAudio: () => set((state) => ({ audioEnabled: !state.audioEnabled })),
  toggleMuted: () => set((state) => ({ muted: !state.muted })),
  setActiveProject: (activeProject) => set({ activeProject }),
  setHoveredSkill: (hoveredSkill) => set({ hoveredSkill }),
  markEntered: () => set({ enteredAt: Date.now() }),
}));
