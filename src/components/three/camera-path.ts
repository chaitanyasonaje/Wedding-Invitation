import * as THREE from "three";
import { CHAPTERS } from "@/lib/chapters";

export type V3 = [number, number, number];
export interface Pose {
  p: V3;
  l: V3;
}

export interface Env {
  skyTop: string;
  skyHorizon: string;
  skyBottom: string;
  fog: string;
  fogDensity: number;
  sun: string;
  sunIntensity: number;
  sunDir: V3;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  envIntensity: number;
  stars: number;
  clouds: number;
  exposure: number;
}

const ENV: Record<string, Env> = {
  sky: {
    skyTop: "#2278d8", skyHorizon: "#6ebbf8", skyBottom: "#bce0ff", fog: "#a8d5fc", fogDensity: 0.0014,
    sun: "#fff6e5", sunIntensity: 1.75, sunDir: [0.35, 0.75, 0.5], hemiSky: "#b8deff", hemiGround: "#b89c7c",
    hemiIntensity: 0.65, envIntensity: 0.6, stars: 0, clouds: 1, exposure: 1.0,
  },
  day: {
    skyTop: "#1f74d4", skyHorizon: "#72bff8", skyBottom: "#c4e4ff", fog: "#b2dafc", fogDensity: 0.0016,
    sun: "#fff6e5", sunIntensity: 2.0, sunDir: [0.45, 0.85, 0.55], hemiSky: "#c4e4ff", hemiGround: "#b59674",
    hemiIntensity: 0.62, envIntensity: 0.65, stars: 0, clouds: 1, exposure: 1.0,
  },
  threshold: {
    skyTop: "#247ad8", skyHorizon: "#78c3fa", skyBottom: "#c8e6ff", fog: "#b8ddfc", fogDensity: 0.0018,
    sun: "#fff4df", sunIntensity: 1.85, sunDir: [0.35, 0.88, 0.42], hemiSky: "#c8e6ff", hemiGround: "#b09070",
    hemiIntensity: 0.62, envIntensity: 0.62, stars: 0, clouds: 1, exposure: 1.0,
  },
  hall: {
    skyTop: "#4ea0ee", skyHorizon: "#a8d6fb", skyBottom: "#e2eef8", fog: "#dccbb2", fogDensity: 0.0042,
    sun: "#ffe6c4", sunIntensity: 0.85, sunDir: [0.6, 0.7, 0.25], hemiSky: "#f4e4cc", hemiGround: "#9e7f5e",
    hemiIntensity: 0.54, envIntensity: 0.45, stars: 0, clouds: 0, exposure: 1.0,
  },
  shrine: {
    skyTop: "#4ea0ee", skyHorizon: "#a8d6fb", skyBottom: "#e4eff8", fog: "#decbb0", fogDensity: 0.0038,
    sun: "#ffe2b8", sunIntensity: 0.8, sunDir: [0.6, 0.7, 0.25], hemiSky: "#f5e2c4", hemiGround: "#9c7c5c",
    hemiIntensity: 0.56, envIntensity: 0.45, stars: 0, clouds: 0, exposure: 1.0,
  },
  story: {
    skyTop: "#2076d6", skyHorizon: "#74c0f8", skyBottom: "#c6e5ff", fog: "#b4dbfc", fogDensity: 0.0015,
    sun: "#fff6e5", sunIntensity: 1.95, sunDir: [-0.5, 0.75, 0.45], hemiSky: "#c6e5ff", hemiGround: "#b89a78",
    hemiIntensity: 0.62, envIntensity: 0.65, stars: 0, clouds: 1, exposure: 1.0,
  },
  dusk: {
    skyTop: "#287ed8", skyHorizon: "#7dc4fa", skyBottom: "#cce8ff", fog: "#badffc", fogDensity: 0.0018,
    sun: "#ffebd0", sunIntensity: 1.6, sunDir: [0.25, 0.55, -0.8], hemiSky: "#c8e6ff", hemiGround: "#b09272",
    hemiIntensity: 0.6, envIntensity: 0.6, stars: 0, clouds: 0.85, exposure: 1.0,
  },
  night: {
    skyTop: "#267ad6", skyHorizon: "#7ac2f8", skyBottom: "#cbe7ff", fog: "#b8ddfc", fogDensity: 0.002,
    sun: "#fff1dc", sunIntensity: 1.45, sunDir: [-0.4, 0.8, 0.25], hemiSky: "#c6e4ff", hemiGround: "#ae9070",
    hemiIntensity: 0.6, envIntensity: 0.58, stars: 0, clouds: 0.75, exposure: 1.0,
  },
  finale: {
    skyTop: "#2272ce", skyHorizon: "#72baf4", skyBottom: "#c4e2fc", fog: "#b2d8fa", fogDensity: 0.002,
    sun: "#ffedd6", sunIntensity: 1.25, sunDir: [-0.4, 0.8, 0.25], hemiSky: "#bedfff", hemiGround: "#a88a6a",
    hemiIntensity: 0.56, envIntensity: 0.55, stars: 0, clouds: 0.65, exposure: 1.0,
  },
};

interface Station {
  poses: Pose[];
  /** Portrait framing; defaults to the landscape poses pulled back from the look target. */
  portrait?: Pose[];
  env: keyof typeof ENV;
  /** Hand-off to the next chapter happens behind a brief light veil instead of a flight. */
  cut?: boolean;
}

// The world runs along −Z: plaza and gopuram (z≈−40), threshold (−55), pillar
// hall (−65…−110), then the open courtyard (−114…−275) and the temple tank.
const STATIONS: Record<string, Station> = {
  opening: {
    poses: [
      { p: [0, 84, 34], l: [0, 87, 0] },
      { p: [0, 78, 32], l: [0, 78, -4] },
    ],
    env: "sky",
  },
  gopuram: {
    poses: [
      { p: [0, 6.5, 18], l: [0, 14.5, -40] },
      { p: [0, 5.2, 9], l: [0, 15, -40] },
    ],
    portrait: [
      { p: [0, 7, 30], l: [0, 15.5, -40] },
      { p: [0, 6, 22], l: [0, 16, -40] },
    ],
    env: "day",
  },
  ascent: {
    poses: [
      { p: [0, 10, -4], l: [0, 20, -40] },
      { p: [0, 22, -15], l: [0, 27, -40] },
      { p: [0, 33, -17], l: [0, 31, -40] },
      { p: [0, 4.2, -27], l: [0, 3.4, -40] },
    ],
    env: "day",
  },
  threshold: {
    poses: [
      { p: [0, 7.6, -47.8], l: [0, 0, -55.2] },
      { p: [0, 7.4, -48.6], l: [0, 0, -55.6] },
    ],
    portrait: [
      { p: [0, 10.5, -46.2], l: [0, 0, -55.6] },
      { p: [0, 9.8, -46.8], l: [0, 0, -55.8] },
    ],
    env: "threshold",
  },
  hall: {
    poses: [
      { p: [0, 3.0, -66.5], l: [0, 2.9, -95] },
      { p: [0, 3.0, -83], l: [0, 2.7, -110] },
    ],
    env: "hall",
  },
  olai: {
    poses: [
      { p: [0, 3.0, -96.3], l: [0, 1.95, -101.2] },
      { p: [0, 2.75, -97.4], l: [0, 1.9, -101.2] },
    ],
    portrait: [
      { p: [0, 3.4, -94.6], l: [0, 1.95, -101.2] },
      { p: [0, 3.2, -95.4], l: [0, 1.9, -101.2] },
    ],
    env: "shrine",
  },
  families: {
    poses: [
      { p: [0, 3.5, -99.6], l: [0, 3.6, -107.5] },
      { p: [0, 3.4, -100.8], l: [0, 3.5, -107.5] },
    ],
    portrait: [
      { p: [0, 3.5, -96.5], l: [0, 3.5, -107.5] },
      { p: [0, 3.4, -97.5], l: [0, 3.5, -107.5] },
    ],
    env: "shrine",
    cut: true,
  },
  story: {
    poses: [
      { p: [-7.5, 3.3, -123], l: [-6.5, 3.6, -134] },
      { p: [-2.5, 3.3, -123], l: [-2.2, 3.6, -134] },
      { p: [2.5, 3.3, -123], l: [2.2, 3.6, -134] },
      { p: [7.5, 3.3, -123], l: [6.5, 3.6, -134] },
    ],
    portrait: [
      { p: [-7.5, 3.3, -127], l: [-7.5, 3.5, -134] },
      { p: [-2.5, 3.3, -127], l: [-2.5, 3.5, -134] },
      { p: [2.5, 3.3, -127], l: [2.5, 3.5, -134] },
      { p: [7.5, 3.3, -127], l: [7.5, 3.5, -134] },
    ],
    env: "story",
  },
  muhurtham: {
    poses: [
      { p: [0, 2.4, -150], l: [0, 4.1, -162] },
      { p: [0, 2.5, -151.5], l: [0, 4.2, -162] },
    ],
    portrait: [
      { p: [0, 2.8, -146], l: [0, 4.4, -162] },
      { p: [0, 2.8, -147.5], l: [0, 4.4, -162] },
    ],
    env: "dusk",
  },
  celebrations: {
    poses: [
      { p: [0, 2.6, -140], l: [0, 10, -220] },
      { p: [0, 2.6, -143], l: [0, 10.5, -220] },
    ],
    env: "night",
  },
  venue: {
    poses: [
      { p: [0.6, 4.6, -179.4], l: [-1.4, 1.1, -186.2] },
      { p: [0.4, 4.4, -180], l: [-1.5, 1.1, -186.2] },
    ],
    portrait: [
      { p: [-3.6, 5.6, -177.2], l: [-3.6, 1.6, -186] },
      { p: [-3.6, 5.4, -177.8], l: [-3.6, 1.6, -186] },
    ],
    env: "night",
  },
  feast: {
    poses: [
      { p: [0, 4.9, -196.2], l: [0, 0.75, -200.35] },
      { p: [0, 4.6, -196.6], l: [0, 0.75, -200.3] },
    ],
    portrait: [
      { p: [0, 6.4, -197.6], l: [0, 0.8, -200.2] },
      { p: [0, 6.1, -197.8], l: [0, 0.8, -200.2] },
    ],
    env: "night",
  },
  rsvp: {
    poses: [
      { p: [0, 3.4, -206.6], l: [0, 3.15, -216] },
      { p: [0, 3.35, -207.3], l: [0, 3.15, -216] },
    ],
    portrait: [
      { p: [0, 3.4, -201], l: [0, 3.1, -216] },
      { p: [0, 3.35, -201.6], l: [0, 3.1, -216] },
    ],
    env: "night",
    cut: true,
  },
  blessings: {
    poses: [
      { p: [0, 3.1, -233], l: [0, 3.0, -246] },
      { p: [0, 3.0, -234.2], l: [0, 2.95, -246] },
    ],
    portrait: [
      { p: [0, 3.3, -228.5], l: [0, 3.0, -246] },
      { p: [0, 3.2, -229.3], l: [0, 3.0, -246] },
    ],
    env: "night",
    cut: true,
  },
  finale: {
    poses: [
      { p: [0, 6.5, -278], l: [0, 1.2, -240] },
      { p: [0, 13, -280], l: [0, 0, -205] },
    ],
    env: "finale",
  },
};

const ORDER = CHAPTERS.map((c) => STATIONS[c.id]);

const smooth = (t: number) => t * t * (3 - 2 * t);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function samplePoses(poses: Pose[], t: number, out: { p: THREE.Vector3; l: THREE.Vector3 }) {
  if (poses.length === 1) {
    out.p.set(...poses[0].p);
    out.l.set(...poses[0].l);
    return;
  }
  const f = t * (poses.length - 1);
  const i = Math.min(poses.length - 2, Math.floor(f));
  const k = smooth(f - i);
  const a = poses[i];
  const b = poses[i + 1];
  out.p.set(a.p[0] + (b.p[0] - a.p[0]) * k, a.p[1] + (b.p[1] - a.p[1]) * k, a.p[2] + (b.p[2] - a.p[2]) * k);
  out.l.set(a.l[0] + (b.l[0] - a.l[0]) * k, a.l[1] + (b.l[1] - a.l[1]) * k, a.l[2] + (b.l[2] - a.l[2]) * k);
}

const posesFor = (s: Station, portrait: boolean) => (portrait && s.portrait ? s.portrait : s.poses);

export interface Sample {
  p: THREE.Vector3;
  l: THREE.Vector3;
  envA: Env;
  envB: Env;
  envMix: number;
  veil: number;
}

const A = { p: new THREE.Vector3(), l: new THREE.Vector3() };
const B = { p: new THREE.Vector3(), l: new THREE.Vector3() };

/**
 * Pose for rail position u. During a chapter's pinned span the camera moves
 * through that chapter's poses; during the hand-off it flies (or cuts) to the
 * first pose of the next chapter.
 */
export function sampleJourney(u: number, stickyFrac: (i: number) => number, portrait: boolean, out: Sample) {
  const n = ORDER.length;
  const i = Math.min(n - 1, Math.max(0, Math.floor(u)));
  const local = Math.min(1, Math.max(0, u - i));
  const sf = stickyFrac(i);
  const cur = ORDER[i];
  const curPoses = posesFor(cur, portrait);
  out.veil = 0;
  if (local <= sf || i === n - 1) {
    samplePoses(curPoses, Math.min(1, local / sf), out);
    out.envA = ENV[cur.env];
    out.envB = ENV[cur.env];
    out.envMix = 0;
    return out;
  }
  const next = ORDER[i + 1];
  const e = (local - sf) / (1 - sf);
  samplePoses(curPoses, 1, A);
  samplePoses(posesFor(next, portrait), 0, B);
  out.envA = ENV[cur.env];
  out.envB = ENV[next.env];
  if (cur.cut) {
    const toNext = e >= 0.5;
    out.p.copy(toNext ? B.p : A.p);
    out.l.copy(toNext ? B.l : A.l);
    out.envMix = toNext ? 1 : 0;
    out.veil = Math.max(0, 1 - Math.abs(e - 0.5) / 0.32);
    return out;
  }
  const k = easeInOut(e);
  out.p.lerpVectors(A.p, B.p, k);
  out.l.lerpVectors(A.l, B.l, k);
  out.envMix = smooth(Math.min(1, Math.max(0, (e - 0.15) / 0.7)));
  return out;
}
