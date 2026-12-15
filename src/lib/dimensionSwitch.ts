export const DIMENSION_EVENT = "aether:dimension";

export function requestDimensionToggle() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(DIMENSION_EVENT));
}
