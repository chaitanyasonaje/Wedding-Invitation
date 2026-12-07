"use client";

import React, { useMemo, useRef } from "react";
import { ThreeEvent, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Gopuram } from "../Gopuram";
import {
  agalGeometry,
  brassMaterial,
  clayMaterial,
  Deepmal,
  Flame,
  goldMaterial,
  Kuthuvilakku,
  once,
  pillarGeometry,
  PillarRow,
  TulsiVrindavan,
} from "../props";
import { bananaLeafTexture, canvasTexture, rng, stoneTexture, stripeTexture, tileTexture, woodTexture } from "../textures";
import { TANK } from "./layout";
import { chapterProgress, journey } from "@/lib/journey";
import { chapterIndex } from "@/lib/chapters";
import { rituals, shower } from "@/lib/rituals";
import { FEAST, STORY } from "@/data/wedding";
import { templeAudio } from "@/lib/audio";

const I_FEAST = chapterIndex("feast");
const I_BLESSINGS = chapterIndex("blessings");
const I_FINALE = chapterIndex("finale");

/* ---------- The venue diorama ---------- */

export function VenueDiorama() {
  const spin = useRef<THREE.Group>(null);
  const pin = useRef<THREE.Group>(null);
  const drag = useRef<{ x: number; a: number } | null>(null);
  const lacquer = useMemo(() => new THREE.MeshStandardMaterial({ color: "#eadbc4", roughness: 0.44, metalness: 0.08 }), []);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ map: woodTexture("red"), color: "#d69e68", roughness: 0.52 }), []);
  const sand = useMemo(() => new THREE.MeshStandardMaterial({ map: stoneTexture("sand"), color: "#ead8be", roughness: 0.76 }), []);
  const stripes = useMemo(() => {
    const t = stripeTexture().clone();
    t.repeat.set(3, 1);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 });
  }, []);
  useFrame(({ clock }, dt) => {
    if (spin.current) spin.current.rotation.y = THREE.MathUtils.damp(spin.current.rotation.y, rituals.get().venueAngle - 0.45, 5, dt);
    if (pin.current) pin.current.position.y = 1.55 + Math.sin(clock.elapsedTime * 2) * 0.06;
  });
  const onDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    drag.current = { x: e.clientX, a: rituals.get().venueAngle };
    (e.target as Element | null)?.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (!drag.current) return;
    rituals.set({ venueAngle: drag.current.a + (e.clientX - drag.current.x) * 0.012 });
  };
  const W = 4.4;
  const D = 3.3;
  return (
    <group position={[-3.6, 0, -186]}>
      <mesh position={[0, 0.5, 0]} material={lacquer} castShadow receiveShadow>
        <cylinderGeometry args={[2.75, 2.9, 1.0, 48]} />
      </mesh>
      <mesh position={[0, 1.0, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMaterial()}>
        <torusGeometry args={[2.72, 0.04, 8, 64]} />
      </mesh>
      <mesh position={[0, 0.06, 0]} rotation={[Math.PI / 2, 0, 0]} material={goldMaterial()}>
        <torusGeometry args={[2.9, 0.035, 8, 64]} />
      </mesh>
      <group ref={spin} position={[0, 1.0, 0]}>
        <mesh position={[0, 0.12, 0]} material={wood} castShadow receiveShadow>
          <boxGeometry args={[W, 0.24, D]} />
        </mesh>
        <mesh position={[0, 0.25, 0]} receiveShadow>
          <boxGeometry args={[W - 0.3, 0.02, D - 0.3]} />
          <meshStandardMaterial map={tileTexture("warm")} color="#c9b08e" />
        </mesh>
        {/* Perimeter walls */}
        {[
          [0, D / 2 - 0.08, W - 0.1, 0.12],
          [0, -D / 2 + 0.08, W - 0.1, 0.12],
          [W / 2 - 0.08, 0, 0.12, D - 0.1],
          [-W / 2 + 0.08, 0, 0.12, D - 0.1],
        ].map(([x, z, w, d], i) => (
          <mesh key={i} position={[x, 0.45, z]} material={stripes} castShadow>
            <boxGeometry args={[w, 0.4, d]} />
          </mesh>
        ))}
        <Gopuram position={[-1.15, 0.26, -0.35]} scale={0.078} shadows />
        <Deepmal position={[-0.65, 0.26, 0.55]} scale={0.14} />
        <TulsiVrindavan position={[-0.2, 0.26, 0.95]} scale={0.22} />
        {/* Sabhamandap */}
        <group position={[0.95, 0.26, -0.55]}>
          <mesh position={[0, 0.08, 0]} material={sand} castShadow>
            <boxGeometry args={[1.8, 0.16, 1.2]} />
          </mesh>
          {[-0.75, -0.25, 0.25, 0.75].flatMap((x) =>
            [-0.45, 0.45].map((z) => (
              <mesh key={`${x}${z}`} position={[x, 0.45, z]} material={sand} castShadow>
                <cylinderGeometry args={[0.06, 0.07, 0.6, 8]} />
              </mesh>
            )),
          )}
          <mesh position={[0, 0.8, 0]} material={sand} castShadow>
            <boxGeometry args={[2.0, 0.14, 1.4]} />
          </mesh>
          <mesh position={[0, 0.94, 0]} castShadow>
            <boxGeometry args={[1.7, 0.14, 1.1]} />
            <meshStandardMaterial color="#c9a56c" roughness={0.7} />
          </mesh>
        </group>
        {/* Small tank */}
        <mesh position={[1.0, 0.27, 0.85]}>
          <boxGeometry args={[1.5, 0.04, 0.95]} />
          <meshStandardMaterial color="#48b9cc" emissive="#2a8fa2" emissiveIntensity={0.25} roughness={0.15} metalness={0.2} />
        </mesh>
        {/* Trees */}
        {[[1.95, -1.3], [-1.95, 1.3], [1.95, 1.35]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.55, z]} castShadow>
            <icosahedronGeometry args={[0.25, 1]} />
            <meshStandardMaterial color="#3e6e33" flatShading />
          </mesh>
        ))}
        {/* Map pin over the mandapam */}
        <group ref={pin} position={[0.95, 1.55, -0.55]}>
          <mesh>
            <sphereGeometry args={[0.16, 18, 14]} />
            <meshStandardMaterial color="#d22a2a" emissive="#ff2a2a" emissiveIntensity={0.32} roughness={0.35} />
          </mesh>
          <mesh position={[0, -0.2, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.11, 0.3, 14]} />
            <meshStandardMaterial color="#d22a2a" emissive="#ff2a2a" emissiveIntensity={0.22} />
          </mesh>
          <mesh position={[0, 0, 0.12]}>
            <sphereGeometry args={[0.06, 10, 8]} />
            <meshStandardMaterial color="#fff8f0" emissive="#fff8f0" emissiveIntensity={0.2} />
          </mesh>
        </group>
      </group>
      {/* Drag handle */}
      <mesh
        position={[0, 1.6, 0]}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
      >
        <cylinderGeometry args={[3, 3, 3.2, 24]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <spotLight position={[1.5, 7.5, 3]} angle={0.55} penumbra={0.8} intensity={12} distance={15} color="#ffe0b0" castShadow shadow-mapSize={[512, 512]} />
    </group>
  );
}

/* ---------- The feast ---------- */

const leafGeometry = once(() => {
  const s = new THREE.Shape();
  s.moveTo(1.8, -0.85);
  s.lineTo(1.8, 0.85);
  s.lineTo(-0.9, 0.85);
  s.quadraticCurveTo(-1.75, 0.75, -1.8, -0.85);
  s.lineTo(1.8, -0.85);
  const g = new THREE.ShapeGeometry(s, 24);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + 1.8) / 3.6, (pos.getY(i) + 0.85) / 1.7);
  g.rotateX(-Math.PI / 2);
  return g;
});

function heapGeometry(seed: number) {
  const g = new THREE.IcosahedronGeometry(1, 3);
  const pos = g.attributes.position;
  const r = rng(seed);
  const n = Array.from({ length: 6 }, () => [r() * 6, r() * 6, r() * 6]);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    let k = 1;
    n.forEach(([a, b, c]) => (k += Math.sin(v.x * a + v.y * b + v.z * c) * 0.05));
    v.multiplyScalar(k);
    if (v.y < 0) v.y *= 0.1;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

const bowlGeometry = once(() => {
  const pts = [[0, 0], [0.5, 0], [0.75, 0.12], [0.95, 0.42], [1.0, 0.5], [0.92, 0.5], [0.7, 0.2], [0, 0.15]].map(
    ([x, y]) => new THREE.Vector2(x, y),
  );
  return new THREE.LatheGeometry(pts, 24);
});

function Dish({ index }: { index: number }) {
  const dish = FEAST[index];
  const g = useRef<THREE.Group>(null);
  const k = useRef(0);
  const geo = useMemo(() => heapGeometry(index * 7 + 3), [index]);
  const accentBits = useMemo(() => {
    const r = rng(index + 50);
    return Array.from({ length: dish.accent ? 10 : 0 }, () => [(r() - 0.5) * 1.2, 0.25 + r() * 0.2, (r() - 0.5) * 1.2] as [number, number, number]);
  }, [index, dish.accent]);
  useFrame((_, dt) => {
    const served = rituals.get().served > index;
    k.current = THREE.MathUtils.damp(k.current, served ? 1 : 0, served ? 7 : 12, dt);
    if (!g.current) return;
    g.current.visible = k.current > 0.01;
    const kk = k.current;
    g.current.position.y = 0.02 + (1 - kk) * 0.5;
    g.current.scale.setScalar(dish.size * (0.4 + kk * 0.6));
  });
  const [x, z] = dish.at;
  const mat = (c: string, rough = 0.75, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => (
    <meshStandardMaterial color={c} roughness={rough} {...extra} />
  );
  return (
    <group ref={g} position={[x, 0, z]}>
      {dish.kind === "salt" && (
        <mesh geometry={geo} scale={[1, 0.5, 1]} castShadow>
          {mat(dish.color, 0.9)}
        </mesh>
      )}
      {(dish.kind === "heap" || dish.kind === "rice") && (
        <>
          <mesh geometry={geo} scale={[1, dish.kind === "rice" ? 0.55 : 0.42, 1]} castShadow>
            {mat(dish.color, dish.kind === "rice" ? 0.95 : 0.7)}
          </mesh>
          {dish.kind === "rice" && (
            <mesh geometry={geo} position={[0.05, 0.46, 0.05]} scale={[0.42, 0.14, 0.36]}>
              {mat(dish.accent ?? "#e3a72f", 0.35, { emissive: "#7a4a10", emissiveIntensity: 0.08 })}
            </mesh>
          )}
          {dish.kind === "heap" &&
            accentBits.map((p, i) => (
              <mesh key={i} position={p} scale={0.09}>
                <boxGeometry args={[1, 0.4, 2.2]} />
                {mat(dish.accent!, 0.7)}
              </mesh>
            ))}
        </>
      )}
      {dish.kind === "vadai" && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.25, 0]} castShadow>
          <torusGeometry args={[0.72, 0.34, 14, 28]} />
          {mat(dish.color, 0.65)}
        </mesh>
      )}
      {dish.kind === "appalam" && (
        <mesh position={[0, 0.08, 0]} castShadow>
          <cylinderGeometry args={[1, 0.98, 0.06, 32]} />
          {mat(dish.color, 0.85)}
        </mesh>
      )}
      {dish.kind === "bowl" && (
        <>
          <mesh geometry={bowlGeometry()} material={brassMaterial()} castShadow />
          <mesh position={[0, 0.4, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.88, 24]} />
            {mat(dish.color, 0.4)}
          </mesh>
        </>
      )}
    </group>
  );
}

export function Feast() {
  const wood = useMemo(() => {
    const t = woodTexture("red").clone();
    t.repeat.set(1.5, 1);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.needsUpdate = true;
    return t;
  }, []);
  const serve = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (journey.get().index !== I_FEAST) return;
    const s = rituals.get().served;
    if (s < FEAST.length) {
      rituals.set({ served: s + 1 });
      templeAudio.chime(s);
    }
  };
  return (
    <group position={[0, 0, -200.3]}>
      <mesh position={[0, 0.76, 0]} castShadow receiveShadow onPointerDown={serve}>
        <boxGeometry args={[5.8, 0.14, 3.8]} />
        <meshStandardMaterial map={wood} roughness={0.35} metalness={0.05} />
      </mesh>
      {[[-2.6, -1.6], [2.6, -1.6], [-2.6, 1.6], [2.6, 1.6]].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.35, z]}>
          <boxGeometry args={[0.16, 0.7, 0.16]} />
          <meshStandardMaterial color="#a6724c" />
        </mesh>
      ))}
      <group position={[0, 0.84, 0.1]} rotation={[0, 0, 0]}>
        <mesh geometry={leafGeometry()} receiveShadow onPointerDown={serve}>
          <meshStandardMaterial map={bananaLeafTexture()} roughness={0.42} side={THREE.DoubleSide} />
        </mesh>
        {FEAST.map((_, i) => (
          <Dish key={i} index={i} />
        ))}
      </group>
      {/* Tumbler of neer moru */}
      <group position={[2.35, 0.83, -1.25]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.16, 0.13, 0.42, 20, 1, true]} />
          <meshStandardMaterial color="#c97a3c" metalness={0.9} roughness={0.25} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.15, 20]} />
          <meshStandardMaterial color="#e8e3d5" />
        </mesh>
      </group>
      <spotLight position={[0, 6.5, 1.2]} angle={0.62} penumbra={0.75} intensity={12} distance={12} color="#fff0d6" castShadow shadow-mapSize={[512, 512]} />
    </group>
  );
}

/* ---------- RSVP shrine ---------- */

const panelTexture = once(() =>
  canvasTexture("rsvp-panel", 512, 512, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h * 0.4, 20, w / 2, h / 2, w * 0.7);
    g.addColorStop(0, "#f4e5cb");
    g.addColorStop(1, "#e5ca9e");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const r = rng(901);
    for (let i = 0; i < 2000; i++) {
      ctx.fillStyle = r() > 0.5 ? "rgba(255,255,255,0.22)" : "rgba(180,140,90,0.08)";
      ctx.fillRect(r() * w, r() * h, 2 + r() * 6, 2 + r() * 6);
    }
  }),
);

export function RsvpShrine() {
  const wall = stoneTexture("sand");
  return (
    <group position={[0, 0, -216]}>
      <mesh position={[0, 0.25, 0.6]} receiveShadow castShadow>
        <boxGeometry args={[10, 0.5, 3.4]} />
        <meshStandardMaterial map={wall} color="#dfd0ba" roughness={0.85} />
      </mesh>
      <mesh position={[0, 3.6, -0.55]}>
        <boxGeometry args={[7.2, 6.4, 0.3]} />
        <meshStandardMaterial map={panelTexture()} roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.6, -0.38]}>
        <boxGeometry args={[6.4, 5.8, 0.05]} />
        <meshStandardMaterial color="#dfba78" roughness={0.45} metalness={0.35} />
      </mesh>
      <mesh position={[0, 3.6, -0.34]}>
        <boxGeometry args={[6.25, 5.65, 0.05]} />
        <meshStandardMaterial map={panelTexture()} roughness={0.8} />
      </mesh>
      <PillarRow positions={[[-4.1, 0.5, 0], [4.1, 0.5, 0]]} scale={[1.05, 1.2, 1.05]} />
      <mesh position={[0, 7.3, 0]} castShadow>
        <boxGeometry args={[10.6, 0.6, 2.2]} />
        <meshStandardMaterial map={wall} color="#e6d8c4" roughness={0.85} />
      </mesh>
      <mesh position={[0, 7.75, 0]}>
        <boxGeometry args={[11.2, 0.3, 2.6]} />
        <meshStandardMaterial map={wall} color="#d6c5ae" roughness={0.85} />
      </mesh>
      <Kuthuvilakku position={[-3.0, 0.5, 1.1]} scale={1.55} flameSize={0.12} />
      <Kuthuvilakku position={[3.0, 0.5, 1.1]} scale={1.55} flameSize={0.12} />
      <pointLight position={[-3, 3.8, 1.6]} intensity={3.5} distance={8} decay={1.7} color="#ffc078" />
      <pointLight position={[3, 3.8, 1.6]} intensity={3.5} distance={8} decay={1.7} color="#ffc078" />
    </group>
  );
}

/* ---------- Flames rendered as points (floating lamps, finale) ---------- */

const flamePointsVert = /* glsl */ `
  attribute float aIgnite;
  attribute float aSize;
  attribute float aSeed;
  uniform float uWave;
  uniform float uScale;
  varying float vOn;
  varying float vSeed;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vOn = clamp((uWave - aIgnite) / 0.45, 0.0, 1.0);
    vSeed = aSeed;
    gl_PointSize = aSize * uScale / -mv.z * (0.4 + 0.6 * vOn);
    gl_Position = projectionMatrix * mv;
  }
`;
const flamePointsFrag = /* glsl */ `
  uniform float uTime;
  varying float vOn;
  varying float vSeed;
  void main() {
    if (vOn <= 0.001) discard;
    vec2 uv = vec2(gl_PointCoord.x, 1.0 - gl_PointCoord.y);
    float t = uTime + vSeed * 13.0;
    float x = (uv.x - 0.5) * 2.0 * 2.6;
    float y = uv.y * 1.6 - 0.12;
    x += sin(t * 9.0 + y * 4.0) * 0.12 * y;
    float shape = 0.0;
    float inner = 0.0;
    if (y > 0.0 && y < 1.0) {
      float cy = 0.26;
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
    }
    vec3 col = mix(vec3(1.0, 0.36, 0.05), vec3(1.0, 0.8, 0.35), smoothstep(0.05, 0.45, inner));
    col = mix(col, vec3(1.0, 0.97, 0.88), smoothstep(0.45, 0.85, inner));
    float halo = exp(-length((uv - vec2(0.5, 0.2)) * vec2(1.0, 1.4)) * 5.5) * 0.38;
    vec3 c = col * shape * 2.4 + vec3(1.0, 0.55, 0.2) * halo;
    float a = max(shape, halo) * vOn;
    gl_FragColor = vec4(c * vOn, a);
  }
`;

function makeFlamePointsMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uWave: { value: 1e6 }, uScale: { value: 400 }, uTime: { value: 0 } },
    vertexShader: flamePointsVert,
    fragmentShader: flamePointsFrag,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
}

function useFlameScale(mat: THREE.ShaderMaterial) {
  const { size, camera, gl } = useThree();
  useFrame(({ clock }) => {
    const fov = (camera as THREE.PerspectiveCamera).fov ?? 45;
    mat.uniforms.uScale.value = (size.height * gl.getPixelRatio()) / (2 * Math.tan((fov * Math.PI) / 360));
    mat.uniforms.uTime.value = clock.elapsedTime;
  });
}

/* ---------- Temple tank and blessings shrine ---------- */

const waterMaterial = once(
  () =>
    new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vWorld;
        void main() {
          vUv = uv;
          vec4 w = modelMatrix * vec4(position, 1.0);
          vWorld = w.xyz;
          gl_Position = projectionMatrix * viewMatrix * w;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vWorld;
        void main() {
          vec2 p = vWorld.xz * 0.9;
          float r = sin(p.x * 1.7 + uTime * 0.9) * sin(p.y * 1.3 - uTime * 0.7);
          r += sin((p.x + p.y) * 2.3 + uTime * 1.3) * 0.5;
          vec3 deep = vec3(0.08, 0.36, 0.56);
          vec3 shallow = vec3(0.24, 0.64, 0.78);
          vec3 col = mix(deep, shallow, 0.5 + r * 0.25);
          float spark = pow(max(r, 0.0), 6.0) * 0.24;
          col += vec3(1.0, 0.92, 0.68) * spark;
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }
      `,
    }),
);

function TankSteps() {
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ map: stoneTexture("granite"), color: "#d6c8b4", roughness: 0.86 }), []);
  const steps = 5;
  const h = TANK.depth / steps;
  const w = TANK.x * 2;
  const d = TANK.z0 - TANK.z1;
  const cz = (TANK.z0 + TANK.z1) / 2;
  return (
    <group>
      {Array.from({ length: steps }, (_, i) => {
        const inset = i * 0.7;
        const y = -h * (i + 1);
        const iw = w - inset * 2;
        const id = d - inset * 2;
        return (
          <group key={i}>
            <mesh position={[0, y + h / 2, TANK.z0 - inset - 0.35]} material={stone} receiveShadow>
              <boxGeometry args={[iw, h, 0.7]} />
            </mesh>
            <mesh position={[0, y + h / 2, TANK.z1 + inset + 0.35]} material={stone} receiveShadow>
              <boxGeometry args={[iw, h, 0.7]} />
            </mesh>
            {[-1, 1].map((s) => (
              <mesh key={s} position={[s * (iw / 2 - 0.35), y + h / 2, cz]} material={stone} receiveShadow>
                <boxGeometry args={[0.7, h, id]} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

function BlessingShrine() {
  const tex = useLoader(THREE.TextureLoader, STORY[2].image);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sand = useMemo(() => new THREE.MeshStandardMaterial({ map: stoneTexture("sand"), color: "#d6c3a3", roughness: 0.85 }), []);
  const jali = useMemo(
    () =>
      canvasTexture("diamond-jali", 256, 512, (ctx, w, h) => {
        ctx.fillStyle = "#b8a080";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#2a1c12";
        for (let y = 20; y < h; y += 44)
          for (let x = 22; x < w; x += 44) {
            const ox = (Math.floor(y / 44) % 2) * 22;
            ctx.beginPath();
            ctx.moveTo(x + ox, y - 14);
            ctx.lineTo(x + ox + 10, y);
            ctx.lineTo(x + ox, y + 14);
            ctx.lineTo(x + ox - 10, y);
            ctx.fill();
          }
      }),
    [],
  );
  return (
    <group position={[0, 0, -246]}>
      <mesh position={[0, -0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.6, 1.8, 5.2]} />
        <meshStandardMaterial map={stoneTexture("sand")} color="#e0ccb0" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.42, 0]} receiveShadow>
        <boxGeometry args={[5.0, 0.24, 4.6]} />
        <meshStandardMaterial map={tileTexture("warm")} color="#e8d4b8" roughness={0.62} />
      </mesh>
      {[[-1.9, 1.6], [1.9, 1.6], [-1.9, -1.6], [1.9, -1.6]].map(([x, z], i) => (
        <mesh key={i} geometry={pillarGeometry()} material={sand} position={[x, 0.54, z]} scale={[0.55, 0.78, 0.55]} castShadow />
      ))}
      <mesh position={[0, 2.5, -2.05]} material={sand} receiveShadow>
        <boxGeometry args={[3.6, 4.0, 0.25]} />
      </mesh>
      <mesh position={[2.1, 2.4, -0.6]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[2.4, 3.6]} />
        <meshStandardMaterial map={jali} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {[4.85, 5.2].map((y, i) => (
        <mesh key={y} position={[0, y, 0]} material={sand} castShadow>
          <boxGeometry args={[5.4 - i * 0.3, 0.38, 4.9 - i * 0.3]} />
        </mesh>
      ))}
      <mesh position={[0, 5.45, 0]} material={sand} castShadow>
        <sphereGeometry args={[1.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh position={[0, 7.25, 0]} material={goldMaterial()}>
        <coneGeometry args={[0.22, 0.8, 12]} />
      </mesh>
      {/* Framed photograph */}
      <group position={[0, 2.45, -1.86]}>
        <mesh material={goldMaterial()}>
          <boxGeometry args={[1.65, 2.2, 0.08]} />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[1.45, 2.0]} />
          <meshStandardMaterial map={tex} emissive="#ffe8c4" emissiveMap={tex} emissiveIntensity={0.04} roughness={0.76} />
        </mesh>
      </group>
      {[-1.05, 1.05].map((x) => (
        <group key={x} position={[x, 0.54, -1.5]}>
          <mesh>
            <cylinderGeometry args={[0.12, 0.14, 0.42, 14]} />
            <meshStandardMaterial color="#e9dcc2" roughness={0.6} />
          </mesh>
          <Flame position={[0, 0.22, 0]} size={0.1} seed={x} />
        </group>
      ))}
      <pointLight position={[0, 2.4, 0.4]} intensity={3.5} distance={7.5} decay={1.7} color="#ffc27a" />
    </group>
  );
}

function FloatingLamps() {
  const lamps = rituals.use((s) => s.blessingLamps);
  const n = Math.min(80, 18 + lamps.length);
  const items = useMemo(() => {
    const r = rng(1201);
    return Array.from({ length: 80 }, (_, i) => {
      let x = 0;
      let z = 0;
      do {
        x = (r() - 0.5) * (TANK.x * 2 - 5);
        z = TANK.z1 + 2.5 + r() * (TANK.z0 - TANK.z1 - 5);
      } while (Math.abs(x) < 3.6 && Math.abs(z + 246) < 3.4);
      return { x, z, ph: r() * 6, s: 0.9 + r() * 0.4, i };
    });
  }, []);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const mat = useMemo(makeFlamePointsMaterial, []);
  useFlameScale(mat);
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(80 * 3), 3));
    g.setAttribute("aIgnite", new THREE.Float32BufferAttribute(new Float32Array(80), 1));
    g.setAttribute("aSize", new THREE.Float32BufferAttribute(new Float32Array(80).fill(0.55), 1));
    g.setAttribute("aSeed", new THREE.Float32BufferAttribute(items.map((it) => it.ph), 1));
    return g;
  }, [items]);
  const born = useRef<number[]>([]);
  const d = useMemo(() => new THREE.Object3D(), []);
  const waterY = -TANK.depth + 0.02;
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const m = mesh.current;
    if (!m) return;
    const pos = geo.attributes.position.array as Float32Array;
    const ign = geo.attributes.aIgnite.array as Float32Array;
    for (let i = 0; i < 80; i++) {
      const it = items[i];
      if (i < n && born.current[i] === undefined) born.current[i] = i < 18 ? -10 : t;
      const alive = i < n;
      const age = alive ? t - born.current[i] : 0;
      const drift = Math.min(1, age / 4);
      const x = it.x + Math.sin(t * 0.2 + it.ph) * 0.4;
      const z = it.z + Math.cos(t * 0.17 + it.ph) * 0.4 + (1 - drift) * 4;
      const y = waterY + Math.sin(t * 1.3 + it.ph) * 0.03;
      d.position.set(x, alive ? y : -50, z);
      d.rotation.set(Math.sin(t + it.ph) * 0.05, it.ph, 0);
      d.scale.setScalar(1.8 * it.s);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      pos[i * 3] = x;
      pos[i * 3 + 1] = (alive ? y : -50) + 0.12;
      pos[i * 3 + 2] = z;
      ign[i] = alive ? 0 : 1e6;
    }
    m.instanceMatrix.needsUpdate = true;
    geo.attributes.position.needsUpdate = true;
    geo.attributes.aIgnite.needsUpdate = true;
    mat.uniforms.uWave.value = 10;
  });
  return (
    <>
      <instancedMesh ref={mesh} args={[agalGeometry(), clayMaterial(), 80]} frustumCulled={false} />
      <points geometry={geo} material={mat} frustumCulled={false} />
    </>
  );
}

const PETAL_COLORS = ["#fff8ec", "#fff8ec", "#fff3dc", "#d8263a", "#f4a01c", "#ffffff"];

function Shower() {
  const N = 600;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const parts = useMemo(
    () =>
      Array.from({ length: N }, () => ({
        p: new THREE.Vector3(0, -99, 0),
        v: new THREE.Vector3(),
        r: new THREE.Euler(),
        w: new THREE.Vector3(),
        life: 0,
        petal: false,
      })),
    [],
  );
  const head = useRef(0);
  const d = useMemo(() => new THREE.Object3D(), []);
  const { camera, raycaster, pointer } = useThree();
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 240), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const last = useRef(0);
  React.useLayoutEffect(() => {
    const m = mesh.current!;
    const c = new THREE.Color();
    for (let i = 0; i < N; i++) {
      const petal = i % 5 === 0;
      parts[i].petal = petal;
      m.setColorAt(i, c.set(petal ? PETAL_COLORS[3 + (i % 3)] : PETAL_COLORS[i % 3]));
    }
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [parts]);
  const lastTick = useRef(rituals.get().showerTick);
  const ndc = useMemo(() => new THREE.Vector2(), []);
  const emit = (count: number, at: THREE.Vector2 = pointer) => {
    raycaster.setFromCamera(at, camera);
    if (!raycaster.ray.intersectPlane(plane, hit)) return;
    for (let k = 0; k < count; k++) {
      const p = parts[head.current];
      head.current = (head.current + 1) % N;
      p.p.set(hit.x + (Math.random() - 0.5) * 0.4, hit.y + 1.2 + Math.random() * 0.6, hit.z + (Math.random() - 0.5) * 0.4);
      p.v.set((Math.random() - 0.5) * 2.2, Math.random() * 1.5, (Math.random() - 0.5) * 2.2 - 0.6);
      p.w.set(Math.random() * 8, Math.random() * 8, Math.random() * 8);
      p.life = 3.2;
    }
  };
  const hasActive = useRef(false);
  useFrame((_, dt) => {
    const m = mesh.current;
    if (!m) return;
    const tick = rituals.get().showerTick;
    if (tick !== lastTick.current) {
      lastTick.current = tick;
      emit(40, ndc.set((Math.random() - 0.5) * 0.6, 0.3));
      hasActive.current = true;
    }
    if (!hasActive.current) {
      m.visible = false;
      return;
    }
    m.visible = true;
    let aliveAny = false;
    for (let i = 0; i < N; i++) {
      const p = parts[i];
      if (p.life > 0) {
        aliveAny = true;
        p.life -= dt;
        const drag = p.petal ? 2.2 : 0.4;
        p.v.y -= 9.8 * dt * (p.petal ? 0.35 : 1);
        p.v.multiplyScalar(1 - drag * dt * 0.5);
        p.p.addScaledVector(p.v, dt);
        p.r.x += p.w.x * dt;
        p.r.y += p.w.y * dt;
        if (p.p.y < 0.55 && Math.abs(p.p.x) < 2.5 && Math.abs(p.p.z + 246) < 2.3) {
          p.p.y = 0.55;
          p.v.set(0, 0, 0);
          p.w.set(0, 0, 0);
        }
        if (p.p.y < -TANK.depth) p.life = 0;
      }
      d.position.copy(p.life > 0 ? p.p : _hidden);
      d.rotation.copy(p.r);
      if (p.petal) d.scale.set(0.09, 0.012, 0.06);
      else d.scale.set(0.022, 0.018, 0.05);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
    hasActive.current = aliveAny;
  });
  return (
    <>
      <instancedMesh ref={mesh} args={[undefined, undefined, N]} frustumCulled={false}>
        <sphereGeometry args={[1, 6, 4]} />
        <meshStandardMaterial roughness={0.6} emissive="#2a1a10" />
      </instancedMesh>
      {/* Gesture surface across the whole view */}
      <mesh
        position={[0, 4, -250]}
        onPointerDown={() => {
          if (journey.get().index !== I_BLESSINGS) return;
          emit(26);
          hasActive.current = true;
          shower();
          templeAudio.rice();
        }}
        onPointerMove={(e) => {
          if (journey.get().index !== I_BLESSINGS || e.buttons === 0) return;
          const now = performance.now();
          if (now - last.current < 70) return;
          last.current = now;
          emit(10);
          hasActive.current = true;
          shower();
          templeAudio.rice();
        }}
      >
        <planeGeometry args={[80, 40]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </>
  );
}
const _hidden = new THREE.Vector3(0, -200, 0);

export function TempleTank() {
  const stone = useMemo(() => {
    const t = tileTexture("grey").clone();
    t.repeat.set(4, 2);
    t.needsUpdate = true;
    return t;
  }, []);
  const coping = useMemo(() => new THREE.MeshStandardMaterial({ map: stone, color: "#dfd2be", roughness: 0.82 }), [stone]);
  const w = TANK.x * 2;
  const d = TANK.z0 - TANK.z1;
  const cz = (TANK.z0 + TANK.z1) / 2;
  useFrame(({ clock }) => {
    waterMaterial().uniforms.uTime.value = clock.elapsedTime;
  });
  return (
    <group>
      {/* Coping around the tank */}
      <mesh position={[0, 0.01, TANK.z0 + 0.5]} material={coping} receiveShadow>
        <boxGeometry args={[w + 2, 0.06, 1]} />
      </mesh>
      <mesh position={[0, 0.01, TANK.z1 - 0.5]} material={coping} receiveShadow>
        <boxGeometry args={[w + 2, 0.06, 1]} />
      </mesh>
      <TankSteps />
      <mesh position={[0, -TANK.depth + 0.01, cz]} rotation={[-Math.PI / 2, 0, 0]} material={waterMaterial()}>
        <planeGeometry args={[w - 1, d - 1]} />
      </mesh>
      <React.Suspense fallback={null}>
        <BlessingShrine />
      </React.Suspense>
      <FloatingLamps />
      <Shower />
      {[-1, 1].map((s) => (
        <Kuthuvilakku key={s} position={[s * 9.5, 0, -229.2]} scale={1.7} flameSize={0.12} />
      ))}
      {/* Pushkarni corner Deepmals */}
      <Deepmal position={[-13.5, 0, -228.5]} scale={0.72} />
      <Deepmal position={[13.5, 0, -228.5]} scale={0.72} />
    </group>
  );
}

/* ---------- A thousand lamps ---------- */

const FIRST_LAMP = new THREE.Vector3(0, 0, -268.5);

export function ThousandLamps() {
  const items = useMemo(() => {
    const out: THREE.Vector3[] = [FIRST_LAMP.clone()];
    const blocked = (x: number, z: number) =>
      (Math.abs(x) < 2.2) ||
      (z < TANK.z0 + 0.6 && z > TANK.z1 - 0.6 && Math.abs(x) < TANK.x + 0.6) ||
      (Math.abs(x) < 3.2 && Math.abs(z + 160) < 3.2) ||
      (x > -7 && x < 0 && Math.abs(z + 186) < 3.6) ||
      (Math.abs(x) < 3.6 && Math.abs(z + 200.3) < 2.6) ||
      (Math.abs(x) < 5.6 && z < -213 && z > -219.5) ||
      (Math.abs(x) < 1.6 && Math.abs(z + 178) < 1.6) ||
      (Math.abs(x) > 11.2);
    for (let z = -118; z > -274; z -= 1.6)
      for (let x = -10.6; x <= 10.6; x += 1.5) {
        const jx = x + Math.sin(z * 3.1) * 0.15;
        if (!blocked(jx, z)) out.push(new THREE.Vector3(jx, 0.02, z));
      }
    // Lamps around the tank's coping and on the colonnade plinths.
    for (let x = -TANK.x; x <= TANK.x; x += 1.2) {
      out.push(new THREE.Vector3(x, 0.05, TANK.z0 + 0.5));
      out.push(new THREE.Vector3(x, 0.05, TANK.z1 - 0.5));
    }
    for (let z = -116; z > -274; z -= 1.3) for (const x of [-11.75, 11.75]) out.push(new THREE.Vector3(x, 0.38, z));
    return out;
  }, []);
  const count = items.length;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const mat = useMemo(makeFlamePointsMaterial, []);
  useFlameScale(mat);
  const speed = 26;
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const ign = new Float32Array(count);
    const size = new Float32Array(count);
    const seed = new Float32Array(count);
    items.forEach((p, i) => {
      pos.set([p.x, p.y + 0.12, p.z], i * 3);
      ign[i] = i === 0 ? 0 : 0.6 + p.distanceTo(FIRST_LAMP) / speed;
      size[i] = i === 0 ? 1.1 : 0.5;
      seed[i] = Math.random() * 10;
    });
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("aIgnite", new THREE.Float32BufferAttribute(ign, 1));
    g.setAttribute("aSize", new THREE.Float32BufferAttribute(size, 1));
    g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
    return g;
  }, [items, count]);
  const maxIgnite = useMemo(() => Math.max(...(geo.attributes.aIgnite.array as Float32Array)), [geo]);
  React.useLayoutEffect(() => {
    const m = mesh.current!;
    const d = new THREE.Object3D();
    items.forEach((p, i) => {
      d.position.copy(p);
      d.rotation.set(0, (i * 1.7) % 6.28, 0);
      d.scale.setScalar(i === 0 ? 3 : 1.5);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
    m.computeBoundingSphere();
  }, [items]);
  const glow = useRef<THREE.PointLight>(null);
  const enteredAt = useRef<number | null>(null);
  useFrame(({ clock }) => {
    const s = journey.get();
    const r = rituals.get();
    const now = performance.now() / 1000;
    if (s.index === I_FINALE) {
      enteredAt.current ??= clock.elapsedTime;
      const p = chapterProgress(I_FINALE);
      if (r.waveStart < 0 && (p > 0.5 || clock.elapsedTime - enteredAt.current > 9)) rituals.set({ waveStart: now });
    } else enteredAt.current = null;
    const wave = r.waveStart < 0 ? 0.0001 : now - r.waveStart;
    // The first lamp waits, unlit-but-ready, until the guest lights it.
    mat.uniforms.uWave.value = r.waveStart < 0 ? -1 : wave;
    if (r.waveStart >= 0 && !r.waveDone && wave > maxIgnite + 0.6) rituals.set({ waveDone: true });
    if (glow.current) glow.current.intensity = r.waveStart < 0 ? 0 : Math.min(1, wave / maxIgnite) * 12;
  });
  return (
    <group>
      <instancedMesh ref={mesh} args={[agalGeometry(), clayMaterial(), count]} receiveShadow />
      <points geometry={geo} material={mat} frustumCulled={false} />
      <pointLight ref={glow} position={[0, 6, -230]} intensity={0} distance={60} decay={1} color="#ffa24a" />
      {/* The first lamp is a big tap target */}
      <mesh
        position={[FIRST_LAMP.x, 0.4, FIRST_LAMP.z]}
        onPointerDown={(e) => {
          e.stopPropagation();
          if (rituals.get().waveStart < 0) {
            rituals.set({ waveStart: performance.now() / 1000 });
            templeAudio.spark();
          }
        }}
      >
        <sphereGeometry args={[1.2, 8, 6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

