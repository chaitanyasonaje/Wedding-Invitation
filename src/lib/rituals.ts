"use client";

import { createStore } from "./store";

/** Interactive state shared by the 3D scenes and the HTML overlays. */
export const rituals = createStore({
  kolamTrace: 0,
  bellImpulse: 0,
  scrollUnroll: [0, 0] as [number, number],
  storyIndex: 0,
  galleryIndex: -1,
  litWicks: [false, false, false, false, false] as boolean[],
  courtyardTint: null as string | null,
  venueAngle: 0,
  served: 0,
  blessingCount: 0,
  blessingLamps: [] as { id: string; text: string }[],
  showerTick: 0,
  waveStart: -1,
  waveDone: false,
});

export function lightWick(i: number) {
  const { litWicks } = rituals.get();
  if (litWicks[i]) return false;
  const next = [...litWicks];
  next[i] = true;
  rituals.set({ litWicks: next });
  return true;
}

export function lightNextWick() {
  const idx = rituals.get().litWicks.findIndex((w) => !w);
  if (idx >= 0) lightWick(idx);
}

export const litCount = (w: boolean[]) => w.reduce((n, x) => n + (x ? 1 : 0), 0);

let pendingShowers = 0;
/** One shower gesture: counts locally now, posts to the server in batches. */
export function shower() {
  rituals.set((s) => ({ blessingCount: s.blessingCount + 1 }));
  pendingShowers++;
}
export function takePendingShowers() {
  const n = pendingShowers;
  pendingShowers = 0;
  return n;
}
