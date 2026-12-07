"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { cloudTexture, glowTexture, lanternTexture, rng } from "./textures";

/** Live, blended environment written by the camera rig every frame. */
export const liveEnv = {
  skyTop: new THREE.Color(),
  skyHorizon: new THREE.Color(),
  skyBottom: new THREE.Color(),
  sunDir: new THREE.Vector3(0, 1, 0),
  sun: new THREE.Color(),
  stars: 0,
  clouds: 1,
};

const skyVert = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_Position = p.xyww;
  }
`;
const skyFrag = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uHorizon;
  uniform vec3 uBottom;
  uniform vec3 uSunDir;
  uniform vec3 uSun;
  uniform float uStars;
  uniform float uTime;
  varying vec3 vDir;
  float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  void main() {
    vec3 d = normalize(vDir);
    float h = d.y;
    vec3 col = h > 0.0 ? mix(uHorizon, uTop, pow(smoothstep(0.0, 0.75, h), 0.8)) : mix(uHorizon, uBottom, smoothstep(0.0, -0.25, h));
    float s = max(dot(d, normalize(uSunDir)), 0.0);
    col += uSun * (pow(s, 6.0) * 0.12 + pow(s, 200.0) * 0.6);
    if (uStars > 0.001 && h > 0.0) {
      vec3 g = floor(d * 220.0);
      float r = hash(g);
      float star = step(0.9965, r) * (0.55 + 0.45 * sin(uTime * (1.0 + r * 3.0) + r * 40.0));
      col += vec3(star) * uStars * smoothstep(0.02, 0.25, h);
    }
    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

export function SkyDome() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTop: { value: new THREE.Color() },
          uHorizon: { value: new THREE.Color() },
          uBottom: { value: new THREE.Color() },
          uSunDir: { value: new THREE.Vector3() },
          uSun: { value: new THREE.Color() },
          uStars: { value: 0 },
          uTime: { value: 0 },
        },
        vertexShader: skyVert,
        fragmentShader: skyFrag,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
      }),
    [],
  );
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ camera, clock }) => {
    const u = mat.uniforms;
    u.uTop.value.copy(liveEnv.skyTop);
    u.uHorizon.value.copy(liveEnv.skyHorizon);
    u.uBottom.value.copy(liveEnv.skyBottom);
    u.uSunDir.value.copy(liveEnv.sunDir);
    u.uSun.value.copy(liveEnv.sun);
    u.uStars.value = liveEnv.stars;
    u.uTime.value = clock.elapsedTime;
    ref.current?.position.copy(camera.position);
  });
  return (
    <mesh ref={ref} material={mat} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[500, 32, 16]} />
    </mesh>
  );
}

/** Billboarded cloud puffs; opacity follows the environment's cloud amount. */
export function Clouds({
  items,
  opacity = 1,
  layer = "sky",
}: {
  items: { p: [number, number, number]; s: number }[];
  opacity?: number;
  layer?: string;
}) {
  const mats = useRef<THREE.SpriteMaterial[]>([]);
  const tex = cloudTexture();
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const o = liveEnv.clouds * opacity;
    mats.current.forEach((m) => (m.opacity = o));
    if (ref.current) ref.current.visible = o > 0.01;
    if (ref.current && layer === "drift") ref.current.position.x = Math.sin(clock.elapsedTime * 0.03) * 4;
  });
  return (
    <group ref={ref}>
      {items.map((c, i) => (
        <sprite key={i} position={c.p} scale={[c.s * 1.6, c.s, 1]}>
          <spriteMaterial
            ref={(m) => {
              if (m) mats.current[i] = m;
            }}
            map={tex}
            transparent
            depthWrite={false}
            fog={false}
          />
        </sprite>
      ))}
    </group>
  );
}

export function cloudField(seed: number, n: number, y: [number, number], x: [number, number], z: [number, number], s: [number, number]) {
  const r = rng(seed);
  return Array.from({ length: n }, () => ({
    p: [x[0] + r() * (x[1] - x[0]), y[0] + r() * (y[1] - y[0]), z[0] + r() * (z[1] - z[0])] as [number, number, number],
    s: s[0] + r() * (s[1] - s[0]),
  }));
}

/* ---------- Maharashtrian Akash Kandil ---------- */

const lanternGeo = () => {
  // Faceted hexagonal Akash Kandil silhouette: flared paper tail, lantern body, scalloped crown.
  const pts = [
    [0.12, -0.35],
    [0.24, -0.08],
    [0.18, 0.0],
    [0.44, 0.25],
    [0.52, 0.56],
    [0.42, 0.88],
    [0.24, 1.04],
    [0.12, 1.12],
    [0.0, 1.15],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 6);
};

export function Lanterns({ count = 80, center = [0, 70, -10] as [number, number, number], spread = [90, 40, 70] as [number, number, number] }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const pts = useRef<THREE.Points>(null);
  const seeds = useMemo(() => {
    const r = rng(501);
    return Array.from({ length: count }, () => ({
      x: (r() - 0.5) * spread[0],
      y: r() * spread[1],
      z: (r() - 0.5) * spread[2],
      v: 0.35 + r() * 0.5,
      ph: r() * 10,
      s: 0.9 + r() * 0.9,
    }));
  }, [count, spread]);
  const geo = useMemo(lanternGeo, []);
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: lanternTexture(),
        emissiveMap: lanternTexture(),
        emissive: new THREE.Color(1.0, 0.76, 0.45),
        emissiveIntensity: 1.45,
        roughness: 0.65,
        flatShading: true,
        side: THREE.DoubleSide,
        toneMapped: true,
      }),
    [],
  );
  const pointsGeo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3));
    return g;
  }, [count]);
  const pointsMat = useMemo(
    () =>
      new THREE.PointsMaterial({
        map: glowTexture(),
        size: 5.5,
        color: new THREE.Color(1.6, 1.0, 0.5),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
        toneMapped: false,
        fog: false,
      }),
    [],
  );
  const d = useMemo(() => new THREE.Object3D(), []);
  useFrame(({ clock }) => {
    const m = mesh.current;
    if (!m) return;
    const t = clock.elapsedTime;
    const arr = pointsGeo.attributes.position.array as Float32Array;
    seeds.forEach((s, i) => {
      const y = center[1] + ((s.y + t * s.v) % spread[1]) - spread[1] * 0.35;
      const x = center[0] + s.x + Math.sin(t * 0.3 + s.ph) * 0.8;
      const z = center[2] + s.z + Math.cos(t * 0.25 + s.ph) * 0.6;
      d.position.set(x, y, z);
      d.rotation.set(Math.sin(t * 0.5 + s.ph) * 0.06, t * 0.1 + s.ph, Math.cos(t * 0.4 + s.ph) * 0.06);
      d.scale.setScalar(s.s);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      arr[i * 3] = x;
      arr[i * 3 + 1] = y + 0.25 * s.s;
      arr[i * 3 + 2] = z;
    });
    m.instanceMatrix.needsUpdate = true;
    pointsGeo.attributes.position.needsUpdate = true;
  });
  return (
    <>
      <instancedMesh ref={mesh} args={[geo, mat, count]} frustumCulled={false} />
      <points ref={pts} geometry={pointsGeo} material={pointsMat} frustumCulled={false} />
    </>
  );
}
