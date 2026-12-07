"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  foliageTexture,
  frondTexture,
  glowTexture,
  pillarTexture,
  rng,
  stoneTexture,
} from "./textures";

/* ---------- Lazily-built shared resources ---------- */

export function once<T>(fn: () => T) {
  let v: T | undefined;
  return () => (v ??= fn());
}

export const brassMaterial = once(
  () =>
    new THREE.MeshStandardMaterial({
      color: "#d6a443",
      metalness: 1,
      roughness: 0.36,
      envMapIntensity: 1.0,
    }),
);

export const goldMaterial = once(
  () => new THREE.MeshStandardMaterial({ color: "#f0c45a", metalness: 1, roughness: 0.34, envMapIntensity: 1.05 }),
);

/* ---------- Flames ---------- */

const flameVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const flameFrag = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uOn;
  uniform float uIntensity;
  varying vec2 vUv;
  void main() {
    float y = vUv.y;
    float x = (vUv.x - 0.5) * 2.0;
    float t = uTime * 1.0 + uSeed * 17.0;
    x += (sin(t * 9.0 + y * 4.0) * 0.07 + sin(t * 15.0) * 0.03) * y * 1.6;
    y = y / (0.94 + 0.08 * sin(t * 11.0));
    float cy = 0.26;
    float shape;
    float inner;
    if (y < cy) {
      float dy = (cy - y) / cy;
      float d = length(vec2(abs(x) / 0.46, dy));
      shape = 1.0 - smoothstep(0.55, 1.0, d);
      inner = 1.0 - d;
    } else {
      float dy = (y - cy) / (1.0 - cy);
      float w = 0.46 * pow(max(1.0 - dy, 0.0), 0.85) + 0.001;
      float dx = abs(x) / w;
      shape = (1.0 - smoothstep(0.5, 1.0, dx)) * (1.0 - smoothstep(0.75, 1.0, dy));
      inner = (1.0 - dx) * (1.0 - dy * 0.85);
    }
    vec3 col = mix(vec3(1.0, 0.36, 0.05), vec3(1.0, 0.78, 0.32), smoothstep(0.05, 0.45, inner));
    col = mix(col, vec3(1.0, 0.97, 0.88), smoothstep(0.45, 0.85, inner));
    float a = shape * uOn;
    gl_FragColor = vec4(col * uIntensity * a, a);
  }
`;

export function makeFlameMaterial(seed = Math.random(), intensity = 3.2) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uSeed: { value: seed },
      uOn: { value: 1 },
      uIntensity: { value: intensity },
    },
    vertexShader: flameVert,
    fragmentShader: flameFrag,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
}

const planeGeo = once(() => new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0));

/**
 * A billboarded flame with a soft halo. `on` may be a number (0-1) or a ref
 * read each frame, so lamps can ignite without re-rendering React.
 */
export function Flame({
  position = [0, 0, 0],
  size = 0.12,
  seed,
  on = 1,
  onRef,
  halo = 1,
  intensity = 3.2,
}: {
  position?: [number, number, number];
  size?: number;
  seed?: number;
  on?: number;
  onRef?: React.RefObject<number>;
  halo?: number;
  intensity?: number;
}) {
  const group = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Sprite>(null);
  const mat = useMemo(() => makeFlameMaterial(seed ?? Math.random(), intensity), [seed, intensity]);
  const haloMat = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: glowTexture(),
        color: new THREE.Color(1.0, 0.62, 0.25),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
        toneMapped: false,
      }),
    [],
  );
  useFrame(({ clock, camera }) => {
    const v = onRef ? (onRef.current ?? 0) : on;
    mat.uniforms.uTime.value = clock.elapsedTime;
    mat.uniforms.uOn.value = v;
    if (group.current) {
      // Cylindrical billboard: rotate about Y toward the camera.
      const g = group.current;
      const wp = g.getWorldPosition(_v);
      g.rotation.y = Math.atan2(camera.position.x - wp.x, camera.position.z - wp.z);
      g.visible = v > 0.001;
    }
    if (haloRef.current) {
      haloMat.opacity = v * halo * (0.85 + Math.sin(clock.elapsedTime * 9 + (seed ?? 0) * 10) * 0.08);
    }
  });
  return (
    <group ref={group} position={position}>
      <mesh geometry={planeGeo()} material={mat} scale={[size * 0.7, size * 1.6, 1]} />
      {halo > 0 && <sprite ref={haloRef} material={haloMat} position={[0, size * 0.55, 0]} scale={size * 7} />}
    </group>
  );
}
const _v = new THREE.Vector3();

/* ---------- Maharashtrian Samai (standing brass lamp) ---------- */

const lampGeometry = once(() => {
  // Slender Maharashtrian Samai: stepped bell base, ringed stem, 5-spout bowl, kalash finial.
  const pts = [
    [0.0, 0.0], [0.42, 0.0], [0.44, 0.05], [0.34, 0.14], [0.18, 0.28], [0.1, 0.36],
    [0.14, 0.42], [0.06, 0.48], [0.05, 0.92], [0.1, 0.97], [0.05, 1.02],
    [0.045, 1.38], [0.13, 1.42], [0.045, 1.46], [0.04, 1.76],
    [0.32, 1.84], [0.38, 1.9], [0.34, 1.93], [0.09, 1.9], [0.045, 1.94],
    [0.045, 2.15], [0.1, 2.22], [0.05, 2.3], [0.08, 2.38], [0.0, 2.52],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.LatheGeometry(pts, 36);
  // Five spouts around the oil bowl.
  const spouts: THREE.BufferGeometry[] = [body];
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2 + Math.PI / 2;
    const s = new THREE.ConeGeometry(0.055, 0.18, 10).rotateZ(-Math.PI / 2);
    s.translate(0.39, 1.9, 0).rotateY(ang);
    spouts.push(s);
  }
  return mergeGeometries(spouts.map((g) => g.toNonIndexed()));
});

/** Wick tip positions (lamp-local, before scaling). */
export const WICKS: [number, number, number][] = Array.from({ length: 5 }, (_, i) => {
  const ang = (i / 5) * Math.PI * 2 + Math.PI / 2;
  return [Math.cos(ang) * 0.48, 1.95, -Math.sin(ang) * 0.48];
});

export function Kuthuvilakku({
  position = [0, 0, 0],
  scale = 1,
  lit = [true, true, true, true, true],
  flameSize = 0.13,
  ...rest
}: {
  position?: [number, number, number];
  scale?: number;
  lit?: boolean[];
  flameSize?: number;
} & Omit<React.ComponentProps<"group">, "position" | "scale">) {
  return (
    <group position={position} scale={scale} {...rest}>
      <mesh geometry={lampGeometry()} material={brassMaterial()} castShadow />
      {WICKS.map((w, i) => (
        <Flame key={i} position={w} size={flameSize} seed={i * 0.37 + position[0]} on={lit[i] ? 1 : 0} />
      ))}
    </group>
  );
}

/* ---------- Agal (clay oil lamp) ---------- */

export const agalGeometry = once(() => {
  const pts = [
    [0, 0], [0.05, 0], [0.09, 0.02], [0.12, 0.05], [0.13, 0.07], [0.115, 0.075], [0.09, 0.05], [0.0, 0.045],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pts, 16);
  g.scale(1, 1, 0.82);
  return g;
});

export const clayMaterial = once(
  () => new THREE.MeshStandardMaterial({ color: "#a8482a", roughness: 0.8, metalness: 0 }),
);

/* ---------- Surudar Khamb (Maratha cypress pillar) ---------- */

export const pillarGeometry = once(() => {
  const parts: THREE.BufferGeometry[] = [];
  const box = (w: number, h: number, d: number, y: number) => {
    const g = new THREE.BoxGeometry(w, h, d);
    g.translate(0, y + h / 2, 0);
    parts.push(g.toNonIndexed());
  };
  const cyl = (rt: number, rb: number, h: number, y: number, seg = 12) => {
    const g = new THREE.CylinderGeometry(rt, rb, h, seg);
    g.rotateY(Math.PI / seg);
    g.translate(0, y + h / 2, 0);
    parts.push(g.toNonIndexed());
  };
  // Stepped pedestal & carved kumbha base
  box(1.22, 0.32, 1.22, 0);
  box(1.02, 0.24, 1.02, 0.32);
  cyl(0.46, 0.56, 0.45, 0.56, 8);
  // Tapered cypress-leaf (Surudar) shaft
  cyl(0.32, 0.44, 3.25, 1.01, 12);
  // Lotus-bud capital & cushion abacus
  cyl(0.5, 0.3, 0.35, 4.26, 12);
  box(0.96, 0.22, 0.96, 4.61);
  // Peshwa corbel brackets
  box(1.95, 0.3, 0.56, 4.83);
  box(0.56, 0.3, 1.95, 4.83);
  box(2.25, 0.22, 0.68, 5.13);
  return mergeGeometries(parts);
});
export const PILLAR_HEIGHT = 5.35;

export const pillarMaterial = once(() => {
  const m = new THREE.MeshStandardMaterial({ map: pillarTexture(), roughness: 0.85, color: "#e5d2b8" });
  return m;
});

/** Scalloped Peshwa cusped arch spanning between two columns along Z or X. */
const mehrabSpanGeo = once(() => {
  const w = 4.4;
  const h = 1.65;
  const s = new THREE.Shape();
  s.moveTo(-w / 2, h);
  s.lineTo(w / 2, h);
  s.lineTo(w / 2, 0);
  const lobes = 5;
  for (let i = 0; i < lobes; i++) {
    const t0 = i / lobes;
    const t1 = (i + 1) / lobes;
    const x0 = THREE.MathUtils.lerp(w / 2, 0, t0);
    const x1 = THREE.MathUtils.lerp(w / 2, 0, t1);
    const y0 = Math.sin(t0 * Math.PI * 0.5) * 1.15;
    const y1 = Math.sin(t1 * Math.PI * 0.5) * 1.15;
    s.quadraticCurveTo((x0 + x1) * 0.5 - 0.14, (y0 + y1) * 0.5 - 0.1, x1, y1);
  }
  for (let i = lobes - 1; i >= 0; i--) {
    const t0 = (i + 1) / lobes;
    const t1 = i / lobes;
    const x0 = -THREE.MathUtils.lerp(w / 2, 0, t0);
    const x1 = -THREE.MathUtils.lerp(w / 2, 0, t1);
    const y0 = Math.sin(t0 * Math.PI * 0.5) * 1.15;
    const y1 = Math.sin(t1 * Math.PI * 0.5) * 1.15;
    s.quadraticCurveTo((x0 + x1) * 0.5 + 0.14, (y0 + y1) * 0.5 - 0.1, x1, y1);
  }
  s.lineTo(-w / 2, 0);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.28, bevelEnabled: false });
  g.translate(0, 0, -0.14);
  return g;
});

export function MehrabRow({
  items,
  material,
}: {
  items: { p: [number, number, number]; rotY?: number; scaleX?: number }[];
  material?: THREE.Material;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new THREE.Object3D();
    items.forEach((it, i) => {
      d.position.set(...it.p);
      d.rotation.set(0, it.rotY ?? 0, 0);
      d.scale.set(it.scaleX ?? 1, 1, 1);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [items]);
  return <instancedMesh ref={ref} args={[mehrabSpanGeo(), material ?? pillarMaterial(), items.length]} castShadow receiveShadow />;
}

/* ---------- Maharashtrian Deepmal (stone lamp tower) ---------- */

const deepmalGeo = once(() => {
  const parts: THREE.BufferGeometry[] = [];
  const base = new THREE.BoxGeometry(1.7, 0.9, 1.7).translate(0, 0.45, 0);
  parts.push(base.toNonIndexed());
  const shaft = new THREE.CylinderGeometry(0.32, 0.72, 6.2, 8).translate(0, 4.0, 0);
  parts.push(shaft.toNonIndexed());
  // Projecting stone lamp-rest brackets spiraling up the tower
  for (let tier = 0; tier < 6; tier++) {
    const y = 1.6 + tier * 0.85;
    const r = 0.65 - tier * 0.05;
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + tier * 0.4;
      const b = new THREE.BoxGeometry(0.24, 0.14, 0.48);
      b.translate(0, 0, r + 0.14).rotateY(a).translate(0, y, 0);
      parts.push(b.toNonIndexed());
    }
  }
  const crown = new THREE.SphereGeometry(0.36, 10, 8).translate(0, 7.25, 0);
  parts.push(crown.toNonIndexed());
  return mergeGeometries(parts);
});

export function Deepmal({ position = [0, 0, 0], scale = 1 }: { position?: [number, number, number]; scale?: number }) {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ map: stoneTexture("sand"), color: "#e8d8c0", roughness: 0.82 }), []);
  const flamePositions = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let tier = 0; tier < 6; tier++) {
      const y = 1.7 + tier * 0.85;
      const r = 0.82 - tier * 0.05;
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + tier * 0.4;
        pts.push([Math.sin(a) * r, y, Math.cos(a) * r]);
      }
    }
    return pts;
  }, []);
  return (
    <group position={position} scale={scale}>
      <mesh geometry={deepmalGeo()} material={mat} castShadow receiveShadow />
      <mesh position={[0, 7.65, 0]} material={goldMaterial()}>
        <coneGeometry args={[0.16, 0.55, 10]} />
      </mesh>
      {flamePositions.map((p, i) => (
        <Flame key={i} position={p} size={0.08} seed={i * 0.7 + position[0]} halo={0.65} />
      ))}
    </group>
  );
}

/* ---------- Tulsi Vrindavan (sacred courtyard planter) ---------- */

export function TulsiVrindavan({ position = [0, 0, 0], scale = 1 }: { position?: [number, number, number]; scale?: number }) {
  const cream = useMemo(() => new THREE.MeshStandardMaterial({ color: "#f4e9d6", roughness: 0.8 }), []);
  const terracotta = useMemo(() => new THREE.MeshStandardMaterial({ color: "#df865e", roughness: 0.75 }), []);
  const foliage = useMemo(() => new THREE.MeshStandardMaterial({ color: "#4e9a3a", roughness: 0.82, flatShading: true }), []);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.14, 0]} material={cream} castShadow receiveShadow>
        <boxGeometry args={[1.35, 0.28, 1.35]} />
      </mesh>
      <mesh position={[0, 0.72, 0]} material={cream} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.9, 0.92]} />
      </mesh>
      <mesh position={[0, 1.24, 0]} material={terracotta} castShadow>
        <boxGeometry args={[1.18, 0.16, 1.18]} />
      </mesh>
      {/* Tulsi plant */}
      {[
        [0, 1.62, 0, 0.34],
        [-0.22, 1.5, 0.16, 0.24],
        [0.22, 1.52, -0.14, 0.25],
        [0.14, 1.48, 0.22, 0.22],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} material={foliage} castShadow>
          <icosahedronGeometry args={[r, 1]} />
        </mesh>
      ))}
    </group>
  );
}

/** Many pillars in one draw call. */
export function PillarRow({
  positions,
  scale = 1,
  material,
  castShadow = true,
}: {
  positions: [number, number, number][];
  scale?: number | [number, number, number];
  material?: THREE.Material;
  castShadow?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const s = Array.isArray(scale) ? scale : [scale, scale, scale];
  React.useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new THREE.Object3D();
    positions.forEach((p, i) => {
      d.position.set(...p);
      d.scale.set(s[0], s[1], s[2]);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [positions, s]);
  return (
    <instancedMesh
      ref={ref}
      args={[pillarGeometry(), material ?? pillarMaterial(), positions.length]}
      castShadow={castShadow}
      receiveShadow
    />
  );
}

/* ---------- Palms, trees and shrubs (instanced) ---------- */

const palmTrunkGeometry = once(() => {
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.2, 4, 0),
    new THREE.Vector3(1.1, 8.5, 0),
  );
  const g = new THREE.TubeGeometry(curve, 24, 0.2, 8, false);
  // Taper toward the crown.
  const pos = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const t = v.y / 8.5;
    const c = curve.getPoint(Math.min(1, Math.max(0, t)));
    const k = 1.25 - t * 0.45;
    pos.setXYZ(i, c.x + (v.x - c.x) * k, v.y, c.z + (v.z - c.z) * k);
  }
  g.computeVertexNormals();
  return g;
});

const palmCrownGeometry = once(() => {
  const parts: THREE.BufferGeometry[] = [];
  const top = new THREE.Vector3(1.1, 8.5, 0);
  const r = rng(301);
  for (let i = 0; i < 14; i++) {
    const g = new THREE.PlaneGeometry(1.5, 4.6, 1, 10);
    g.translate(0, 2.3, 0);
    const pos = g.attributes.position;
    const droop = 0.9 + r() * 0.8;
    for (let k = 0; k < pos.count; k++) {
      const y = pos.getY(k);
      const t = y / 4.6;
      // Arc outwards then droop.
      pos.setXYZ(k, pos.getX(k), Math.sin(t * Math.PI * 0.55) * 2.4 - t * t * droop * 2.2, y * 0.95);
    }
    g.rotateY((i / 14) * Math.PI * 2 + r() * 0.3);
    g.translate(top.x, top.y, top.z);
    g.computeVertexNormals();
    parts.push(g);
  }
  // Coconuts.
  for (let i = 0; i < 6; i++) {
    const s = new THREE.SphereGeometry(0.16, 8, 6);
    const a = (i / 6) * Math.PI * 2;
    s.translate(top.x + Math.cos(a) * 0.28, top.y - 0.35, Math.sin(a) * 0.28);
    // Give coconuts their own UV region (dark part of the frond texture).
    const uv = s.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, 0.05, 0.05);
    parts.push(s.toNonIndexed());
  }
  return mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)));
});

const blobGeometry = once(() => {
  const parts: THREE.BufferGeometry[] = [];
  const r = rng(311);
  for (let i = 0; i < 7; i++) {
    const g = new THREE.IcosahedronGeometry(1.2 + r() * 0.8, 1);
    g.translate((r() - 0.5) * 2.6, 1.2 + r() * 1.6, (r() - 0.5) * 2.6);
    parts.push(g);
  }
  return mergeGeometries(parts);
});

const trunkGeometry = once(() => new THREE.CylinderGeometry(0.22, 0.38, 4.6, 7).translate(0, 2.3, 0));

export interface Plant {
  p: [number, number, number];
  s?: number;
  r?: number;
}

function useInstances(ref: React.RefObject<THREE.InstancedMesh | null>, items: Plant[], yOffset = 0) {
  React.useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new THREE.Object3D();
    items.forEach((it, i) => {
      d.position.set(it.p[0], it.p[1] + yOffset * (it.s ?? 1), it.p[2]);
      d.rotation.set(0, it.r ?? 0, 0);
      d.scale.setScalar(it.s ?? 1);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [items, ref, yOffset]);
}

export function Palms({ items }: { items: Plant[] }) {
  const trunk = useRef<THREE.InstancedMesh>(null);
  const crown = useRef<THREE.InstancedMesh>(null);
  useInstances(trunk, items);
  useInstances(crown, items);
  const trunkMat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: stoneTexture("dark"), color: "#a08a72", roughness: 1 }),
    [],
  );
  const crownMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: frondTexture(),
        alphaTest: 0.45,
        side: THREE.DoubleSide,
        roughness: 0.85,
        color: "#d6e8b8",
      }),
    [],
  );
  return (
    <>
      <instancedMesh ref={trunk} args={[palmTrunkGeometry(), trunkMat, items.length]} castShadow />
      <instancedMesh ref={crown} args={[palmCrownGeometry(), crownMat, items.length]} castShadow />
    </>
  );
}

export function Trees({ items, flowers = false, trunk = true, shadows = false }: { items: Plant[]; flowers?: boolean; trunk?: boolean; shadows?: boolean }) {
  const t = useRef<THREE.InstancedMesh>(null);
  const b = useRef<THREE.InstancedMesh>(null);
  useInstances(t, items);
  useInstances(b, items, trunk ? 2.6 : 0);
  const mat = useMemo(
    () => new THREE.MeshStandardMaterial({ map: foliageTexture(flowers), roughness: 0.86, flatShading: true }),
    [flowers],
  );
  const tm = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9c7b5c", roughness: 0.95 }), []);
  return (
    <>
      {trunk && <instancedMesh ref={t} args={[trunkGeometry(), tm, items.length]} castShadow={shadows} />}
      <instancedMesh ref={b} args={[blobGeometry(), mat, items.length]} castShadow={shadows} receiveShadow={shadows} />
    </>
  );
}

/** Scatter helper with exclusion. */
export function scatter(
  seed: number,
  n: number,
  bounds: { x: [number, number]; z: [number, number] },
  s: [number, number],
  reject?: (x: number, z: number) => boolean,
): Plant[] {
  const r = rng(seed);
  const out: Plant[] = [];
  let guard = 0;
  while (out.length < n && guard++ < n * 40) {
    const x = bounds.x[0] + r() * (bounds.x[1] - bounds.x[0]);
    const z = bounds.z[0] + r() * (bounds.z[1] - bounds.z[0]);
    if (reject?.(x, z)) continue;
    out.push({ p: [x, 0, z], s: s[0] + r() * (s[1] - s[0]), r: r() * Math.PI * 2 });
  }
  return out;
}

/* ---------- Falling petals ---------- */

export function Petals({
  count = 160,
  area = [30, 20, 30],
  center = [0, 0, 0],
  colors = ["#d8314a", "#f2a23a", "#ffffff", "#e85a7a"],
  speed = 1,
  activeRef,
}: {
  count?: number;
  area?: [number, number, number];
  center?: [number, number, number];
  colors?: string[];
  speed?: number;
  activeRef?: React.RefObject<boolean>;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const seeds = useMemo(() => {
    const r = rng(401);
    return Array.from({ length: count }, () => ({
      x: (r() - 0.5) * area[0],
      y: r() * area[1],
      z: (r() - 0.5) * area[2],
      v: 0.5 + r() * 0.8,
      w: r() * 6,
      s: 0.06 + r() * 0.07,
    }));
  }, [count, area]);
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 0.6), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.6 }), []);
  React.useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const c = new THREE.Color();
    seeds.forEach((_, i) => m.setColorAt(i, c.set(colors[i % colors.length])));
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [seeds, colors]);
  const d = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    const m = ref.current;
    if (!m || (activeRef && !activeRef.current)) return;
    const t = clock.elapsedTime * speed;
    seeds.forEach((s, i) => {
      const y = ((s.y - t * s.v) % area[1] + area[1]) % area[1];
      d.position.set(center[0] + s.x + Math.sin(t + s.w) * 0.8, center[1] + y, center[2] + s.z + Math.cos(t * 0.7 + s.w) * 0.6);
      d.rotation.set(t * 2 + s.w, t * 1.3 + s.w, 0);
      d.scale.setScalar(s.s);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  });
  return <instancedMesh ref={ref} args={[geo, mat, count]} frustumCulled={false} />;
}
