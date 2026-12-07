"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import { Bloom, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { journey, setScrollDriver, stepScroll, stickyFracOf } from "@/lib/journey";
import { CHAPTERS } from "@/lib/chapters";
import { sampleJourney, Sample } from "./camera-path";
import { Clouds, cloudField, Lanterns, liveEnv, SkyDome } from "./Sky";
import { Plaza, Threshold } from "./scenes/Arrival";
import { PillarHall } from "./scenes/Hall";
import { Courtyard, Muhurtham, StoryFrames } from "./scenes/Courtyard";
import { Feast, RsvpShrine, TempleTank, ThousandLamps, VenueDiorama } from "./scenes/Evening";
import { rituals } from "@/lib/rituals";
import { veil } from "@/lib/veil";


const _ca = new THREE.Color();
const _cb = new THREE.Color();
const _target = new THREE.Vector3();

function mixColor(out: THREE.Color, a: string, b: string, k: number) {
  return out.copy(_ca.set(a)).lerp(_cb.set(b), k);
}

function Rig() {
  const { camera, scene, size } = useThree();
  const hemi = useRef<THREE.HemisphereLight>(null);
  const sun = useRef<THREE.DirectionalLight>(null);
  const look = useRef(new THREE.Vector3(0, 80, 0));
  const sample = useRef<Sample>({ p: new THREE.Vector3(), l: new THREE.Vector3(), envA: null!, envB: null!, envMix: 0, veil: 0 });
  const fog = useMemo(() => new THREE.FogExp2("#8fb0e6", 0.002), []);
  const tint = useRef(new THREE.Color());
  const tintAmt = useRef(0);
  const parallax = useRef({ x: 0, y: 0 });
  const first = useRef(true);
  useEffect(() => {
    scene.fog = fog;
    setScrollDriver(true);
    return () => {
      scene.fog = null;
      setScrollDriver(false);
    };
  }, [scene, fog]);

  useFrame(() => {
    stepScroll(performance.now());
  }, -1);

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const { u, reducedMotion } = journey.get();
    const portrait = size.width / size.height < 0.85;
    const s = sampleJourney(u, stickyFracOf, portrait, sample.current);
    const cam = camera as THREE.PerspectiveCamera;
    const fov = portrait ? 58 : 42;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    // Gentle pointer parallax smoothed independently from the scroll rail.
    const pk = first.current || reducedMotion ? 1 : 1 - Math.exp(-dt * 6);
    parallax.current.x += ((reducedMotion ? 0 : state.pointer.x * 0.22) - parallax.current.x) * pk;
    parallax.current.y += ((reducedMotion ? 0 : state.pointer.y * 0.12) - parallax.current.y) * pk;
    _target.set(s.p.x + parallax.current.x, s.p.y + parallax.current.y, s.p.z);
    // Keep camera locked responsively to Lenis's eased rail without double-damping lag.
    const k = first.current || reducedMotion || s.veil > 0.6 ? 1 : 1 - Math.exp(-dt * 24);
    first.current = false;
    camera.position.lerp(_target, k);
    look.current.lerp(s.l, k);
    camera.lookAt(look.current);

    // Blend environment.
    const A = s.envA;
    const B = s.envB;
    const m = s.envMix;
    mixColor(liveEnv.skyTop, A.skyTop, B.skyTop, m);
    mixColor(liveEnv.skyHorizon, A.skyHorizon, B.skyHorizon, m);
    mixColor(liveEnv.skyBottom, A.skyBottom, B.skyBottom, m);
    mixColor(liveEnv.sun, A.sun, B.sun, m);
    liveEnv.sunDir.set(...A.sunDir).lerp(_target.set(...B.sunDir), m).normalize();
    liveEnv.stars = THREE.MathUtils.lerp(A.stars, B.stars, m);
    liveEnv.clouds = THREE.MathUtils.lerp(A.clouds, B.clouds, m);

    // Celebrations: the focused card softly tints the pastel courtyard.
    const ct = rituals.get().courtyardTint;
    const wantTint = ct && journey.get().index === CHAPTERS.findIndex((c) => c.id === "celebrations") ? 0.22 : 0;
    if (ct) tint.current.set(ct);
    tintAmt.current = THREE.MathUtils.damp(tintAmt.current, wantTint, 3, dt);

    mixColor(fog.color, A.fog, B.fog, m);
    fog.density = THREE.MathUtils.lerp(A.fogDensity, B.fogDensity, m);
    if (tintAmt.current > 0.001) {
      fog.color.lerp(tint.current, tintAmt.current);
      liveEnv.skyHorizon.lerp(tint.current, tintAmt.current * 0.8);
    }
    if (hemi.current) {
      mixColor(hemi.current.color, A.hemiSky, B.hemiSky, m);
      mixColor(hemi.current.groundColor, A.hemiGround, B.hemiGround, m);
      if (tintAmt.current > 0.001) hemi.current.color.lerp(tint.current, tintAmt.current);
      hemi.current.intensity = THREE.MathUtils.lerp(A.hemiIntensity, B.hemiIntensity, m) * (1 + tintAmt.current);
    }
    if (sun.current) {
      sun.current.color.copy(liveEnv.sun);
      sun.current.intensity = THREE.MathUtils.lerp(A.sunIntensity, B.sunIntensity, m);
      // Keep the shadow frustum centred on what the camera is looking at.
      sun.current.target.position.copy(look.current);
      sun.current.position.copy(look.current).addScaledVector(liveEnv.sunDir, 60);
      sun.current.target.updateMatrixWorld();
    }
    (scene as THREE.Scene & { environmentIntensity: number }).environmentIntensity = THREE.MathUtils.lerp(A.envIntensity, B.envIntensity, m);
    if (veil.el) veil.el.style.opacity = String(s.veil);
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={["#cfe0ff", "#8a6a50", 1]} />
      <directionalLight
        ref={sun}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-near={1}
        shadow-camera-far={140}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
    </>
  );
}

const TEXTURE_KEYS = ["map", "emissiveMap", "roughnessMap", "metalnessMap", "normalMap", "alphaMap", "aoMap"] as const;

function prewarmGroup(group: THREE.Object3D, gl: THREE.WebGLRenderer, camera: THREE.Camera, scene: THREE.Scene) {
  const seen = new Set<THREE.Texture>();
  group.traverse((obj) => {
    const mat = (obj as THREE.Mesh).material;
    if (!mat) return;
    const mats = Array.isArray(mat) ? mat : [mat];
    for (const m of mats) {
      const rec = m as unknown as Record<string, unknown>;
      for (const k of TEXTURE_KEYS) {
        const tex = rec[k];
        if (tex instanceof THREE.Texture && !seen.has(tex)) {
          seen.add(tex);
          gl.initTexture(tex);
        }
      }
    }
  });
  gl.compileAsync(group, camera, scene).catch(() => {});
}

/**
 * Mounts a chapter group shortly before the camera arrives and releases it
 * after the guest has moved on; visibility follows the exact rail range.
 * Pre-warms textures and shaders during idle time before entering view.
 */
function Station({ from, to, children }: { from: number; to: number; children: React.ReactNode }) {
  const index = journey.use((s) => s.index);
  const mounted = index >= Math.floor(from) - 1 && index <= Math.ceil(to) + 1;
  const ref = useRef<THREE.Group>(null);
  const { gl, camera, scene } = useThree();
  useEffect(() => {
    if (!mounted) return;
    const w = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    let id = 0;
    const run = () => {
      if (ref.current) prewarmGroup(ref.current, gl, camera, scene);
    };
    if (w.requestIdleCallback) id = w.requestIdleCallback(run, { timeout: 350 });
    else id = window.setTimeout(run, 24);
    return () => {
      if (w.requestIdleCallback && w.cancelIdleCallback) w.cancelIdleCallback(id);
      else clearTimeout(id);
    };
  }, [mounted, gl, camera, scene]);
  useFrame(() => {
    const u = journey.get().u;
    if (ref.current) ref.current.visible = u >= from && u < to;
  });
  if (!mounted) return null;
  return <group ref={ref}>{children}</group>;
}

const C = Object.fromEntries(CHAPTERS.map((c, i) => [c.id, i])) as Record<string, number>;

function Scenes() {
  const openingClouds = useMemo(() => cloudField(41, 46, [52, 70], [-140, 140], [-150, 20], [26, 60]), []);
  const dayClouds = useMemo(() => cloudField(42, 30, [45, 110], [-280, 280], [-480, -260], [50, 100]), []);
  return (
    <>
      <SkyDome />
      <Station from={0} to={C.ascent + 0.7}>
        <Lanterns count={90} center={[0, 62, -6]} spread={[120, 62, 90]} />
      </Station>
      <Station from={0} to={C.gopuram + 0.6}>
        <Clouds items={openingClouds} />
      </Station>
      <Station from={0.4} to={C.threshold + 0.95}>
        <Clouds items={dayClouds} />
        <Plaza />
      </Station>
      <Station from={C.ascent + 0.5} to={C.hall + 0.5}>
        <Threshold />
      </Station>
      <Station from={C.threshold + 0.5} to={C.families + 0.99}>
        <PillarHall />
      </Station>
      <Station from={C.families + 0.7} to={C.finale + 1}>
        <Courtyard />
      </Station>
      <Station from={C.families + 0.7} to={C.muhurtham + 0.8}>
        <StoryFrames />
      </Station>
      <Station from={C.story + 0.5} to={C.muhurtham + 1}>
        <Muhurtham />
      </Station>
      <Station from={C.celebrations + 0.5} to={C.feast + 0.9}>
        <VenueDiorama />
      </Station>
      <Station from={C.venue + 0.5} to={C.rsvp + 0.6}>
        <Feast />
      </Station>
      <Station from={C.feast + 0.5} to={C.rsvp + 0.99}>
        <RsvpShrine />
      </Station>
      <Station from={C.rsvp + 0.5} to={C.finale + 1}>
        <TempleTank />
      </Station>
      <Station from={C.blessings + 0.5} to={C.finale + 1}>
        <ThousandLamps />
      </Station>
    </>
  );
}

function Effects() {
  return (
    <EffectComposer multisampling={0}>
      <Bloom mipmapBlur levels={4} intensity={0.35} luminanceThreshold={1.16} luminanceSmoothing={0.22} radius={0.5} />
      <Vignette eskil={false} offset={0.35} darkness={0.14} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}

export default function World({ onReady }: { onReady?: () => void }) {
  const [dpr, setDpr] = useState(() => (typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 1.25) : 1.25));
  return (
    <Canvas
      className="!fixed inset-0"
      style={{ position: "fixed", inset: 0, touchAction: "pan-y" }}
      dpr={dpr}
      shadows
      flat
      gl={{ antialias: false, powerPreference: "high-performance", stencil: false }}
      camera={{ fov: 42, near: 0.1, far: 1400, position: [0, 84, 34] }}
      onCreated={() => onReady?.()}
    >
      <PerformanceMonitor
        onIncline={() => setDpr((d) => Math.min(1.25, Number((d + 0.1).toFixed(2))))}
        onDecline={() => setDpr((d) => Math.max(0.85, Number((d - 0.1).toFixed(2))))}
        flipflops={3}
      />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={1.7} color="#fff1dc" position={[0, 6, -6]} scale={[12, 4, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#ffd29a" position={[-8, 2, 2]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.0} color="#bcd4ff" position={[8, 3, 2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
        <Lightformer form="ring" intensity={1.5} color="#ffb870" position={[0, -4, 4]} scale={4} />
      </Environment>
      <Rig />
      <Suspense fallback={null}>
        <Scenes />
      </Suspense>
      <Effects />
    </Canvas>
  );
}
