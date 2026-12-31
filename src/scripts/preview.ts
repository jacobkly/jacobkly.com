// The picture that follows the cursor over a project's name.
// - Links carry data-preview="<image src>"; one [data-preview-box] on the page
//   shows the picture of whichever link is pointed at.
// - Only where there is a real pointer. Touch screens never load the pictures.
// - Keyboard focus shows it too, beside the name. Escape puts it away.
// - The box is aria-hidden: the line under each name says what the project is.
// - With ?still the box jumps to the cursor instead of trailing behind it.
import { gsap, dur, isStill } from "./motion";

/** A length token in rem, such as --preview-gap, in pixels. */
function px(token: string): number {
  const root = getComputedStyle(document.documentElement);
  return parseFloat(root.getPropertyValue(token)) * parseFloat(root.fontSize);
}

export function previews(): void {
  const box = document.querySelector<HTMLElement>("[data-preview-box]");
  const links = Array.from(document.querySelectorAll<HTMLElement>("[data-preview]"));
  if (!box || links.length === 0 || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const pictures = new Map<HTMLElement, HTMLImageElement>();
  let active: HTMLElement | null = null;
  /** Shown by keyboard focus, so it stays beside the name, not the cursor. */
  let anchored = false;
  let at = { x: 0, y: 0 };

  const load = () => {
    if (pictures.size > 0) return;
    for (const link of links) {
      const img = new Image();
      img.alt = "";
      img.decoding = "async";
      img.src = link.dataset.preview!;
      pictures.set(link, img);
      box.append(img);
    }
  };

  // Fetched once the projects are about a screen away, so they're ready by the
  // time anyone points at one and cost nothing to a visitor who never gets there.
  const near = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      near.disconnect();
      load();
    },
    { rootMargin: "100% 0px" },
  );
  for (const link of links) near.observe(link);

  const follow = { duration: dur("--dur-follow"), ease: "power3.out" };
  const toX = gsap.quickTo(box, "x", follow);
  const toY = gsap.quickTo(box, "y", follow);

  /**
   * Above and to the right of the point, so it doesn't cover the text below the
   * name. Below it when the top of the window is too close. In a window too
   * short for either, the side with more room.
   */
  const place = (jump: boolean) => {
    const gap = px("--preview-gap");
    const { offsetWidth: w, offsetHeight: h } = box;
    const maxX = document.documentElement.clientWidth - w - gap;
    const maxY = window.innerHeight - h - gap;
    const above = at.y - h - gap;
    const x = Math.max(gap, Math.min(at.x + gap, maxX));
    const goAbove = above >= gap || at.y > window.innerHeight / 2;
    const y = Math.max(gap, Math.min(goAbove ? above : at.y + gap, maxY));
    if (jump || isStill()) {
      toX(x, x);
      toY(y, y);
      gsap.set(box, { x, y });
    } else {
      toX(x);
      toY(y);
    }
  };

  const beside = (link: HTMLElement) => {
    const r = link.getBoundingClientRect();
    at = { x: r.right, y: r.top };
  };

  const show = (link: HTMLElement) => {
    load();
    active = link;
    const img = pictures.get(link)!;
    const reveal = () => {
      if (active !== link || img.naturalWidth === 0) return;
      for (const other of pictures.values()) other.toggleAttribute("data-on", other === img);
      // Still fading out from the last name: travel there. Otherwise appear in place.
      place(getComputedStyle(box).visibility === "hidden");
      box.setAttribute("data-on", "");
    };
    if (img.complete) reveal();
    else img.addEventListener("load", reveal, { once: true });
  };

  const hide = () => {
    active = null;
    anchored = false;
    box.removeAttribute("data-on");
  };

  for (const link of links) {
    link.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "touch") return;
      anchored = false;
      at = { x: e.clientX, y: e.clientY };
      show(link);
    });
    link.addEventListener("pointermove", (e) => {
      if (active !== link || e.pointerType === "touch") return;
      anchored = false;
      at = { x: e.clientX, y: e.clientY };
      place(false);
    });
    link.addEventListener("pointerleave", hide);
    link.addEventListener("focus", () => {
      if (!link.matches(":focus-visible")) return;
      anchored = true;
      beside(link);
      show(link);
    });
    link.addEventListener("blur", hide);
  }

  // Focus can scroll the page; the picture stays with its name.
  addEventListener(
    "scroll",
    () => {
      if (!active || !anchored) return;
      beside(active);
      place(true);
    },
    { passive: true },
  );
  addEventListener("keydown", (e) => e.key === "Escape" && hide());
  // A project opens in a new tab. Coming back shouldn't find its picture still up.
  document.addEventListener("visibilitychange", () => document.hidden && hide());
}
