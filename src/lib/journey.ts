"use client";

import type Lenis from "lenis";
import { CHAPTERS } from "./chapters";
import { createStore } from "./store";

/**
 * The journey maps document scroll to one continuous rail position `u`.
 * Chapter i occupies u ∈ [i, i + 1). Within a chapter, `local` runs 0→1 over
 * the section height; the first `stickyFrac` of it is the pinned span where the
 * camera holds the chapter's station, the rest is the hand-off to the next.
 */
export const journey = createStore({
  u: 0,
  index: 0,
  local: 0,
  reducedMotion: false,
  muted: true,
});

const layout = {
  tops: CHAPTERS.map(() => 0),
  heights: CHAPTERS.map(() => 1),
  stickyFrac: CHAPTERS.map(() => 0.5),
  vh: 1,
};

let lenis: Lenis | null = null;
let scrollDriver = false;

export const registerLenis = (l: Lenis | null) => {
  lenis = l;
};

export const setScrollDriver = (active: boolean) => {
  scrollDriver = active;
};

export const isScrollDriven = () => scrollDriver;

export const stepScroll = (time: number) => {
  lenis?.raf(time);
};

export function measureSections() {
  layout.vh = window.innerHeight;
  CHAPTERS.forEach((c, i) => {
    const el = document.getElementById(`chapter-${c.id}`);
    if (!el) return;
    const r = el.getBoundingClientRect();
    layout.tops[i] = r.top + window.scrollY;
    layout.heights[i] = Math.max(1, r.height);
    layout.stickyFrac[i] = Math.max(0.05, (r.height - layout.vh) / r.height);
  });
}

export function updateFromScroll(y: number) {
  const n = CHAPTERS.length;
  let i = 0;
  for (let k = n - 1; k >= 0; k--) {
    if (y >= layout.tops[k] - 0.5) {
      i = k;
      break;
    }
  }
  let local = (y - layout.tops[i]) / layout.heights[i];
  // The last chapter can never scroll past its pinned span.
  if (i === n - 1) local = Math.min(local, layout.stickyFrac[i]);
  local = Math.max(0, Math.min(0.99999, local));
  const s = journey.get();
  const u = i + local;
  if (s.u !== u || s.index !== i) journey.set({ u, index: i, local });
}

export const stickyFracOf = (i: number) => layout.stickyFrac[i] ?? 0.5;

/** Progress through chapter i's pinned span, 0 before it and 1 after it. */
export function chapterProgress(i: number, u = journey.get().u) {
  if (u < i) return 0;
  if (u >= i + 1) return 1;
  return Math.min(1, (u - i) / stickyFracOf(i));
}

export function scrollToChapter(i: number, within = 0.12, immediate = false) {
  const top = layout.tops[i] + layout.heights[i] * stickyFracOf(i) * within;
  const instant = immediate || journey.get().reducedMotion;
  if (lenis) lenis.scrollTo(top, { immediate: instant, duration: instant ? 0 : 1.5 });
  else window.scrollTo({ top, behavior: instant ? "auto" : "smooth" });
}

export function pauseScroll(paused: boolean) {
  if (paused) lenis?.stop();
  else lenis?.start();
}
