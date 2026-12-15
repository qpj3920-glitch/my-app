import gsap from "gsap";

export function flashScreen(strength = 0.9, duration = 1.1) {
  if (typeof document === "undefined") return;
  const element = document.getElementById("scene-flash");
  if (!element) return;
  gsap.killTweensOf(element);
  gsap.set(element, { opacity: strength });
  gsap.to(element, { opacity: 0, duration, ease: "power2.out" });
}
