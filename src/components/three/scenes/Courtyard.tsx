"use client";

import React, { useMemo, useRef } from "react";
import { ThreeEvent, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Gopuram } from "../Gopuram";
import { Deepmal, Kuthuvilakku, goldMaterial, brassMaterial, MehrabRow, PillarRow, scatter, Trees, TulsiVrindavan, WICKS, once } from "../props";
import { glowTexture, medallionTexture, rng, stoneTexture, tileTexture } from "../textures";
import { StripedWall, Vimana } from "./Arrival";
import { COURT, TANK } from "./layout";
import { Clouds, cloudField, liveEnv } from "../Sky";
import { chapterProgress, journey } from "@/lib/journey";
import { chapterIndex } from "@/lib/chapters";
import { lightNextWick, lightWick, litCount, rituals } from "@/lib/rituals";
import { MUHURTHAM, STORY } from "@/data/wedding";
import { templeAudio } from "@/lib/audio";

const I_STORY = chapterIndex("story");
const I_MUHURTHAM = chapterIndex("muhurtham");


const darkPillar = once(() => {
  const m = new THREE.MeshStandardMaterial({ map: stoneTexture("dark"), color: "#e5d5be", roughness: 0.84 });
  return m;
});

function NightGlows() {
  // Small oil lamps along the colonnade plinths; they appear as the sky darkens.
  const geo = useMemo(() => {
    const pts: number[] = [];
    for (let z = COURT.z0 - 6; z > COURT.z1 + 4; z -= 2.3)
      for (const x of [-11.6, 11.6]) pts.push(x, 0.25, z);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  const mat = useMemo(
    () =>
      new THREE.PointsMaterial({
        map: glowTexture(),
        size: 0.9,
        color: new THREE.Color(2.2, 1.4, 0.6),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      }),
    [],
  );
  useFrame(() => {
    mat.opacity = Math.min(1, liveEnv.stars * 1.4);
  });
  return <points geometry={geo} material={mat} />;
}

function Dhwajastambham(props: React.ComponentProps<"group">) {
  return (
    <group {...props}>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0.2 + i * 0.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.2 - i * 0.5, 0.4, 2.2 - i * 0.5]} />
          <meshStandardMaterial map={stoneTexture("granite")} color="#a59584" />
        </mesh>
      ))}
      <mesh position={[0, 5.6, 0]} material={goldMaterial()} castShadow>
        <cylinderGeometry args={[0.14, 0.2, 9.6, 14]} />
      </mesh>
      {[3, 5, 7, 9].map((y) => (
        <mesh key={y} position={[0, y, 0]} material={goldMaterial()}>
          <torusGeometry args={[0.2, 0.04, 6, 14]} />
        </mesh>
      ))}
      <mesh position={[0, 10.3, 0]} material={goldMaterial()}>
        <boxGeometry args={[1.1, 0.14, 0.3]} />
      </mesh>
    </group>
  );
}

export function Courtyard() {
  const floor = useMemo(() => {
    const t = tileTexture("grey").clone();
    t.repeat.set(9, 82);
    t.needsUpdate = true;
    return t;
  }, []);
  const floorMat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ map: floor, roughness: 0.85 });
    // World-space UVs so every floor segment tiles seamlessly.
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace(
        "#include <uv_vertex>",
        "#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv = (modelMatrix * vec4(position, 1.0)).xz * 0.25;\n#endif",
      );
    };
    return m;
  }, [floor]);
  const wall = useMemo(() => {
    const t = stoneTexture("sand").clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(40, 2);
    t.needsUpdate = true;
    return t;
  }, []);
  const len = COURT.z0 - COURT.z1;
  const midZ = (COURT.z0 + COURT.z1) / 2;
  const pillars = useMemo(() => {
    const out: [number, number, number][] = [];
    for (let z = COURT.z0 - 4; z > COURT.z1 + 2; z -= 4.6)
      for (const x of [-12.6, 12.6, -15.8, 15.8]) out.push([x, 0, z]);
    return out;
  }, []);
  const arches = useMemo(() => {
    const out: { p: [number, number, number]; rotY: number; scaleX: number }[] = [];
    for (let z = COURT.z0 - 6.3; z > COURT.z1 + 4; z -= 4.6)
      for (const x of [-12.6, 12.6]) out.push({ p: [x, 4.0, z], rotY: Math.PI / 2, scaleX: 1.05 });
    return out;
  }, []);
  const outside = useMemo(
    () => ({
      trees: [
        ...scatter(61, 26, { x: [-60, -22], z: [-300, -110] }, [1.5, 2.6]),
        ...scatter(62, 26, { x: [22, 60], z: [-300, -110] }, [1.5, 2.6]),
        ...scatter(63, 12, { x: [-40, 40], z: [-330, -285] }, [1.6, 2.6], (x) => Math.abs(x) < 12),
        ...scatter(64, 12, { x: [-50, -21], z: [-300, -120] }, [1.2, 1.8]),
        ...scatter(65, 12, { x: [21, 50], z: [-300, -120] }, [1.2, 1.8]),
      ],
    }),
    [],
  );
  const clouds = useMemo(() => cloudField(71, 26, [40, 95], [-260, 260], [-560, -320], [40, 90]), []);
  return (
    <group>
      <CourtyardFloor material={floorMat} />
      {/* Outer ground strictly outside the courtyard walls & Pushkarni tank */}
      {[-1, 1].map((s) => (
        <mesh key={`lawn-${s}`} rotation={[-Math.PI / 2, 0, 0]} position={[s * (COURT.x + 90), -0.05, -200]}>
          <planeGeometry args={[180, 400]} />
          <meshStandardMaterial color="#82b65a" roughness={0.95} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, COURT.z1 - 65]}>
        <planeGeometry args={[COURT.x * 2 + 2, 130]} />
        <meshStandardMaterial color="#82b65a" roughness={0.95} />
      </mesh>
      <PillarRow positions={pillars} material={darkPillar()} castShadow={false} />
      <MehrabRow items={arches} material={darkPillar()} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 15.2, 5.75, midZ]} receiveShadow>
            <boxGeometry args={[7.2, 0.5, len]} />
            <meshStandardMaterial map={wall} color="#dfd0b8" roughness={0.85} />
          </mesh>
          <mesh position={[s * (COURT.x + 0.3), 3.6, midZ]} receiveShadow>
            <boxGeometry args={[0.6, 7.2, len]} />
            <meshStandardMaterial map={wall} color="#d9c8ae" roughness={0.88} />
          </mesh>
          <mesh position={[s * 11.75, 0.18, midZ]} receiveShadow>
            <boxGeometry args={[0.9, 0.36, len]} />
            <meshStandardMaterial map={wall} color="#d0bea2" roughness={0.88} />
          </mesh>
        </group>
      ))}
      <StripedWall from={-COURT.x} to={COURT.x} z={COURT.z1 - 0.5} height={3.6} />
      <mesh position={[0, 3.6, COURT.z0 + 0.3]}>
        <boxGeometry args={[COURT.x * 2, 7.2, 0.6]} />
        <meshStandardMaterial map={wall} color="#dfd0b8" />
      </mesh>
      <Gopuram position={[0, 0, -296]} scale={0.92} shadows={false} />
      <Gopuram position={[-38, 0, -318]} scale={0.5} shadows={false} />
      <Gopuram position={[40, 0, -305]} scale={0.46} shadows={false} />
      <Gopuram position={[-44, 0, -150]} scale={0.42} rotation={[0, Math.PI / 2, 0]} shadows={false} />
      <Vimana position={[28, 0, -170]} scale={1.2} />
      <Trees items={outside.trees} flowers />
      <TulsiVrindavan position={[-8.8, 0, -118]} scale={1.15} />
      <TulsiVrindavan position={[8.8, 0, -118]} scale={1.15} />
      <Clouds items={clouds} />
      <Deepmal position={[0, 0, -178]} scale={1.25} />
      <NightGlows />
    </group>
  );
}

/* ---------- Our Story: brass frames on a jasmine garland ---------- */

const FRAME_X = [-7.5, -2.5, 2.5, 7.5];
const GARLAND_Z = -134;

function garlandCurve() {
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(-17, 5.9, GARLAND_Z + 1),
    new THREE.Vector3(-10, 5.2, GARLAND_Z),
    new THREE.Vector3(-5, 5.0, GARLAND_Z - 0.3),
    new THREE.Vector3(0, 4.95, GARLAND_Z),
    new THREE.Vector3(5, 5.0, GARLAND_Z - 0.3),
    new THREE.Vector3(10, 5.2, GARLAND_Z),
    new THREE.Vector3(17, 5.9, GARLAND_Z + 1),
  ]);
}

function Garland() {
  const curve = useMemo(garlandCurve, []);
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 160, 0.09, 6, false), [curve]);
  const buds = useRef<THREE.InstancedMesh>(null);
  const marigolds = useRef<THREE.InstancedMesh>(null);
  React.useLayoutEffect(() => {
    const r = rng(88);
    const d = new THREE.Object3D();
    const b = buds.current!;
    for (let i = 0; i < 420; i++) {
      const p = curve.getPoint(i / 420);
      d.position.set(p.x + (r() - 0.5) * 0.12, p.y + (r() - 0.5) * 0.12, p.z + (r() - 0.5) * 0.12);
      d.scale.setScalar(0.045 + r() * 0.02);
      d.updateMatrix();
      b.setMatrixAt(i, d.matrix);
    }
    b.instanceMatrix.needsUpdate = true;
    const m = marigolds.current!;
    for (let i = 0; i < 22; i++) {
      const p = curve.getPoint((i + 0.5) / 22);
      d.position.set(p.x, p.y - 0.06, p.z);
      d.scale.setScalar(0.17);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [curve]);
  return (
    <group>
      <mesh geometry={tube}>
        <meshStandardMaterial color="#3d5a2a" roughness={0.9} />
      </mesh>
      <instancedMesh ref={buds} args={[undefined, undefined, 420]}>
        <sphereGeometry args={[1, 6, 5]} />
        <meshStandardMaterial color="#fff9ed" roughness={0.65} />
      </instancedMesh>
      <instancedMesh ref={marigolds} args={[undefined, undefined, 22]}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#f6a828" roughness={0.7} flatShading />
      </instancedMesh>
      {/* Posts holding the garland */}
      {[-17, 17].map((x) => (
        <mesh key={x} position={[x, 3, GARLAND_Z + 1]} material={darkPillar()}>
          <boxGeometry args={[0.3, 6, 0.3]} />
        </mesh>
      ))}
    </group>
  );
}

function StoryFrame({ index, x }: { index: number; x: number }) {
  const tex = useLoader(THREE.TextureLoader, STORY[index].image);
  tex.colorSpace = THREE.SRGBColorSpace;
  const group = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  const swing = useRef({ a: 0, v: 0, drag: null as null | { x: number; moved: number } });
  const w = 2.0;
  const h = (w * 3) / 4;
  const topY = 4.98;
  const hang = 0.75;
  const tilt = useMemo(() => (rng(index + 9)() - 0.5) * 0.25, [index]);
  useFrame((_, dt) => {
    const s = swing.current;
    s.v += (-s.a * 18 - s.v * 1.4) * dt;
    s.a += s.v * dt;
    if (group.current) group.current.rotation.z = s.a;
    const active = rituals.get().storyIndex === index && journey.get().index === I_STORY;
    if (glow.current) glow.current.opacity = THREE.MathUtils.damp(glow.current.opacity, active ? 0.85 : 0, 4, dt);
  });
  const onDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    swing.current.drag = { x: e.clientX, moved: 0 };
    (e.target as Element | null)?.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    const d = swing.current.drag;
    if (!d) return;
    const dx = e.clientX - d.x;
    d.moved += Math.abs(dx);
    swing.current.v += dx * 0.012;
    d.x = e.clientX;
  };
  const onUp = () => {
    const d = swing.current.drag;
    swing.current.drag = null;
    if (d && d.moved < 6) {
      rituals.set({ storyIndex: index, galleryIndex: index });
    }
  };
  return (
    <group position={[x, topY, GARLAND_Z - 0.05]} rotation={[0, tilt, 0]}>
      <group ref={group}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * w * 0.32, -hang / 2, 0]} rotation={[0, 0, -s * 0.35]} material={brassMaterial()}>
            <cylinderGeometry args={[0.01, 0.01, hang * 1.05, 4]} />
          </mesh>
        ))}
        <group position={[0, -hang - h / 2, 0]} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}>
          <mesh material={brassMaterial()} castShadow>
            <boxGeometry args={[w + 0.22, h + 0.22, 0.08]} />
          </mesh>
          <mesh position={[0, 0, 0.045]}>
            <planeGeometry args={[w, h]} />
            <meshStandardMaterial map={tex} roughness={0.76} emissive="#ffe8c4" emissiveMap={tex} emissiveIntensity={0.03} />
          </mesh>
          <mesh position={[0, 0, -0.06]}>
            <planeGeometry args={[w + 1.0, h + 1.0]} />
            <meshBasicMaterial
              ref={glow}
              map={glowTexture()}
              color={new THREE.Color(1.6, 1.0, 0.5)}
              transparent
              opacity={0}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, -h / 2 - 0.2, 0]} material={goldMaterial()}>
            <sphereGeometry args={[0.07, 10, 8]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function StoryFrames() {
  return (
    <group>
      <Garland />
      <React.Suspense fallback={null}>
        {FRAME_X.map((x, i) => (
          <StoryFrame key={i} index={i} x={x} />
        ))}
      </React.Suspense>
    </group>
  );
}

/* ---------- Muhurtham: five wicks, five medallions ---------- */

const MEDAL_POS: [number, number, number][] = [
  [-1.75, 6.75, -163.2],
  [0, 6.95, -163.3],
  [1.75, 6.75, -163.2],
  [-0.88, 4.85, -162.9],
  [0.88, 4.85, -162.9],
];

function Medallion({ index }: { index: number }) {
  const tex = useMemo(() => medallionTexture(index, MUHURTHAM.medallions[index]), [index]);
  const g = useRef<THREE.Group>(null);
  const shown = useRef(0);
  const [x, y, z] = MEDAL_POS[index];
  const top = 9.6;
  useFrame(({ clock }, dt) => {
    const lit = litCount(rituals.get().litWicks) > index && journey.get().u < I_MUHURTHAM + 0.9;
    shown.current = THREE.MathUtils.damp(shown.current, lit ? 1 : 0, 3.2, dt);
    const k = shown.current;
    if (g.current) {
      g.current.visible = k > 0.01;
      g.current.position.y = y + (1 - k) * 1.6;
      g.current.scale.setScalar(0.6 + k * 0.4);
      g.current.rotation.y = Math.sin(clock.elapsedTime * 0.8 + index) * 0.05 + (1 - k) * 1.2;
    }
  });
  return (
    <group ref={g} position={[x, y, z]}>
      <mesh position={[0, (top - y) / 2 + 0.9, 0]} material={goldMaterial()}>
        <cylinderGeometry args={[0.012, 0.012, top - y, 4]} />
      </mesh>
      <mesh>
        <planeGeometry args={[1.56, 1.95]} />
        <meshStandardMaterial map={tex} transparent alphaTest={0.05} roughness={0.74} emissive="#ffe8c4" emissiveMap={tex} emissiveIntensity={0.06} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function Muhurtham() {
  const lit = rituals.use((s) => s.litWicks);
  const { camera, pointer, size } = useThree();
  const lamp = new THREE.Vector3(0, 0, -160);
  const scale = 1.15;
  const v = useMemo(() => new THREE.Vector3(), []);
  const lastPointer = useRef({ x: 9, y: 9 });
  const light = useRef<THREE.PointLight>(null);
  useFrame((_, dt) => {
    const s = journey.get();
    if (s.index !== I_MUHURTHAM) return;
    const p = chapterProgress(I_MUHURTHAM);
    // Scroll fallback: wicks light themselves as the guest scrolls through.
    const auto = Math.floor((p - 0.22) / 0.12) + 1;
    const r = rituals.get();
    if (auto > litCount(r.litWicks)) lightNextWick();
    // Pointer proximity on fine pointers.
    const moved = Math.abs(pointer.x - lastPointer.current.x) + Math.abs(pointer.y - lastPointer.current.y) > 0.0005;
    lastPointer.current = { x: pointer.x, y: pointer.y };
    if (moved) {
      WICKS.forEach((w, i) => {
        if (r.litWicks[i]) return;
        v.set(w[0] * scale, w[1] * scale + 0.1, w[2] * scale).add(lamp).project(camera);
        const dx = ((v.x - pointer.x) * size.width) / 2;
        const dy = ((v.y - pointer.y) * size.height) / 2;
        if (dx * dx + dy * dy < 34 * 34 && lightWick(i)) templeAudio.chime(i + 2);
      });
    }
    if (light.current) light.current.intensity = THREE.MathUtils.damp(light.current.intensity, 1 + litCount(r.litWicks) * 1.4, 3, dt);
  });
  const petalRing = useMemo(() => {
    const out: { p: [number, number, number]; c: string }[] = [];
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * Math.PI * 2;
      out.push({ p: [Math.cos(a) * 2.2, 0.03, -160 + Math.sin(a) * 2.2], c: i % 3 === 0 ? "#f3a21b" : "#c81e2c" });
    }
    return out;
  }, []);
  return (
    <group>
      <Kuthuvilakku position={[0, 0, -160]} scale={scale} lit={lit} flameSize={0.15} />
      {WICKS.map((w, i) => (
        <mesh
          key={i}
          position={[w[0] * scale, w[1] * scale + 0.12, -160 + w[2] * scale]}
          onPointerDown={(e) => {
            e.stopPropagation();
            if (lightWick(i)) templeAudio.chime(i + 2);
          }}
        >
          <sphereGeometry args={[0.2, 8, 6]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      ))}
      {/* Tap anywhere else in the courtyard to light the next wick. */}
      <mesh
        position={[0, 5, -170]}
        onPointerDown={() => {
          if (journey.get().index !== I_MUHURTHAM) return;
          lightNextWick();
          templeAudio.chime(litCount(rituals.get().litWicks) + 1);
        }}
      >
        <planeGeometry args={[60, 30]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <pointLight ref={light} position={[0, 2.8, -159.2]} intensity={1} distance={11} decay={1.7} color="#ffae5a" />
      {MUHURTHAM.medallions.map((_, i) => (
        <Medallion key={i} index={i} />
      ))}
      {petalRing.map((p, i) => (
        <mesh key={i} position={p.p} rotation={[-Math.PI / 2, 0, i]}>
          <circleGeometry args={[0.09, 6]} />
          <meshStandardMaterial color={p.c} emissive={p.c} emissiveIntensity={0.06} />
        </mesh>
      ))}
      <group position={[0, 0.02, -160]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh>
          <ringGeometry args={[2.6, 2.68, 64]} />
          <meshStandardMaterial color="#f5ebd6" emissive="#fff2d6" emissiveIntensity={0.04} />
        </mesh>
        <mesh>
          <ringGeometry args={[1.5, 1.56, 48]} />
          <meshStandardMaterial color="#f5ebd6" emissive="#fff2d6" emissiveIntensity={0.04} />
        </mesh>
      </group>
      {/* Tall lamps flanking the courtyard aisle */}
      <Kuthuvilakku position={[-4.2, 0, -166]} scale={1.6} flameSize={0.12} />
      <Kuthuvilakku position={[4.2, 0, -166]} scale={1.6} flameSize={0.12} />
    </group>
  );
}

/** The courtyard floor around the tank, leaving the basin open. */
function CourtyardFloor({ material }: { material: THREE.Material }) {
  const segs = [
    { z0: COURT.z0, z1: TANK.z0, x0: -COURT.x, x1: COURT.x },
    { z0: TANK.z1, z1: COURT.z1, x0: -COURT.x, x1: COURT.x },
    { z0: TANK.z0, z1: TANK.z1, x0: -COURT.x, x1: -TANK.x },
    { z0: TANK.z0, z1: TANK.z1, x0: TANK.x, x1: COURT.x },
  ];
  return (
    <>
      {segs.map((s, i) => (
        <mesh key={i} position={[(s.x0 + s.x1) / 2, -0.02, (s.z0 + s.z1) / 2]} material={material} receiveShadow>
          <boxGeometry args={[s.x1 - s.x0, 0.04, s.z0 - s.z1]} />
        </mesh>
      ))}
    </>
  );
}

