"use client";

import React, { useMemo, useRef } from "react";
import { ThreeEvent, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Gopuram } from "../Gopuram";
import { agalGeometry, brassMaterial, clayMaterial, Deepmal, Flame, goldMaterial, once, Petals, scatter, Trees, TulsiVrindavan } from "../props";
import { earthTexture, rangoliTexture, stoneTexture, stripeTexture, tileTexture, woodTexture } from "../textures";
import { chapterProgress, journey } from "@/lib/journey";
import { chapterIndex } from "@/lib/chapters";
import { rituals } from "@/lib/rituals";
import { templeAudio } from "@/lib/audio";

const I_GOPURAM = chapterIndex("gopuram");
const I_THRESHOLD = chapterIndex("threshold");

/* ---------- Striped compound wall ---------- */

export function StripedWall({
  from,
  to,
  z,
  height = 4.6,
  axis = "x",
}: {
  from: number;
  to: number;
  z: number;
  height?: number;
  axis?: "x" | "z";
}) {
  const len = Math.abs(to - from);
  const mid = (from + to) / 2;
  const tex = useMemo(() => {
    const t = stripeTexture().clone();
    t.repeat.set(len / 3.2, 1);
    t.needsUpdate = true;
    return t;
  }, [len]);
  const pos: [number, number, number] = axis === "x" ? [mid, 0, z] : [z, 0, mid];
  const rot: [number, number, number] = axis === "x" ? [0, 0, 0] : [0, Math.PI / 2, 0];
  return (
    <group position={pos} rotation={rot}>
      <mesh position={[0, height / 2 + 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[len, height, 1.0]} />
        <meshStandardMaterial map={tex} roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.25, 0]} receiveShadow>
        <boxGeometry args={[len, 0.5, 1.3]} />
        <meshStandardMaterial color="#e0d0b8" roughness={0.9} />
      </mesh>
      <mesh position={[0, height + 0.62, 0]} castShadow>
        <boxGeometry args={[len, 0.25, 1.25]} />
        <meshStandardMaterial color="#f6ebda" roughness={0.85} />
      </mesh>
    </group>
  );
}

/** A small Peshwa Chhatri / Mandap pavilion beside the main Mahadwar. */
export function Vimana(props: React.ComponentProps<"group">) {
  return (
    <group {...props}>
      <mesh position={[0, 2.3, 0]} castShadow>
        <boxGeometry args={[4, 4.6, 4]} />
        <meshStandardMaterial map={stoneTexture("sand")} color="#efe2cd" roughness={0.85} />
      </mesh>
      <mesh position={[0, 4.9, 0]} castShadow>
        <boxGeometry args={[4.7, 0.45, 4.7]} />
        <meshStandardMaterial color="#f2cfa6" roughness={0.8} />
      </mesh>
      <mesh position={[0, 5.1, 0]} castShadow>
        <sphereGeometry args={[1.85, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#faf0de" roughness={0.75} />
      </mesh>
      <mesh position={[0, 7.2, 0]} material={goldMaterial()}>
        <coneGeometry args={[0.3, 0.9, 10]} />
      </mesh>
    </group>
  );
}

/* ---------- Forecourt in front of the Mahadwar ---------- */

export function Plaza() {
  const trees = useMemo(
    () => [
      ...scatter(11, 10, { x: [-34, -9], z: [-34, 8] }, [1.1, 1.6], (x, z) => Math.abs(x) < 9.5 && z > -36),
      ...scatter(12, 10, { x: [9, 34], z: [-34, 8] }, [1.1, 1.6], (x, z) => Math.abs(x) < 9.5 && z > -36),
      ...scatter(21, 22, { x: [-80, 80], z: [-110, -44] }, [1.4, 2.4], (x) => Math.abs(x) < 9.5),
      ...scatter(22, 8, { x: [-70, -30], z: [-40, 10] }, [1.2, 2], undefined),
      ...scatter(23, 8, { x: [30, 70], z: [-40, 10] }, [1.2, 2], undefined),
    ],
    [],
  );
  const shrubs = useMemo(
    () => [
      ...scatter(31, 10, { x: [-7, -3.2], z: [-30, 6] }, [0.35, 0.55]),
      ...scatter(32, 10, { x: [3.2, 7], z: [-30, 6] }, [0.35, 0.55]),
    ],
    [],
  );
  const petalsOn = useRef(true);
  useFrame(() => {
    const u = journey.get().u;
    petalsOn.current = u > 0.6 && u < I_GOPURAM + 2.2;
  });
  const ground = useMemo(() => earthTexture(), []);
  const path = useMemo(() => {
    const t = tileTexture("warm").clone();
    t.repeat.set(2, 24);
    t.needsUpdate = true;
    return t;
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -60]} receiveShadow>
        <planeGeometry args={[600, 600]} />
        <meshStandardMaterial map={ground} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.03, -5]} receiveShadow>
        <boxGeometry args={[4.8, 0.06, 60]} />
        <meshStandardMaterial map={path} roughness={0.9} />
      </mesh>
      <Gopuram position={[0, 0, -40]} doorsOpen={1} />
      {/* Iconic Maharashtrian Deepmals flanking the Mahadwar */}
      <Deepmal position={[-6.4, 0, -31.5]} scale={0.95} />
      <Deepmal position={[6.4, 0, -31.5]} scale={0.95} />
      <Vimana position={[11.5, 0, -47]} scale={0.95} />
      <Gopuram position={[-30, 0, -95]} scale={0.42} shadows={false} />
      <StripedWall from={8.6} to={90} z={-40} />
      <StripedWall from={-90} to={-8.6} z={-40} />
      <Trees items={trees} flowers />
      <Trees items={shrubs} flowers trunk={false} />
      <Petals
        count={220}
        area={[34, 26, 40]}
        center={[0, 0, -12]}
        colors={["#f5a623", "#f7c848", "#e87a6e", "#fff8ec"]}
        activeRef={petalsOn}
        speed={0.8}
      />
    </group>
  );
}

/* ---------- The threshold: Sanskar Bharti rangoli, Tulsi Vrindavans, bells and Sabhamandap doors ---------- */

const kolamCurve = once(() => {
  // Eight-petal Sanskar Bharti lotus trace superimposed over the painted rangoli mandala.
  class RangoliCurve extends THREE.Curve<THREE.Vector3> {
    constructor() {
      super();
    }
    getPoint(t: number, target = new THREE.Vector3()) {
      const a = t * Math.PI * 2;
      const r = 1.65 + 0.58 * Math.cos(8 * a) + 0.16 * Math.cos(4 * a);
      return target.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    }
  }
  return new RangoliCurve();
});

const kolamDots = once(() => {
  // Concentric dot rings around the Sanskar Bharti Rangoli.
  const pts: { x: number; z: number; c: string }[] = [];
  const palette = ["#ffffff", "#ffd048", "#f47892", "#ff9636"];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    pts.push({ x: Math.cos(a) * 2.58, z: Math.sin(a) * 2.58, c: palette[i % palette.length] });
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    pts.push({ x: Math.cos(a) * 0.92, z: Math.sin(a) * 0.92, c: i % 2 === 0 ? "#ffffff" : "#ffd048" });
  }
  return pts;
});

const riceMaterial = once(
  () => new THREE.MeshStandardMaterial({ color: "#f8f4ea", roughness: 0.76, emissive: "#fffbf0", emissiveIntensity: 0.06 }),
);
const dotBaseMaterial = once(
  () => new THREE.MeshStandardMaterial({ roughness: 0.74, emissive: "#fff4d8", emissiveIntensity: 0.04 }),
);

function Kolam() {
  const tube = useMemo(() => new THREE.TubeGeometry(kolamCurve(), 720, 0.044, 6, true), []);
  const total = tube.index!.count;
  const dots = useRef<THREE.InstancedMesh>(null);
  const mandalaMat = useRef<THREE.MeshStandardMaterial>(null);
  const mandalaTex = useMemo(() => rangoliTexture(), []);
  const reveal = useRef(0.35);
  React.useLayoutEffect(() => {
    const m = dots.current;
    if (!m) return;
    const d = new THREE.Object3D();
    const col = new THREE.Color();
    kolamDots().forEach(({ x, z, c }, i) => {
      d.position.set(x, 0, z);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, col.set(c));
    });
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, []);
  useFrame((_, dt) => {
    const p = chapterProgress(I_THRESHOLD);
    const scroll = Math.min(1, 0.35 + p * 0.9);
    const target = Math.max(scroll, rituals.get().kolamTrace);
    reveal.current += (target - reveal.current) * Math.min(1, dt * 3.5);
    tube.setDrawRange(0, Math.floor((reveal.current * total) / 3) * 3);
    if (mandalaMat.current) mandalaMat.current.opacity = 0.45 + reveal.current * 0.55;
  });
  return (
    <group position={[0, 0.072, -55.2]}>
      {/* Full Sanskar Bharti colored Rangoli mandala */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
        <circleGeometry args={[2.72, 64]} />
        <meshStandardMaterial
          ref={mandalaMat}
          map={mandalaTex}
          transparent
          depthWrite={false}
          roughness={0.82}
          emissive="#fff8ee"
          emissiveMap={mandalaTex}
          emissiveIntensity={0.04}
        />
      </mesh>
      {/* Interactive 3D raised rice-flour lotus line */}
      <mesh geometry={tube} material={riceMaterial()} position={[0, 0.006, 0]} scale={[1, 0.28, 1]} receiveShadow />
      {/* Colored gulal & haldi perimeter dots */}
      <instancedMesh ref={dots} args={[undefined, dotBaseMaterial(), 40]}>
        <cylinderGeometry args={[0.07, 0.07, 0.024, 12]} />
      </instancedMesh>
      {/* Center lit clay Panati Diya */}
      <group position={[0, 0.01, 0]} scale={1.75}>
        <mesh geometry={agalGeometry()} material={clayMaterial()} castShadow />
        <Flame position={[0, 0.07, 0.03]} size={0.095} seed={7} />
      </group>
    </group>
  );
}

function Lion({ flip = 1, ...props }: { flip?: number } & React.ComponentProps<"group">) {
  const stone = useMemo(() => new THREE.MeshStandardMaterial({ map: stoneTexture("granite"), color: "#9a9a8e", roughness: 0.95 }), []);
  return (
    <group {...props}>
      <mesh position={[0, 0.7, 0]} material={stone} castShadow receiveShadow>
        <boxGeometry args={[2.1, 1.4, 2.0]} />
      </mesh>
      <mesh position={[0, 1.45, 0]} castShadow>
        <boxGeometry args={[2.3, 0.15, 2.2]} />
        <meshStandardMaterial map={stoneTexture("sand")} color="#efe0c2" />
      </mesh>
      <group position={[0, 1.52, 0]} scale={0.95}>
        <mesh position={[0, 0.55, -0.2]} rotation={[0.25, 0, 0]} material={stone} castShadow>
          <capsuleGeometry args={[0.48, 0.6, 6, 12]} />
        </mesh>
        <mesh position={[0, 1.35, 0.2]} material={stone} castShadow>
          <sphereGeometry args={[0.6, 14, 12]} />
        </mesh>
        <mesh position={[0, 1.3, 0.62]} material={stone} castShadow>
          <boxGeometry args={[0.5, 0.42, 0.4]} />
        </mesh>
        {[-0.28, 0.28].map((x) => (
          <mesh key={x} position={[x, 0.45, 0.45]} material={stone} castShadow>
            <cylinderGeometry args={[0.13, 0.16, 0.9, 8]} />
          </mesh>
        ))}
        {[-0.42, 0.42].map((x) => (
          <mesh key={`h${x}`} position={[x, 0.3, -0.45]} material={stone} castShadow>
            <sphereGeometry args={[0.34, 10, 8]} />
          </mesh>
        ))}
        <mesh position={[0.45 * flip, 1.9, 0.1]} castShadow>
          <sphereGeometry args={[0.22, 8, 8]} />
          <meshStandardMaterial color="#6f8d4a" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}

const bellGeometry = once(() => {
  const pts = [
    [0, 0.42], [0.05, 0.42], [0.08, 0.38], [0.1, 0.3], [0.13, 0.18], [0.18, 0.06], [0.22, 0.0], [0.2, -0.02], [0.0, 0.0],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 20);
});

function Bell({ position, note }: { position: [number, number, number]; note: number }) {
  const g = useRef<THREE.Group>(null);
  const swing = useRef({ a: 0, v: 0 });
  const hit = (strength: number) => {
    swing.current.v += strength;
    templeAudio.bell(note);
  };
  useFrame((_, dt) => {
    const s = swing.current;
    s.v += -s.a * 28 * dt - s.v * 1.6 * dt;
    s.a += s.v * dt;
    if (g.current) g.current.rotation.z = s.a;
  });
  return (
    <group ref={g} position={position}>
      <mesh position={[0, -0.5, 0]} material={brassMaterial()}>
        <cylinderGeometry args={[0.012, 0.012, 1.0, 4]} />
      </mesh>
      <mesh
        geometry={bellGeometry()}
        material={brassMaterial()}
        position={[0, -1.42, 0]}
        scale={1.25}
        castShadow
        onPointerDown={(e) => {
          e.stopPropagation();
          hit(2.2);
        }}
        onPointerOver={() => hit(1.1)}
      />
    </group>
  );
}

export function Threshold() {
  const leftDoor = useRef<THREE.Group>(null);
  const rightDoor = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const lastHit = useRef<THREE.Vector3 | null>(null);
  const floorTex = useMemo(() => {
    const t = tileTexture("warm").clone();
    t.repeat.set(3.5, 4.5);
    t.needsUpdate = true;
    return t;
  }, []);
  const wallTex = useMemo(() => {
    const t = stoneTexture("granite").clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(6, 3);
    t.needsUpdate = true;
    return t;
  }, []);
  const doorMat = useMemo(() => new THREE.MeshStandardMaterial({ map: woodTexture("red"), roughness: 0.55 }), []);

  useFrame((_, dt) => {
    const p = chapterProgress(I_THRESHOLD);
    const open = THREE.MathUtils.smoothstep(p, 0.55, 1.0);
    if (leftDoor.current) leftDoor.current.rotation.y = THREE.MathUtils.damp(leftDoor.current.rotation.y, -open * 1.5, 4, dt);
    if (rightDoor.current) rightDoor.current.rotation.y = THREE.MathUtils.damp(rightDoor.current.rotation.y, open * 1.5, 4, dt);
  });

  const onMove = (e: ThreeEvent<PointerEvent>) => {
    const pt = e.point;
    if (light.current) light.current.position.set(pt.x, 1.3, pt.z);
    const inKolam = Math.abs(pt.x) < 2.4 && Math.abs(pt.z + 55.2) < 2.4;
    if (inKolam && lastHit.current) {
      const dist = pt.distanceTo(lastHit.current);
      const r = rituals.get();
      if (r.kolamTrace < 1 && dist < 1) {
        const base = Math.max(r.kolamTrace, Math.min(1, 0.12 + chapterProgress(I_THRESHOLD) * 1.15));
        rituals.set({ kolamTrace: Math.min(1, base + dist * 0.035) });
      }
    }
    lastHit.current = pt.clone();
  };

  return (
    <group>
      {/* Paved forecourt */}
      <mesh position={[0, 0.03, -54]} receiveShadow onPointerMove={onMove}
        onPointerDown={(e) => {
          if (Math.abs(e.point.x) < 2.6 && Math.abs(e.point.z + 55.2) < 2.6) {
            const r = rituals.get();
            const base = Math.max(r.kolamTrace, Math.min(1, 0.12 + chapterProgress(I_THRESHOLD) * 1.15));
            rituals.set({ kolamTrace: Math.min(1, base + 0.1) });
            templeAudio.chime(Math.floor(base * 7));
          }
        }}
      >
        <boxGeometry args={[14, 0.06, 18.4]} />
        <meshStandardMaterial map={floorTex} roughness={0.9} />
      </mesh>
      <Kolam />
      <pointLight ref={light} position={[0, 1.3, -55]} intensity={3.2} distance={6} decay={2} color="#ffcf8a" />
      <TulsiVrindavan position={[-4.2, 0, -61.2]} scale={1.3} />
      <TulsiVrindavan position={[4.2, 0, -61.2]} scale={1.3} />
      {/* Steps */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.09 * (i + 1), -62.3 - i * 0.8]} receiveShadow castShadow>
          <boxGeometry args={[6.4 - i * 0.2, 0.18 * (i + 1), 0.8]} />
          <meshStandardMaterial map={stoneTexture("granite")} color="#a89584" roughness={0.95} />
        </mesh>
      ))}
      {/* Hall façade with doorway */}
      <group position={[0, 0, -64.6]}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * (1.8 + 3.7), 4.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[7.4, 8.6, 0.9]} />
            <meshStandardMaterial map={wallTex} roughness={0.95} />
          </mesh>
        ))}
        <mesh position={[0, 0.54 + 5 + (8.6 - 5.54) / 2, 0]} castShadow>
          <boxGeometry args={[3.6, 8.6 - 5.54, 0.9]} />
          <meshStandardMaterial map={wallTex} roughness={0.95} />
        </mesh>
        <mesh position={[0, 8.85, 0]} castShadow>
          <boxGeometry args={[18, 0.5, 1.3]} />
          <meshStandardMaterial color="#dfd0b8" roughness={0.85} />
        </mesh>
        {/* Brass door frame */}
        <mesh position={[0, 5.62, 0.48]} material={brassMaterial()}>
          <boxGeometry args={[3.9, 0.16, 0.12]} />
        </mesh>
        {/* Mango-leaf & marigold toran draped above the doorway */}
        <group position={[0, 5.42, 0.56]}>
          {Array.from({ length: 13 }, (_, i) => {
            const x = -1.68 + i * 0.28;
            const sag = Math.cos((i - 6) * 0.22) * -0.14;
            return (
              <group key={i} position={[x, sag, 0]}>
                <mesh position={[0, -0.14, 0]} rotation={[0, 0, Math.PI]}>
                  <coneGeometry args={[0.08, 0.26, 4]} />
                  <meshStandardMaterial color={i % 2 === 0 ? "#689f48" : "#7cb356"} roughness={0.75} />
                </mesh>
                <mesh position={[0, 0.04, 0.02]}>
                  <icosahedronGeometry args={[0.09, 1]} />
                  <meshStandardMaterial color={i % 2 === 0 ? "#f5a623" : "#f8c448"} roughness={0.65} flatShading />
                </mesh>
              </group>
            );
          })}
        </group>
        {[-1, 1].map((s) => (
          <mesh key={`f${s}`} position={[s * 1.88, 3.05, 0.48]} material={brassMaterial()}>
            <boxGeometry args={[0.16, 5.1, 0.12]} />
          </mesh>
        ))}
        {/* Door leaves */}
        <group ref={leftDoor} position={[-1.8, 0.54, 0.1]}>
          <mesh position={[0.9, 2.5, 0]} material={doorMat} castShadow>
            <boxGeometry args={[1.8, 5, 0.16]} />
          </mesh>
          {[0.9, 2.1, 3.3, 4.4].map((y) => (
            <mesh key={y} position={[0.9, y, 0.1]} material={brassMaterial()}>
              <boxGeometry args={[1.7, 0.06, 0.04]} />
            </mesh>
          ))}
        </group>
        <group ref={rightDoor} position={[1.8, 0.54, 0.1]}>
          <mesh position={[-0.9, 2.5, 0]} material={doorMat} castShadow>
            <boxGeometry args={[1.8, 5, 0.16]} />
          </mesh>
          {[0.9, 2.1, 3.3, 4.4].map((y) => (
            <mesh key={y} position={[-0.9, y, 0.1]} material={brassMaterial()}>
              <boxGeometry args={[1.7, 0.06, 0.04]} />
            </mesh>
          ))}
        </group>
        <Bell position={[-2.5, 6.2, 0.7]} note={1} />
        <Bell position={[2.5, 6.2, 0.7]} note={1.19} />
      </group>
      {/* Hall exterior mass */}
      <mesh position={[-9.4, 4.3, -88]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 8.6, 46]} />
        <meshStandardMaterial map={wallTex} roughness={0.95} />
      </mesh>
      <mesh position={[9.4, 4.3, -88]} castShadow receiveShadow>
        <boxGeometry args={[0.8, 8.6, 46]} />
        <meshStandardMaterial map={wallTex} roughness={0.95} />
      </mesh>
    </group>
  );
}

