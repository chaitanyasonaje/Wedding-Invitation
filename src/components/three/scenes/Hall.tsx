"use client";

import React, { useMemo, useRef } from "react";
import { ThreeEvent, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import * as THREE from "three";
import { brassMaterial, Flame, goldMaterial, MehrabRow, once, PillarRow } from "../props";
import {
  canvasTexture,
  ceilingTexture,
  familyScrollTexture,
  jaliTexture,
  olaiLeafTexture,
  rng,
  stoneTexture,
  tileTexture,
  woodTexture,
} from "../textures";
import { chapterProgress, journey } from "@/lib/journey";
import { chapterIndex } from "@/lib/chapters";
import { rituals } from "@/lib/rituals";
import { FAMILIES, OLAI_LEAVES } from "@/data/wedding";
import { templeAudio } from "@/lib/audio";

const I_HALL = chapterIndex("hall");
const I_OLAI = chapterIndex("olai");
const I_FAMILIES = chapterIndex("families");

const FLOOR_Y = 0.54;
const PILLAR_Z = [-69, -75.5, -82, -88.5, -95];
const HALL_W = 8.6;

const shaftTexture = once(() =>
  canvasTexture("shaft", 64, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "rgba(255,236,200,0.9)");
    g.addColorStop(0.6, "rgba(255,220,170,0.35)");
    g.addColorStop(1, "rgba(255,210,160,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const s = ctx.createLinearGradient(0, 0, w, 0);
    s.addColorStop(0, "rgba(0,0,0,1)");
    s.addColorStop(0.25, "rgba(0,0,0,0)");
    s.addColorStop(0.75, "rgba(0,0,0,0)");
    s.addColorStop(1, "rgba(0,0,0,1)");
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = s;
    ctx.fillRect(0, 0, w, h);
  }),
);

function LightShaft({ from, to, width }: { from: THREE.Vector3; to: THREE.Vector3; width: number }) {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(width, from.distanceTo(to));
    g.translate(0, -from.distanceTo(to) / 2, 0);
    return g;
  }, [from, to, width]);
  const ref = useRef<THREE.Mesh>(null);
  React.useLayoutEffect(() => {
    const m = ref.current!;
    m.position.copy(from);
    const dir = to.clone().sub(from).normalize();
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
    m.rotateY(Math.PI / 2);
  }, [from, to]);
  return (
    <mesh ref={ref} geometry={geo}>
      <meshBasicMaterial
        map={shaftTexture()}
        transparent
        opacity={0.16}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        side={THREE.DoubleSide}
        toneMapped={false}
        fog={false}
      />
    </mesh>
  );
}

function AisleLamps() {
  // Lamps along the inner pillars light one by one as the guest walks in.
  const items = useMemo(
    () =>
      PILLAR_Z.flatMap((z, i) => [
        { p: [-2.55, 0, z] as [number, number, number], at: i * 0.12 },
        { p: [2.55, 0, z] as [number, number, number], at: i * 0.12 + 0.05 },
      ]),
    [],
  );
  const ons = useRef(items.map(() => 0));
  const refs = useMemo(() => items.map(() => ({ current: 0 })), [items]);
  useFrame((_, dt) => {
    const u = journey.get().u;
    const p = u >= I_HALL + 1 ? 1 : chapterProgress(I_HALL);
    items.forEach((it, i) => {
      const target = p >= it.at || u < I_HALL - 0.5 ? 1 : 0;
      ons.current[i] = THREE.MathUtils.damp(ons.current[i], target, 5, dt);
      refs[i].current = ons.current[i];
    });
  });
  return (
    <>
      {items.map((it, i) => (
        <group key={i} position={it.p}>
          <mesh material={brassMaterial()} position={[0, 0.5, 0]}>
            <cylinderGeometry args={[0.04, 0.12, 1.0, 10]} />
          </mesh>
          <mesh material={brassMaterial()} position={[0, 1.02, 0]}>
            <cylinderGeometry args={[0.16, 0.06, 0.08, 14]} />
          </mesh>
          <Flame position={[0, 1.07, 0]} size={0.09} seed={i * 1.3} onRef={refs[i]} />
        </group>
      ))}
    </>
  );
}

function PointerGlow() {
  const light = useRef<THREE.PointLight>(null);
  const { camera, pointer } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    if (!light.current) return;
    v.set(pointer.x, pointer.y, 0.5).unproject(camera).sub(camera.position).normalize();
    light.current.position.copy(camera.position).addScaledVector(v, 5);
  });
  return <pointLight ref={light} intensity={2.2} distance={6.5} decay={1.8} color="#ffcf88" />;
}

function GaneshShrine(props: React.ComponentProps<"group">) {
  const tex = useLoader(THREE.TextureLoader, "/images/temple/ganesh-ji.jpg");
  tex.colorSpace = THREE.SRGBColorSpace;
  const sand = useMemo(() => new THREE.MeshStandardMaterial({ map: stoneTexture("sand"), color: "#efe2cd", roughness: 0.8 }), []);
  const marigolds = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i < 11; i++) {
      const t = (i / 10) * Math.PI;
      pts.push([Math.cos(t) * 1.12, 3.35 + Math.sin(t) * 0.45, 0.22]);
    }
    return pts;
  }, []);
  return (
    <group {...props}>
      {/* Dressed cream-sandstone Garbhagriha altar */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.75, 0.84, 1.55]} />
        <meshStandardMaterial map={stoneTexture("sand")} color="#e6d4ba" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.92, 0]} material={sand} receiveShadow>
        <boxGeometry args={[2.35, 0.16, 1.18]} />
      </mesh>
      {/* Ornate golden Makhar shrine arch housing Shree Ganesh Ji */}
      <group position={[0, 1.0, -0.08]}>
        <mesh position={[0, 1.55, -0.05]} material={goldMaterial()} castShadow>
          <boxGeometry args={[2.42, 3.16, 0.12]} />
        </mesh>
        <mesh position={[0, 1.55, 0.02]}>
          <planeGeometry args={[2.16, 2.88]} />
          <meshStandardMaterial map={tex} emissive="#ffe2b0" emissiveMap={tex} emissiveIntensity={0.06} roughness={0.78} />
        </mesh>
        {/* Flanking brass pillars & Kalash crown */}
        {[-1.18, 1.18].map((x) => (
          <mesh key={x} position={[x, 1.55, 0.08]} material={brassMaterial()} castShadow>
            <cylinderGeometry args={[0.075, 0.095, 3.16, 12]} />
          </mesh>
        ))}
        <mesh position={[0, 3.22, 0.06]} material={goldMaterial()} castShadow>
          <boxGeometry args={[2.62, 0.18, 0.24]} />
        </mesh>
        <mesh position={[0, 3.48, 0.06]} material={goldMaterial()}>
          <coneGeometry args={[0.18, 0.44, 12]} />
        </mesh>
      </group>
      {/* Marigold garland crowning the Makhar arch */}
      {marigolds.map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <icosahedronGeometry args={[0.085, 1]} />
          <meshStandardMaterial color={i % 2 === 0 ? "#f5a623" : "#f8c848"} roughness={0.65} flatShading />
        </mesh>
      ))}
      {/* Brass modak offering plate on the altar step */}
      <mesh position={[0, 1.02, 0.36]} material={brassMaterial()}>
        <cylinderGeometry args={[0.26, 0.2, 0.05, 16]} />
      </mesh>
      <pointLight position={[0, 2.6, 2.2]} intensity={1.4} distance={7} decay={2} color="#ffd08c" />
    </group>
  );
}

function SabhamandapMurals() {
  const tex = useLoader(THREE.TextureLoader, "/images/temple/sabhamandap-mural.jpg");
  tex.colorSpace = THREE.SRGBColorSpace;
  return (
    <>
      {[-72.2, -78.7, -85.2, -91.7].map((z) =>
        [-1, 1].map((s) => (
          <group key={`m${z}${s}`} position={[s * (HALL_W - 0.05), FLOOR_Y + 1.65, z]} rotation={[0, -s * (Math.PI / 2), 0]}>
            <mesh position={[0, 0, -0.02]} material={brassMaterial()}>
              <boxGeometry args={[2.76, 1.96, 0.04]} />
            </mesh>
            <mesh position={[0, 0, 0.01]}>
              <planeGeometry args={[2.6, 1.8]} />
              <meshStandardMaterial map={tex} emissive="#ffe8c4" emissiveMap={tex} emissiveIntensity={0.04} roughness={0.82} />
            </mesh>
          </group>
        )),
      )}
    </>
  );
}

/* ---------- Olai: palm-leaf invitation on a lectern ---------- */

function Lectern() {
  const leaves = useRef<(THREE.Group | null)[]>([]);
  const gesture = useRef(0);
  const wood = useMemo(() => new THREE.MeshStandardMaterial({ map: woodTexture("dark"), roughness: 0.55, color: "#8a6a55" }), []);
  const leafMats = useMemo(
    () =>
      OLAI_LEAVES.map(
        (l, i) =>
          new THREE.MeshStandardMaterial({
            map: olaiLeafTexture(i, l),
            color: "#efe2c8",
            roughness: 1.0,
            metalness: 0,
            envMapIntensity: 0.08,
          }),
      ),
    [],
  );
  const plain = useMemo(() => new THREE.MeshStandardMaterial({ color: "#9c7546", roughness: 0.96, metalness: 0, envMapIntensity: 0.1 }), []);
  const n = OLAI_LEAVES.length;
  useFrame((_, dt) => {
    const p = journey.get().u >= I_OLAI + 1 ? 1 : chapterProgress(I_OLAI);
    const turned = Math.max(p * (n - 0.2), gesture.current);
    leaves.current.forEach((g, i) => {
      if (!g) return;
      const k = THREE.MathUtils.clamp(turned - i, 0, 1);
      g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -k * Math.PI * 0.96, 6, dt);
      // Turned leaves rest just above the stack so they never intersect it.
      g.position.y = 0.06 + (n - i) * 0.012 + (k > 0.5 ? (i + 1) * 0.004 : 0);
    });
  });
  return (
    <group position={[0, FLOOR_Y, -101.2]}>
      <mesh position={[0, 0.04, 0]} material={wood} castShadow>
        <cylinderGeometry args={[0.55, 0.65, 0.08, 24]} />
      </mesh>
      <mesh position={[0, 0.55, 0]} material={wood} castShadow>
        <cylinderGeometry args={[0.1, 0.16, 1.0, 12]} />
      </mesh>
      <mesh position={[0, 0.65, 0]} material={wood}>
        <torusGeometry args={[0.14, 0.05, 8, 16]} />
      </mesh>
      <group
        position={[0, 1.15, 0]}
        rotation={[0.42, 0, 0]}
        onPointerDown={(e) => {
          e.stopPropagation();
          gesture.current = Math.min(n, Math.floor(Math.max(gesture.current, chapterProgress(I_OLAI) * (n - 0.2))) + 1);
          templeAudio.chime(Math.floor(gesture.current));
        }}
      >
        <mesh material={wood} castShadow>
          <boxGeometry args={[2.9, 0.1, 0.95]} />
        </mesh>
        <mesh position={[0, 0.06, 0.5]} material={wood}>
          <boxGeometry args={[2.9, 0.14, 0.06]} />
        </mesh>
        {OLAI_LEAVES.map((_, i) => (
          // Pivot along the leaf's far edge so it turns away from the guest.
          <group key={i} ref={(g) => { leaves.current[i] = g; }} position={[0, 0.06, -0.22]}>
            <mesh position={[0, 0, 0.22]} material={[plain, plain, leafMats[i], plain, plain, plain]} castShadow>
              <boxGeometry args={[2.6, 0.012, 0.44]} />
            </mesh>
          </group>
        ))}
        <mesh position={[-1.12, 0.1, 0]} material={brassMaterial()}>
          <cylinderGeometry args={[0.012, 0.012, 0.2, 6]} />
        </mesh>
      </group>
    </group>
  );
}

/* ---------- Family scrolls ---------- */

const SCROLL_LEN = 3.1;
const SCROLL_W = 2.2;

const finialGeo = once(() => {
  const pts = [[0, 0], [0.09, 0], [0.12, 0.06], [0.07, 0.12], [0.11, 0.2], [0.04, 0.3], [0, 0.32]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 14).rotateZ(-Math.PI / 2);
});

function Rod({ y }: { y: number }) {
  return (
    <group position={[0, y, 0.02]}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={goldMaterial()} castShadow>
        <cylinderGeometry args={[0.075, 0.075, SCROLL_W + 0.3, 16]} />
      </mesh>
      <mesh geometry={finialGeo()} material={goldMaterial()} position={[SCROLL_W / 2 + 0.15, 0, 0]} />
      <mesh geometry={finialGeo()} material={goldMaterial()} position={[-SCROLL_W / 2 - 0.15, 0, 0]} rotation={[0, Math.PI, 0]} />
    </group>
  );
}

function FamilyScroll({ index, position }: { index: 0 | 1; position: [number, number, number] }) {
  const tex = useMemo(() => {
    const t = familyScrollTexture(String(index), FAMILIES[index]).clone();
    t.needsUpdate = true;
    return t;
  }, [index]);
  const cloth = useRef<THREE.Mesh>(null);
  const bottom = useRef<THREE.Group>(null);
  const drag = useRef<{ y: number } | null>(null);
  const shown = useRef(0.05);
  useFrame((_, dt) => {
    const u = journey.get().u;
    const p = u >= I_FAMILIES + 1 ? 1 : chapterProgress(I_FAMILIES);
    const fromScroll = THREE.MathUtils.clamp((p - 0.08) / 0.6, 0, 1);
    const target = Math.max(0.04, fromScroll, rituals.get().scrollUnroll[index]);
    shown.current = THREE.MathUtils.damp(shown.current, target, 4, dt);
    const L = shown.current * SCROLL_LEN;
    if (cloth.current) {
      cloth.current.scale.y = Math.max(0.001, shown.current);
      cloth.current.position.y = -L / 2;
    }
    tex.repeat.set(1, shown.current);
    tex.offset.set(0, 1 - shown.current);
    if (bottom.current) bottom.current.position.y = -L;
  });
  const bump = (amt: number) => {
    const r = rituals.get();
    const cur = Math.max(r.scrollUnroll[index], THREE.MathUtils.clamp((chapterProgress(I_FAMILIES) - 0.08) / 0.6, 0, 1));
    const next = [...r.scrollUnroll] as [number, number];
    next[index] = Math.min(1, cur + amt);
    rituals.set({ scrollUnroll: next });
  };
  return (
    <group position={position}>
      {/* Hanging cords */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (SCROLL_W / 2 + 0.05), 1.2, 0]} material={goldMaterial()}>
          <cylinderGeometry args={[0.012, 0.012, 2.4, 4]} />
        </mesh>
      ))}
      <Rod y={0} />
      <mesh ref={cloth}>
        <planeGeometry args={[SCROLL_W, SCROLL_LEN]} />
        <meshStandardMaterial map={tex} roughness={0.78} side={THREE.DoubleSide} emissive="#ffe8c4" emissiveMap={tex} emissiveIntensity={0.03} />
      </mesh>
      <group ref={bottom}>
        <Rod y={0} />
      </group>
      {/* Generous invisible handle for drags and taps */}
      <mesh
        position={[0, -SCROLL_LEN / 2, 0.05]}
        onPointerDown={(e: ThreeEvent<PointerEvent>) => {
          e.stopPropagation();
          drag.current = { y: e.clientY };
          (e.target as Element | null)?.setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e: ThreeEvent<PointerEvent>) => {
          if (!drag.current) return;
          const dy = e.clientY - drag.current.y;
          if (dy > 0) bump(dy / 260);
          drag.current.y = e.clientY;
        }}
        onPointerUp={(e) => {
          const moved = drag.current && Math.abs(e.clientY - drag.current.y) < 3;
          if (moved) bump(0.35);
          drag.current = null;
        }}
        onPointerLeave={() => (drag.current = null)}
      >
        <planeGeometry args={[SCROLL_W + 0.4, SCROLL_LEN + 0.4]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

/* ---------- The hall ---------- */

export function PillarHall() {
  const floor = useMemo(() => {
    const t = tileTexture("dark").clone();
    t.repeat.set(4.5, 24);
    t.needsUpdate = true;
    return t;
  }, []);
  const wall = useMemo(() => {
    const t = stoneTexture("dark").clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(12, 2.5);
    t.needsUpdate = true;
    return t;
  }, []);
  const ceil = ceilingTexture();
  const pillars = useMemo(
    () =>
      PILLAR_Z.flatMap((z) => [
        [-3.3, FLOOR_Y, z] as [number, number, number],
        [3.3, FLOOR_Y, z] as [number, number, number],
        [-6.6, FLOOR_Y, z] as [number, number, number],
        [6.6, FLOOR_Y, z] as [number, number, number],
      ]),
    [],
  );
  const arches = useMemo(
    () =>
      [-72.25, -78.75, -85.25, -91.75].flatMap((z) => [
        { p: [-3.3, FLOOR_Y + 4.1, z] as [number, number, number], rotY: Math.PI / 2, scaleX: 1.48 },
        { p: [3.3, FLOOR_Y + 4.1, z] as [number, number, number], rotY: Math.PI / 2, scaleX: 1.48 },
        { p: [-6.6, FLOOR_Y + 4.1, z] as [number, number, number], rotY: Math.PI / 2, scaleX: 1.48 },
        { p: [6.6, FLOOR_Y + 4.1, z] as [number, number, number], rotY: Math.PI / 2, scaleX: 1.48 },
      ]),
    [],
  );
  const shafts = useMemo(
    () =>
      [-72.2, -78.7, -85.2, -91.7].map((z) => ({
        from: new THREE.Vector3(-HALL_W + 0.4, 5.0, z),
        to: new THREE.Vector3(-1.5, FLOOR_Y, z - 1.2),
      })),
    [],
  );
  const beamY = FLOOR_Y + 5.94;
  return (
    <group>
      <mesh position={[0, FLOOR_Y - 0.03, -88]} receiveShadow>
        <boxGeometry args={[HALL_W * 2, 0.06, 47]} />
        <meshStandardMaterial map={floor} roughness={0.55} metalness={0.05} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (HALL_W + 0.2), FLOOR_Y + 3.7, -88]} receiveShadow>
          <boxGeometry args={[0.4, 7.4, 47]} />
          <meshStandardMaterial map={wall} roughness={0.95} />
        </mesh>
      ))}
      <mesh position={[0, FLOOR_Y + 3.7, -64.4]}>
        <boxGeometry args={[HALL_W * 2, 7.4, 0.3]} />
        <meshStandardMaterial map={wall} roughness={0.95} side={THREE.BackSide} />
      </mesh>
      {/* Beams and painted ceiling */}
      {[-3.3, 3.3, -6.6, 6.6].map((x) => (
        <mesh key={x} position={[x, beamY + 0.25, -82]}>
          <boxGeometry args={[0.9, 0.5, 34]} />
          <meshStandardMaterial map={wall} color="#dcc7ad" roughness={0.85} />
        </mesh>
      ))}
      {PILLAR_Z.map((z) => (
        <mesh key={z} position={[0, beamY + 0.7, z]}>
          <boxGeometry args={[HALL_W * 2, 0.4, 0.8]} />
          <meshStandardMaterial map={wall} color="#d4bea2" roughness={0.85} />
        </mesh>
      ))}
      <mesh position={[0, beamY + 0.92, -88]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[HALL_W * 2, 47]} />
        <meshStandardMaterial map={ceil} roughness={0.85} color="#f4e6cf" />
      </mesh>
      <PillarRow positions={pillars} scale={[1, 1.1, 1]} />
      <MehrabRow items={arches} />
      {/* Jali windows, fresco murals and slanting light */}
      {[-72.2, -78.7, -85.2, -91.7].map((z) =>
        [-1, 1].map((s) => (
          <mesh key={`${z}${s}`} position={[s * (HALL_W - 0.02), FLOOR_Y + 4.2, z]} rotation={[0, -s * (Math.PI / 2), 0]}>
            <planeGeometry args={[0.7, 1.6]} />
            <meshBasicMaterial map={jaliTexture()} color={new THREE.Color(1.25, 1.1, 0.92)} toneMapped={false} />
          </mesh>
        )),
      )}
      <React.Suspense fallback={null}>
        <SabhamandapMurals />
      </React.Suspense>
      {shafts.map((s, i) => (
        <LightShaft key={i} from={s.from} to={s.to} width={1.1} />
      ))}
      <AisleLamps />
      <PointerGlow />
      <pointLight position={[0, FLOOR_Y + 4.6, -95]} intensity={1.8} distance={14} decay={1.8} color="#ffbc76" />
      <Sparkles count={160} scale={[14, 6, 40]} position={[0, FLOOR_Y + 3, -86]} size={2.2} speed={0.2} opacity={0.5} color="#ffd9a0" />

      {/* Shrine end */}
      <mesh position={[0, FLOOR_Y + 3.7, -111.6]} receiveShadow>
        <boxGeometry args={[HALL_W * 2, 7.4, 0.4]} />
        <meshStandardMaterial map={wall} color="#dfd0b8" roughness={0.88} />
      </mesh>
      <mesh position={[0, FLOOR_Y + 3.0, -111.35]}>
        <planeGeometry args={[4.6, 6]} />
        <meshStandardMaterial map={wall} color="#cdb89a" roughness={0.88} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 2.4, FLOOR_Y + 3.0, -111.3]}>
          <boxGeometry args={[0.18, 6.1, 0.1]} />
          <meshStandardMaterial color="#b98a5c" roughness={0.75} />
        </mesh>
      ))}
      <Lectern />
      <React.Suspense fallback={null}>
        <GaneshShrine position={[0, FLOOR_Y, -105.4]} />
      </React.Suspense>
      <FamilyScroll index={0} position={[-2.55, FLOOR_Y + 4.95, -107.6]} />
      <FamilyScroll index={1} position={[2.55, FLOOR_Y + 4.95, -107.6]} />
      <Flame position={[-1.3, FLOOR_Y + 0.98, -104.75]} size={0.08} seed={3} />
      <Flame position={[1.3, FLOOR_Y + 0.98, -104.75]} size={0.08} seed={5} />
    </group>
  );
}
