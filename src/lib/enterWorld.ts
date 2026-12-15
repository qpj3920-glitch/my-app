export const ENTER_WORLD_EVENT = "aether:enter";

export function requestEnterWorld() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(ENTER_WORLD_EVENT));
}
