// Page checker. Not part of the build. Run it on the built site: `npm run
// build`, copy this file into dist/, `npm run preview`, then in the browser
// console (or from a browser tool)
//   await import("/page-check.js"); [__check(), __countCheck(), await __links(), await __budget()]
// Run it at 320, 375, 768, 1024, 1440 and 2560 px, with ?still and with motion
// on, and once with the light theme. Read console errors separately.
//
// __check() reports:
//   overflowX   page wider than the screen (should be 0)
//   outside     elements reaching past the screen edge
//   spill       elements wider than their parent (bleeds on purpose are fine)
//   brokenImg   images that failed to load
//   h1, h1Name  exactly one h1, and what it says
//   motion      data-motion on <html>; still is true when animations are off
// __countCheck() sets every counter to its start and end value and reports any
// that would spill out of its cell, or change the height of the row around it
// (a shift while it counts), then puts the text back.
// __links() reports links to an #id that isn't on the page, and same-site links
// that don't load. Outside links are checked from the shell, not here.
// __budget() reports font files and JavaScript loaded so far (at most 4 font
// files on first load, JavaScript under 100 KB) and the layout shift (CLS, keep
// under 0.1). Call it before scrolling for the first-load numbers.

window.__check = () => {
  const W = document.documentElement.clientWidth;
  const out = { width: W, h1: document.querySelectorAll("h1").length, overflowX: document.documentElement.scrollWidth - W };
  const outside = [];
  document.querySelectorAll("body *").forEach((el) => {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || el.closest(".sr-only")) return;
    const r = el.getBoundingClientRect();
    if (!r.width) return;
    if (r.right > W + 1 || r.left < -1) outside.push((el.className || el.tagName) + " " + Math.round(r.left) + ".." + Math.round(r.right));
  });
  out.outside = outside.slice(0, 12);
  const spill = [];
  document.querySelectorAll("body *").forEach((el) => {
    if (el.closest(".sr-only")) return;
    const p = el.parentElement;
    if (!p || p === document.body) return;
    const cs = getComputedStyle(el);
    if (cs.position === "absolute" || cs.position === "fixed" || cs.display === "none") return;
    const pcs = getComputedStyle(p);
    if (pcs.overflow !== "visible") return;
    const r = el.getBoundingClientRect(),
      pr = p.getBoundingClientRect();
    if (!r.width || !pr.width) return;
    const d = Math.round(r.right - pr.right);
    if (d > 2) spill.push(el.tagName + "." + el.className + " in " + p.tagName + "." + p.className + " +" + d);
  });
  out.spill = spill.slice(0, 12);
  out.brokenImg = [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src);
  out.h1Name = document.querySelector("h1")?.textContent.replace(/\s+/g, " ").trim();
  out.height = document.documentElement.scrollHeight;
  out.motion = document.documentElement.dataset.motion;
  out.still = document.documentElement.hasAttribute("data-still");
  return out;
};

window.__countCheck = () => {
  const res = [];
  document.querySelectorAll("[data-count]").forEach((el) => {
    const orig = el.textContent;
    const from = +el.dataset.from,
      to = +el.dataset.to,
      dec = +(el.dataset.decimals || 0);
    const fmt = (v) => (el.dataset.prefix || "") + v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + (el.dataset.unit || "");
    let cell = el.parentElement;
    while (cell && getComputedStyle(cell).display.includes("inline")) cell = cell.parentElement;
    const row = cell.parentElement || cell;
    const heights = [fmt(from), fmt(to)].map((v) => {
      el.textContent = v;
      const w = el.getBoundingClientRect().width,
        cw = cell.getBoundingClientRect().width;
      if (w > cw + 1) res.push(v + " w=" + Math.round(w) + " cell=" + Math.round(cw) + " SPILL");
      return Math.round(row.getBoundingClientRect().height);
    });
    if (heights[0] !== heights[1]) res.push(fmt(to) + " row " + heights[0] + "->" + heights[1] + " SHIFT");
    el.textContent = orig;
  });
  return res.length ? res : "counts ok";
};

window.__links = async () => {
  const bad = [];
  const seen = new Set();
  for (const a of document.querySelectorAll("a[href]")) {
    const href = a.getAttribute("href");
    if (href.startsWith("#")) {
      if (href.length > 1 && !document.getElementById(decodeURIComponent(href.slice(1)))) bad.push("no such id " + href);
      continue;
    }
    const url = new URL(href, location.href);
    if (url.origin !== location.origin || seen.has(url.pathname)) continue;
    seen.add(url.pathname);
    const res = await fetch(url.pathname, { method: "HEAD" });
    if (!res.ok) bad.push(res.status + " " + url.pathname);
  }
  return bad.length ? bad : "links ok";
};

window.__budget = async () => {
  const loaded = performance.getEntriesByType("resource");
  const fonts = loaded.filter((r) => /\.(woff2?|ttf|otf)(\?|$)/.test(r.name));
  const scripts = loaded.filter((r) => /\.m?js(\?|$)/.test(new URL(r.name).pathname));
  const kb = (n) => Math.round((n / 1024) * 10) / 10;
  const cls = await new Promise((done) => {
    let sum = 0;
    const po = new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) sum += e.value;
    });
    po.observe({ type: "layout-shift", buffered: true });
    setTimeout(() => {
      po.disconnect();
      done(Math.round(sum * 1000) / 1000);
    }, 200);
  });
  return {
    fonts: fonts.length,
    fontFiles: fonts.map((r) => r.name.split("/").pop().split("?")[0]),
    jsFiles: scripts.length,
    jsKB: kb(scripts.reduce((n, r) => n + (r.encodedBodySize || r.transferSize || 0), 0)),
    cls,
  };
};
