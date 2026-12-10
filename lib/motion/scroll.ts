import type Lenis from "lenis";
let active: Lenis | null = null;
export function setScrollEngine(engine: Lenis | null) {
  active = engine;
}
export function scrollToTarget(target: string | HTMLElement, offset = -105) {
  if (active) active.scrollTo(target, { offset, duration: 1.05 });
  else {
    const element =
      typeof target === "string" ? document.querySelector(target) : target;
    if (element) window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY + offset, behavior: "instant" });
  }
}
