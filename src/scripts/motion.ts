// The one place motion starts. Rules (DESIGN.md):
// - The page is finished without this file. Motion animates from that state.
// - Motion plays for everyone, whatever the system setting.
// - ?still in the URL sets data-still on <html>. Then nothing here runs. It is
//   for checks and screenshots; there is no switch on the page.
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

type Cleanup = () => void;
type Scene = () => Cleanup | void;

const root = document.documentElement;

export const isStill = (): boolean => root.hasAttribute("data-still");

/** Reads a duration token such as --dur-name ("800ms") as seconds. */
export function dur(name: string): number {
  const raw = getComputedStyle(root).getPropertyValue(name).trim();
  const n = parseFloat(raw);
  if (Number.isNaN(n)) return 0.6;
  return raw.endsWith("ms") ? n / 1000 : n;
}

export function startMotion(scene: Scene): void {
  // The real fonts first, so positions are right, but never wait long for them.
  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(() => {
    if (isStill()) {
      root.setAttribute("data-motion", "off");
      return;
    }
    gsap.context(() => scene());
    root.setAttribute("data-motion", "on");
    requestAnimationFrame(() => ScrollTrigger.refresh());
  });
}

/**
 * Before-and-after numbers. Each [data-count] element is set to its start
 * value when motion starts, then counts to the real value as soon as all of it
 * is on screen, so nobody stops on the old value. On revert the printed value
 * comes back untouched.
 */
export function counters(scope: ParentNode = document): Cleanup {
  const els = Array.from(scope.querySelectorAll<HTMLElement>("[data-count]"));
  const finals = els.map((el) => el.textContent ?? "");
  els.forEach((el, i) => {
    const from = Number(el.dataset.from);
    const to = Number(el.dataset.to);
    const decimals = Number(el.dataset.decimals ?? 0);
    const unit = el.dataset.unit ?? "";
    const prefix = el.dataset.prefix ?? "";
    const fmt = (n: number) =>
      prefix + n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + unit;
    const state = { n: from };
    el.textContent = fmt(from);
    gsap.to(state, {
      n: to,
      duration: dur("--dur-count"),
      ease: "power3.out",
      onUpdate: () => {
        el.textContent = fmt(state.n);
      },
      onComplete: () => {
        el.textContent = finals[i] ?? "";
      },
      scrollTrigger: { trigger: el, start: "bottom bottom", once: true },
    });
  });
  return () => els.forEach((el, i) => (el.textContent = finals[i] ?? ""));
}
