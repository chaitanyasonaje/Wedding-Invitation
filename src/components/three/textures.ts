"use client";

import * as THREE from "three";
import { CANVAS_FONTS } from "@/app/fonts";

/* Procedural canvas textures. Each generator is cached by key so remounting a
   chapter reuses the GPU texture instead of redrawing it. */

const cache = new Map<string, THREE.Texture>();

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void;

export function canvasTexture(
  key: string,
  w: number,
  h: number,
  draw: Draw,
  opts: { repeat?: [number, number]; srgb?: boolean; mips?: boolean } = {},
) {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  if (opts.srgb !== false) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (opts.repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(opts.repeat[0], opts.repeat[1]);
  }
  if (opts.mips === false) {
    t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter;
  }
  cache.set(key, t);
  return t;
}

/** Invalidate text textures once web fonts arrive so canvases redraw with them. */
export function clearTextTextures() {
  for (const [k, t] of cache) {
    if (k.startsWith("txt:")) {
      t.dispose();
      cache.delete(k);
    }
  }
}

// Deterministic PRNG so textures look the same on every load.
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function parseHex(hex: string): [number, number, number] {
  const h = hex.startsWith("#") ? hex.slice(1) : hex;
  if (h.length === 3) {
    return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
  }
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function speckle(ctx: CanvasRenderingContext2D, w: number, h: number, n: number, seed: number, palette: string[], size = [0.5, 2.2], alpha = 0.35) {
  const r = rng(seed);
  const img = ctx.getImageData(0, 0, w, h);
  const data = img.data;
  const cols = palette.map(parseHex);
  for (let i = 0; i < n; i++) {
    const a = alpha * (0.3 + r() * 0.7);
    const col = cols[Math.floor(r() * cols.length)];
    const s = Math.max(1, Math.round(size[0] + r() * (size[1] - size[0])));
    const x0 = Math.floor(r() * w);
    const y0 = Math.floor(r() * h);
    const inv = 1 - a;
    for (let dy = 0; dy < s; dy++) {
      const y = y0 + dy;
      if (y >= h) break;
      const row = y * w;
      for (let dx = 0; dx < s; dx++) {
        const x = x0 + dx;
        if (x >= w) break;
        const idx = (row + x) * 4;
        data[idx] = data[idx] * inv + col[0] * a;
        data[idx + 1] = data[idx + 1] * inv + col[1] * a;
        data[idx + 2] = data[idx + 2] * inv + col[2] * a;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}

function blotches(ctx: CanvasRenderingContext2D, w: number, h: number, n: number, seed: number, color: string, rad: [number, number], alpha: number) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = r() * w;
    const y = r() * h;
    const rr = rad[0] + r() * (rad[1] - rad[0]);
    const g = ctx.createRadialGradient(x, y, 0, x, y, rr);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = alpha * (0.4 + r() * 0.6);
    ctx.fillStyle = g;
    ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  ctx.globalAlpha = 1;
}

/** Square stone floor tiles with crisp warm grout. */
export function tileTexture(tone: "warm" | "grey" | "dark" = "warm", repeat: [number, number] = [8, 8]) {
  return canvasTexture(`tile:${tone}:${repeat}`, 512, 512, (ctx, w, h) => {
    const base = { warm: "#dcc3a2", grey: "#d6cec2", dark: "#cbb292" }[tone];
    const grout = { warm: "#9e805f", grey: "#988f84", dark: "#8e7154" }[tone];
    ctx.fillStyle = grout;
    ctx.fillRect(0, 0, w, h);
    const r = rng(tone.length * 97);
    const n = 4;
    const s = w / n;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const v = 0.86 + r() * 0.22;
        ctx.fillStyle = shade(base, v);
        ctx.fillRect(x * s + 3, y * s + 3, s - 6, s - 6);
      }
    blotches(ctx, w, h, 40, 11, "rgba(0,0,0,0.5)", [20, 70], 0.18);
    blotches(ctx, w, h, 30, 12, "rgba(255,240,220,0.5)", [20, 60], 0.1);
    speckle(ctx, w, h, 9000, 7, ["#000", "#fff", "#5b4636"], [0.6, 1.8], 0.22);
  }, { repeat });
}

/** Sunlit sandstone courtyard ground around the wada. */
export function earthTexture() {
  return canvasTexture("earth", 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#d4b08c";
    ctx.fillRect(0, 0, w, h);
    blotches(ctx, w, h, 50, 3, "rgba(155,112,76,0.45)", [20, 80], 0.18);
    blotches(ctx, w, h, 40, 4, "rgba(245,222,192,0.65)", [20, 70], 0.18);
    speckle(ctx, w, h, 18000, 5, ["#9e7652", "#e8ceb0", "#7c583c", "#f4dfc6"], [0.8, 2.2], 0.24);
  }, { repeat: [40, 40] });
}

/** Light limestone / sandstone block surface for walls and pillars. */
export function stoneTexture(tone: "granite" | "sand" | "dark" = "granite") {
  return canvasTexture(`stone:${tone}`, 512, 512, (ctx, w, h) => {
    const base = { granite: "#d4c3b0", sand: "#e8d4b6", dark: "#c6ae92" }[tone];
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    blotches(ctx, w, h, 50, 21, "rgba(40,25,15,0.9)", [15, 60], 0.22);
    blotches(ctx, w, h, 30, 22, "rgba(255,235,210,0.9)", [15, 50], 0.12);
    speckle(ctx, w, h, 26000, 23, ["#2b1d14", "#e8d6c0", "#6a5444", "#1a120c"], [0.6, 2], 0.35);
    // Faint block courses.
    ctx.strokeStyle = "rgba(30,20,12,0.35)";
    ctx.lineWidth = 2;
    for (let y = 0; y <= h; y += h / 4) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }, { repeat: [1, 1] });
}

/** Maharashtrian Wada cream plaster wall with warm sandstone bands. */
export function stripeTexture() {
  return canvasTexture("stripes", 256, 64, (ctx, w, h) => {
    ctx.fillStyle = "#f7eee0";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#e6cfa8";
    ctx.fillRect(0, 0, w, 10);
    ctx.fillRect(0, h - 10, w, 10);
    ctx.strokeStyle = "rgba(180,145,100,0.22)";
    ctx.lineWidth = 2;
    for (let x = 0; x < w; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 10);
      ctx.lineTo(x, h - 10);
      ctx.stroke();
    }
    speckle(ctx, w, h, 1500, 31, ["#b59a78", "#fff"], [0.6, 1.4], 0.12);
  }, { repeat: [8, 1] });
}

/** Painted mandapam ceiling: pastel saffron and mango-leaf motifs. */
export function ceilingTexture() {
  return canvasTexture("ceiling", 512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#f4e8d2";
    ctx.fillRect(0, 0, w, h);
    const r = rng(41);
    for (let i = 0; i < 70; i++) {
      const x = r() * w;
      const y = r() * h;
      const a = r() * Math.PI * 2;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.fillStyle = ["#de8668", "#8fb36b", "#eab65b", "#c96862"][i % 4];
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = "#c96e52";
    ctx.fillRect(w / 2 - 10, 0, 20, h);
    ctx.fillRect(0, h / 2 - 10, w, 20);
    ctx.fillStyle = "#7ba668";
    ctx.fillRect(w / 2 - 22, 0, 6, h);
    ctx.fillRect(w / 2 + 16, 0, 6, h);
    ctx.fillRect(0, h / 2 - 22, w, 6);
    ctx.fillRect(0, h / 2 + 16, w, 6);
    ctx.strokeStyle = "#b0885a";
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    speckle(ctx, w, h, 8000, 43, ["#8c6e4e", "#fff"], [0.6, 1.6], 0.1);
  }, { repeat: [2, 8] });
}

/** Glowing jali window: a grid of light openings. */
export function jaliTexture() {
  return canvasTexture("jali", 128, 256, (ctx, w, h) => {
    ctx.fillStyle = "#1a120c";
    ctx.fillRect(0, 0, w, h);
    for (let y = 12; y < h - 6; y += 16)
      for (let x = 14; x < w - 6; x += 20) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, 8);
        g.addColorStop(0, "#fff8e0");
        g.addColorStop(0.6, "#ffe3a0");
        g.addColorStop(1, "rgba(255,200,120,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - 8, y - 8, 16, 16);
      }
  });
}

/** Warm cream sandstone floral & lotus frieze panel. */
export function reliefTexture() {
  return canvasTexture("relief", 512, 384, (ctx, w, h) => {
    ctx.fillStyle = "#e2cfb4";
    ctx.fillRect(0, 0, w, h);
    const r = rng(51);
    for (let i = 0; i < 20; i++) {
      const x = (i % 5) * (w / 5) + w / 10;
      const y = Math.floor(i / 5) * (h / 4) + h / 8;
      // Scalloped arch medallion
      ctx.strokeStyle = "rgba(155,112,68,0.45)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, y, 28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,248,234,0.55)";
      for (let p = 0; p < 8; p++) {
        const a = (p / 8) * Math.PI * 2 + r() * 0.05;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(a) * 14, y + Math.sin(a) * 14, 10, 5, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(218,158,72,0.55)";
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
    }
    blotches(ctx, w, h, 40, 52, "rgba(160,120,80,0.35)", [10, 50], 0.18);
    speckle(ctx, w, h, 16000, 53, ["#a88966", "#fff8ee"], [0.6, 2], 0.22);
  });
}

/** Warm polished teak timber. */
export function woodTexture(tone: "red" | "dark" = "red") {
  return canvasTexture(`wood:${tone}`, 512, 512, (ctx, w, h) => {
    ctx.fillStyle = tone === "red" ? "#9e6242" : "#875c42";
    ctx.fillRect(0, 0, w, h);
    const r = rng(61);
    for (let i = 0; i < 160; i++) {
      const y = r() * h;
      ctx.strokeStyle = tone === "red" ? `rgba(${185 + r() * 45},${115 + r() * 35},${75},${0.16 + r() * 0.2})` : `rgba(155,110,75,${0.16 + r() * 0.2})`;
      ctx.lineWidth = 1 + r() * 3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= w; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.01 + i) * 6 + (r() - 0.5) * 3);
      ctx.stroke();
    }
    blotches(ctx, w, h, 20, 62, "rgba(110,65,35,0.45)", [30, 90], 0.15);
  });
}

/** Banana leaf with a pale midrib and parallel veins. */
export function bananaLeafTexture() {
  return canvasTexture("banana", 1024, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#3f8f2f");
    g.addColorStop(0.5, "#5aa83c");
    g.addColorStop(1, "#3c8a2c");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const r = rng(71);
    for (let x = -h; x < w + h; x += 5) {
      ctx.strokeStyle = `rgba(${r() > 0.5 ? "30,80,20" : "150,210,110"},${0.18 + r() * 0.2})`;
      ctx.lineWidth = 1 + r() * 1.5;
      ctx.beginPath();
      ctx.moveTo(x, h * 0.52);
      ctx.lineTo(x - h * 0.35, 0);
      ctx.moveTo(x, h * 0.52);
      ctx.lineTo(x - h * 0.35, h);
      ctx.stroke();
    }
    ctx.fillStyle = "#b7d88c";
    ctx.fillRect(0, h * 0.5 - 6, w, 12);
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(0, h * 0.5 - 2, w, 3);
  });
}

/** Palm frond with transparent gaps between the leaflets. */
export function frondTexture() {
  return canvasTexture("frond", 256, 1024, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "#6c7f3a";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w / 2, h);
    ctx.lineTo(w / 2, 0);
    ctx.stroke();
    const r = rng(81);
    for (let y = h - 20; y > 10; y -= 14) {
      const t = 1 - y / h;
      const len = (w / 2 - 6) * Math.sin(Math.min(1, t * 1.15) * Math.PI) ** 0.6;
      for (const side of [-1, 1]) {
        ctx.strokeStyle = r() > 0.5 ? "#5f8c3e" : "#79a04b";
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(w / 2, y);
        ctx.quadraticCurveTo(w / 2 + side * len * 0.6, y - 18, w / 2 + side * len, y - 40 + r() * 8);
        ctx.stroke();
      }
    }
  }, { mips: true });
}

/** Fresh spring mango-leaf foliage texture for courtyard trees and shrubs. */
export function foliageTexture(flowers = false) {
  return canvasTexture(`foliage:${flowers}`, 256, 256, (ctx, w, h) => {
    ctx.fillStyle = "#488f34";
    ctx.fillRect(0, 0, w, h);
    const r = rng(flowers ? 93 : 91);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = ["#3b7a2a", "#5aa642", "#6ebe52", "#316822"][Math.floor(r() * 4)];
      ctx.beginPath();
      ctx.ellipse(r() * w, r() * h, 4 + r() * 6, 2 + r() * 3, r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    if (flowers)
      for (let i = 0; i < 110; i++) {
        ctx.fillStyle = ["#f25c84", "#fff4e0", "#ff9e22"][i % 3];
        ctx.beginPath();
        ctx.arc(r() * w, r() * h, 3 + r() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
  });
}

/** Soft cloud puff. */
export function cloudTexture() {
  return canvasTexture("cloud", 256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const r = rng(101);
    for (let i = 0; i < 26; i++) {
      const x = w * (0.2 + r() * 0.6);
      const y = h * (0.35 + r() * 0.35) - (Math.abs(x - w / 2) / w) * 40;
      const rr = 30 + r() * 50;
      const g = ctx.createRadialGradient(x, y - rr * 0.2, rr * 0.1, x, y, rr);
      g.addColorStop(0, "rgba(255,255,255,0.95)");
      g.addColorStop(0.6, "rgba(245,248,255,0.55)");
      g.addColorStop(1, "rgba(220,228,245,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
    }
    // Shade the underside.
    ctx.globalCompositeOperation = "source-atop";
    const s = ctx.createLinearGradient(0, h * 0.35, 0, h * 0.85);
    s.addColorStop(0, "rgba(0,0,0,0)");
    s.addColorStop(1, "rgba(120,140,180,0.45)");
    ctx.fillStyle = s;
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
  });
}

/** Radial glow for additive sprites. */
export function glowTexture() {
  return canvasTexture("glow", 128, 128, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.18, "rgba(255,230,180,0.75)");
    g.addColorStop(0.45, "rgba(255,170,80,0.22)");
    g.addColorStop(1, "rgba(255,140,40,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
}

/** Paper of an Akash Kandil: pastel saffron-peach lattice with glowing core. */
export function lanternTexture() {
  return canvasTexture("lantern", 64, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#fff5db");
    g.addColorStop(0.45, "#ffd08a");
    g.addColorStop(0.85, "#f5a56c");
    g.addColorStop(1, "#fff2d2");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(190,105,40,0.35)";
    ctx.lineWidth = 2;
    for (let x = 0; x < w; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 32; y < h; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  });
}

const FIGURE_COLORS = ["#f4d29a", "#f2b8a8", "#fbe7b5", "#c8e0d8", "#f6d8c6", "#e6d8ec"];

/** Subtle pastel Maratha-Nagara Shikhara Urushringa & Bhumi stone pattern. */
export function gopuramTierTexture(seed: number) {
  return canvasTexture(`tier:${seed}`, 512, 256, (ctx, w, h) => {
    const r = rng(seed * 13 + 5);
    ctx.fillStyle = "#f7ecda";
    ctx.fillRect(0, 0, w, h);
    // Horizontal Bhumi cornice bands
    for (let y = 0; y < h; y += 64) {
      ctx.fillStyle = FIGURE_COLORS[(Math.floor(y / 64) + seed) % FIGURE_COLORS.length];
      ctx.fillRect(0, y, w, 14);
      ctx.fillStyle = "rgba(180,140,85,0.28)";
      ctx.fillRect(0, y + 14, w, 4);
    }
    // Vertical Rekha ribs and miniature Gavaksha arches
    const cols = 12;
    const cw = w / cols;
    for (let i = 0; i < cols; i++) {
      const x0 = i * cw;
      ctx.fillStyle = "rgba(255,250,242,0.55)";
      ctx.fillRect(x0 + 2, 0, 5, h);
      for (let y = 24; y < h - 20; y += 64) {
        ctx.fillStyle = r() > 0.5 ? "rgba(218,164,104,0.35)" : "rgba(214,132,110,0.3)";
        ctx.beginPath();
        ctx.arc(x0 + cw / 2, y + 14, cw * 0.26, Math.PI, 0);
        ctx.lineTo(x0 + cw * 0.76, y + 36);
        ctx.lineTo(x0 + cw * 0.24, y + 36);
        ctx.closePath();
        ctx.fill();
      }
    }
    speckle(ctx, w, h, 4000, seed, ["#b89f80", "#fff"], [0.6, 1.5], 0.14);
  });
}

/** Mahadwar base: warm limestone with clear pilasters and carved niches. */
export function gopuramBaseTexture() {
  return canvasTexture("gbase", 1024, 512, (ctx, w, h) => {
    ctx.fillStyle = "#e6d5bd";
    ctx.fillRect(0, 0, w, h);
    blotches(ctx, w, h, 50, 111, "rgba(155,128,96,0.45)", [15, 70], 0.18);
    for (let i = 0; i < 12; i++) {
      const x = i * (w / 12);
      ctx.fillStyle = "rgba(145,115,82,0.5)";
      ctx.fillRect(x + 8, 40, 10, h - 80);
      ctx.fillStyle = "rgba(255,248,236,0.6)";
      ctx.fillRect(x + 18, 40, 4, h - 80);
      ctx.fillStyle = "rgba(150,120,88,0.45)";
      ctx.fillRect(x + 34, 120, 40, 150);
      ctx.beginPath();
      ctx.arc(x + 54, 120, 20, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = "rgba(252,242,226,0.65)";
      ctx.beginPath();
      ctx.ellipse(x + 54, 170, 9, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(x + 46, 182, 16, 60);
    }
    for (const y of [36, 300, h - 40]) {
      ctx.fillStyle = "rgba(140,112,80,0.5)";
      ctx.fillRect(0, y, w, 8);
      ctx.fillStyle = "rgba(255,248,236,0.6)";
      ctx.fillRect(0, y + 8, w, 3);
    }
    speckle(ctx, w, h, 24000, 112, ["#9e8568", "#fff8ec"], [0.6, 1.8], 0.22);
  });
}

/** Carved sandstone pillar shaft. */
export function pillarTexture() {
  return canvasTexture("pillar", 256, 1024, (ctx, w, h) => {
    ctx.fillStyle = "#dfd0b8";
    ctx.fillRect(0, 0, w, h);
    blotches(ctx, w, h, 35, 121, "rgba(150,120,88,0.4)", [10, 50], 0.18);
    for (let y = 60; y < h; y += 220) {
      ctx.fillStyle = "rgba(135,102,68,0.48)";
      ctx.fillRect(0, y, w, 10);
      ctx.fillStyle = "rgba(255,248,236,0.55)";
      ctx.fillRect(0, y + 10, w, 4);
      ctx.fillStyle = "rgba(148,116,82,0.38)";
      ctx.beginPath();
      ctx.ellipse(w / 2, y + 100, 34, 60, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,246,232,0.45)";
      ctx.beginPath();
      ctx.ellipse(w / 2 - 6, y + 90, 16, 34, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    speckle(ctx, w, h, 16000, 122, ["#9e8468", "#fff8ec"], [0.6, 1.8], 0.2);
  });
}

/** Vibrant Maharashtrian Sanskar Bharti Rangoli floor mandala on contrasting warm basalt slab. */
export function rangoliTexture() {
  return canvasTexture("rangoli:mandala", 1024, 1024, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    ctx.clearRect(0, 0, w, h);

    // Warm dressed Deccan basalt circular base so vibrant rangoli powders pop!
    const bg = ctx.createRadialGradient(cx, cy, 40, cx, cy, w * 0.48);
    bg.addColorStop(0, "rgba(118,104,92,0.96)");
    bg.addColorStop(0.84, "rgba(130,116,102,0.92)");
    bg.addColorStop(0.95, "rgba(145,130,115,0.4)");
    bg.addColorStop(1, "rgba(145,130,115,0)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(cx, cy, w * 0.48, 0, Math.PI * 2);
    ctx.fill();

    // Outer 16-petal marigold & gulal scalloped ring
    const petals16 = 16;
    for (let i = 0; i < petals16; i++) {
      const a = (i / petals16) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, -320);
      ctx.quadraticCurveTo(54, -425, 0, -455);
      ctx.quadraticCurveTo(-54, -425, 0, -320);
      ctx.fillStyle = i % 2 === 0 ? "#e84a70" : "#f58f22";
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();

      // Tipkyanchi 3-dot flourish at petal tip
      for (const [dx, dy, r] of [[0, -472, 7.5], [-15, -464, 5], [15, -464, 5]]) {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(dx, dy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Concentric peacock-emerald & marigold Sanskar Bharti rings
    for (const [rad, lw, col] of [
      [338, 18, "#2ea06e"],
      [320, 8, "#ffffff"],
      [296, 14, "#f26b1d"],
      [278, 7, "#ffffff"],
    ] as const) {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.lineWidth = lw;
      ctx.strokeStyle = col;
      ctx.stroke();
    }

    // Main 8-petal Sanskar Bharti lotus with Gopadma curves
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, -110);
      ctx.bezierCurveTo(96, -155, 86, -245, 0, -274);
      ctx.bezierCurveTo(-86, -245, -96, -155, 0, -110);
      ctx.fillStyle = i % 2 === 0 ? "#f7b824" : "#f26b8c";
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();

      // Inner peacock-drop motif inside each lotus petal
      ctx.beginPath();
      ctx.ellipse(0, -196, 22, 42, 0, 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? "#d6304c" : "#259164";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();

      // White spiral flourish dots between petals
      ctx.rotate(Math.PI / 8);
      for (const [dy, rad, c] of [
        [-248, 9, "#ffffff"],
        [-226, 6.5, "#ffae24"],
        [-206, 5, "#ffffff"],
      ] as const) {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(0, dy, rad, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Inner haldi-kumkum medallion core
    for (const [rad, col] of [
      [126, "#ffffff"],
      [112, "#d82b44"],
      [88, "#f7b824"],
      [64, "#ffffff"],
      [48, "#ef6f18"],
    ] as const) {
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fillStyle = col;
      ctx.fill();
    }

    // 8 inner white star petals around center diya
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.quadraticCurveTo(18, -56, 0, -84);
      ctx.quadraticCurveTo(-18, -56, 0, -24);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.restore();
    }
  });
}

/* ---------- Text textures (redrawn after fonts load) ---------- */

function setFont(ctx: CanvasRenderingContext2D, style: string, size: number, family: "display" | "caps") {
  ctx.font = `${style} ${size}px ${CANVAS_FONTS[family]}`;
}

/** One haldi-saffron leaf of the Lagna Patrika invitation. */
export function olaiLeafTexture(index: number, lines: string[]) {
  return canvasTexture(`txt:olai:${index}`, 1024, 160, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#f2dfb5");
    g.addColorStop(0.5, "#f7ead0");
    g.addColorStop(1, "#e8cf9b");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(204,132,46,0.45)";
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 10, w - 28, h - 20);
    // Haldi-kumkum auspicious corners.
    for (const x of [72, w - 72]) {
      ctx.fillStyle = "#d97724";
      ctx.beginPath();
      ctx.arc(x, h / 2, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#b83227";
      ctx.beginPath();
      ctx.arc(x, h / 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#5c2418";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    setFont(ctx, "italic 500", 42, "display");
    lines.forEach((l, i) => ctx.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * 48));
    ctx.globalCompositeOperation = "source-atop";
    blotches(ctx, w, h, 10, 140 + index, "rgba(220,170,90,0.35)", [30, 90], 0.12);
    ctx.globalCompositeOperation = "source-over";
  });
}

export interface ScrollText {
  side: string;
  name: string;
  surname: string;
  relation: string;
  parents: readonly string[];
  grandRelation: string;
  grandparents: readonly string[];
}

function lotus(ctx: CanvasRenderingContext2D, x: number, y: number, s: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#e9c47c";
  for (const [a, len] of [[0, 1], [-0.55, 0.8], [0.55, 0.8], [-1.05, 0.55], [1.05, 0.55]] as const) {
    ctx.save();
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, -s * len * 0.6, s * 0.22, s * len * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  ctx.strokeStyle = "#e9c47c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - s * 2.4, y + s * 0.35);
  ctx.quadraticCurveTo(x, y + s * 0.6, x + s * 2.4, y + s * 0.35);
  ctx.stroke();
  for (const dx of [-s * 2.6, s * 2.6]) {
    ctx.beginPath();
    ctx.arc(x + dx, y + s * 0.3, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Cream-saffron Paithani silk family scroll. */
export function familyScrollTexture(key: string, f: ScrollText) {
  return canvasTexture(`txt:scroll:${key}`, 768, 1024, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#f5e8cc");
    g.addColorStop(0.5, "#eedbb6");
    g.addColorStop(1, "#e4c995");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Subtle silk sheen.
    const s = ctx.createLinearGradient(0, 0, w, 0);
    s.addColorStop(0, "rgba(255,255,255,0)");
    s.addColorStop(0.35, "rgba(255,250,240,0.14)");
    s.addColorStop(0.5, "rgba(255,255,255,0)");
    ctx.fillStyle = s;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#cf953a";
    ctx.lineWidth = 6;
    ctx.strokeRect(30, 30, w - 60, h - 60);
    ctx.strokeStyle = "#c95848";
    ctx.lineWidth = 2;
    ctx.strokeRect(46, 46, w - 92, h - 92);
    lotus(ctx, w / 2, 130, 26);
    ctx.save();
    ctx.translate(w / 2, h - 140);
    lotus(ctx, 0, 0, 22);
    ctx.restore();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#9e5a16";
    setFont(ctx, "500", 26, "caps");
    ctx.fillText(f.side.toUpperCase(), w / 2, 230);
    ctx.fillStyle = "#7a231c";
    setFont(ctx, "600", 80, "display");
    ctx.fillText(f.name, w / 2, 318);
    setFont(ctx, "italic 500", 44, "display");
    ctx.fillText(f.surname, w / 2, 384);
    ctx.fillStyle = "#cf953a";
    ctx.fillRect(w / 2 - 70, 428, 140, 3);
    ctx.fillStyle = "#9e5a16";
    setFont(ctx, "500", 24, "caps");
    ctx.fillText(f.relation.toUpperCase(), w / 2, 486);
    ctx.fillStyle = "#3e2017";
    setFont(ctx, "500", 38, "display");
    f.parents.forEach((l, i) => ctx.fillText(l, w / 2, 546 + i * 50));
    ctx.fillStyle = "#9e5a16";
    setFont(ctx, "500", 24, "caps");
    ctx.fillText(f.grandRelation.toUpperCase(), w / 2, 680);
    ctx.fillStyle = "#5c3022";
    setFont(ctx, "italic 500", 34, "display");
    f.grandparents.forEach((l, i) => ctx.fillText(l, w / 2, 738 + i * 48));
  });
}

/** Arched cream-ivory and saffron-gold date medallion. */
export function medallionTexture(i: number, m: { label: string; value: string; sub: string }) {
  return canvasTexture(`txt:medal:${i}`, 512, 640, (ctx, w, h) => {
    const arch = (inset: number) => {
      ctx.beginPath();
      ctx.moveTo(inset, h - inset);
      ctx.lineTo(inset, 230 + inset * 0.4);
      ctx.bezierCurveTo(inset, 110, w / 2 - 60, 70 + inset, w / 2, inset + 10);
      ctx.bezierCurveTo(w / 2 + 60, 70 + inset, w - inset, 110, w - inset, 230 + inset * 0.4);
      ctx.lineTo(w - inset, h - inset);
      ctx.closePath();
    };
    ctx.clearRect(0, 0, w, h);
    arch(6);
    const gold = ctx.createLinearGradient(0, 0, w, h);
    gold.addColorStop(0, "#fae2a8");
    gold.addColorStop(0.5, "#dfa84e");
    gold.addColorStop(1, "#f7dc98");
    ctx.fillStyle = gold;
    ctx.fill();
    arch(26);
    const cream = ctx.createRadialGradient(w / 2, h * 0.45, 20, w / 2, h * 0.5, w * 0.8);
    cream.addColorStop(0, "#f8ebd2");
    cream.addColorStop(1, "#ebd4aa");
    ctx.fillStyle = cream;
    ctx.fill();
    ctx.strokeStyle = "#cf953a";
    ctx.lineWidth = 3;
    arch(40);
    ctx.stroke();
    lotus(ctx, w / 2, 150, 22);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#9e5a16";
    setFont(ctx, "600", 26, "caps");
    ctx.fillText(m.label.toUpperCase(), w / 2, 222);
    ctx.fillStyle = "#8a2920";
    setFont(ctx, "600", m.value.length > 3 ? 110 : 130, "display");
    ctx.fillText(m.label === "Date" ? "XXI" : m.value, w / 2, 340);
    ctx.fillStyle = "#5c281c";
    setFont(ctx, "italic 600", 38, "display");
    ctx.fillText(m.label === "Date" ? "Twenty-First" : m.sub, w / 2, 440);
    ctx.fillStyle = "#cf953a";
    ctx.fillRect(w / 2 - 40, 490, 80, 3);
  });
}

function shade(hex: string, f: number) {
  const c = new THREE.Color(hex).multiplyScalar(f);
  return `#${c.getHexString()}`;
}
