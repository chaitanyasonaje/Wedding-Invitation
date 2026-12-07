"use client";

import React, { useMemo } from "react";
import * as THREE from "three";
import { goldMaterial, once } from "./props";
import { gopuramBaseTexture, gopuramTierTexture, stoneTexture, woodTexture } from "./textures";

/*
  A Maharashtrian Peshwa Mahadwar, Nagarkhana & Rekha-Nagara Shikhara:
  - Dressed Deccan cream-sandstone base pierced by a pointed Maratha cusped arch (Mehrab)
  - Wooden Dindi Darwaza doors studded with brass bosses and a marigold-mango toran
  - Upper Nagarkhana gallery with scalloped Maratha arches and overhanging stone chhajja eaves
  - Curved ribbed Maratha-Nagara Shikhara in pastel saffron, ivory & coral stucco, flanked by
    corner Urushringa spirelets, crowned by an Amalaka, golden Kalash, and saffron Bhagwa Dhwaj.
*/

export const GOPURAM = {
  baseW: 16,
  baseD: 10,
  baseH: 9.2,
  doorW: 4.6,
  doorH: 7.4,
  tiers: 7,
};

const SHIKHARA_COLORS = ["#f0dcc0", "#ebb294", "#f2c674", "#ebb0ba", "#9cd4ba", "#f0c87c", "#eab496"];

const materials = once(() => {
  const base = new THREE.MeshStandardMaterial({ map: gopuramBaseTexture(), color: "#ead9c2", roughness: 0.86 });
  const limestone = new THREE.MeshStandardMaterial({ map: stoneTexture("sand"), color: "#efe0c8", roughness: 0.82 });
  const plaster = new THREE.MeshStandardMaterial({ color: "#f6ebda", roughness: 0.78 });
  const accentPeach = new THREE.MeshStandardMaterial({ color: "#eba888", roughness: 0.74 });
  const accentSaffron = new THREE.MeshStandardMaterial({ color: "#f0b454", roughness: 0.68 });
  const passage = new THREE.MeshStandardMaterial({ color: "#684e3e", roughness: 0.9 });
  const door = new THREE.MeshStandardMaterial({ map: woodTexture("red"), roughness: 0.55, color: "#9e623c" });
  const bhagwa = new THREE.MeshStandardMaterial({
    color: "#f27418",
    emissive: "#d45510",
    emissiveIntensity: 0.14,
    roughness: 0.62,
    side: THREE.DoubleSide,
  });
  const tiers = Array.from({ length: GOPURAM.tiers }, (_, i) =>
    new THREE.MeshStandardMaterial({
      map: gopuramTierTexture(i + 1),
      color: SHIKHARA_COLORS[i % SHIKHARA_COLORS.length],
      roughness: 0.78,
    }),
  );
  return { base, limestone, plaster, accentPeach, accentSaffron, passage, door, bhagwa, tiers };
});

/** Pointed Maratha cusped arch geometry (extruded frame). */
const mehrabArchGeometry = once(() => {
  const w = GOPURAM.doorW;
  const h = GOPURAM.doorH;
  const outer = new THREE.Shape();
  outer.moveTo(-w / 2 - 0.5, 0);
  outer.lineTo(-w / 2 - 0.5, h + 0.6);
  outer.lineTo(w / 2 + 0.5, h + 0.6);
  outer.lineTo(w / 2 + 0.5, 0);
  outer.lineTo(w / 2, 0);
  // Pointed cusped opening cutout
  outer.lineTo(w / 2, h * 0.58);
  const lobes = 5;
  for (let i = 0; i < lobes; i++) {
    const t0 = i / lobes;
    const t1 = (i + 1) / lobes;
    const x0 = THREE.MathUtils.lerp(w / 2, 0, t0);
    const x1 = THREE.MathUtils.lerp(w / 2, 0, t1);
    const y0 = h * 0.58 + Math.sin(t0 * Math.PI * 0.5) * (h * 0.42);
    const y1 = h * 0.58 + Math.sin(t1 * Math.PI * 0.5) * (h * 0.42);
    outer.quadraticCurveTo((x0 + x1) * 0.5 - 0.16, (y0 + y1) * 0.5 - 0.12, x1, y1);
  }
  for (let i = lobes - 1; i >= 0; i--) {
    const t0 = (i + 1) / lobes;
    const t1 = i / lobes;
    const x0 = -THREE.MathUtils.lerp(w / 2, 0, t0);
    const x1 = -THREE.MathUtils.lerp(w / 2, 0, t1);
    const y0 = h * 0.58 + Math.sin(t0 * Math.PI * 0.5) * (h * 0.42);
    const y1 = h * 0.58 + Math.sin(t1 * Math.PI * 0.5) * (h * 0.42);
    outer.quadraticCurveTo((x0 + x1) * 0.5 + 0.16, (y0 + y1) * 0.5 - 0.12, x1, y1);
  }
  outer.lineTo(-w / 2, 0);
  outer.closePath();
  return new THREE.ExtrudeGeometry(outer, { depth: 0.45, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 2 });
});

/** Curved ribbed Maratha-Nagara Shikhara body. */
const shikharaBodyGeometry = once(() => {
  const pts: THREE.Vector2[] = [];
  const steps = 18;
  const H = 14.5;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    // Graceful inward parabolic curve characteristic of Maratha-Nagara shikharas
    const r = 4.6 * Math.pow(1 - t * 0.78, 0.72) + Math.sin(t * Math.PI * 10) * 0.1;
    pts.push(new THREE.Vector2(r, t * H));
  }
  return new THREE.LatheGeometry(pts, 12);
});

/** Miniature Urushringa corner spirelet. */
const urushringaGeometry = once(() => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const r = 1.25 * Math.pow(1 - t * 0.82, 0.75) + Math.sin(t * Math.PI * 6) * 0.05;
    pts.push(new THREE.Vector2(r, t * 5.2));
  }
  return new THREE.LatheGeometry(pts, 8);
});

/** Fluted Amalaka crowning disc. */
const amalakaGeometry = once(() => {
  const g = new THREE.CylinderGeometry(1.75, 1.55, 0.9, 16);
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const a = Math.atan2(z, x);
    const flute = 1 + 0.08 * Math.cos(a * 16);
    pos.setX(i, x * flute);
    pos.setZ(i, z * flute);
  }
  g.computeVertexNormals();
  return g;
});

const kalasamGeometry = once(() => {
  const pts = [
    [0, 0], [0.46, 0], [0.52, 0.14], [0.32, 0.28], [0.48, 0.52], [0.5, 0.78], [0.34, 1.02], [0.16, 1.15],
    [0.22, 1.24], [0.11, 1.38], [0.14, 1.55], [0.05, 1.95], [0, 2.25],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 16);
});

const bhagwaFlagGeometry = once(() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(2.4, 0.55);
  s.lineTo(1.5, 0.8);
  s.lineTo(2.2, 1.15);
  s.lineTo(0, 1.55);
  s.closePath();
  return new THREE.ShapeGeometry(s);
});

/** Small scalloped balcony arch bay for the Nagarkhana. */
function NagarkhanaBay({ x, z, rotY = 0 }: { x: number; z: number; rotY?: number }) {
  const m = materials();
  return (
    <group position={[x, 0, z]} rotation={[0, rotY, 0]}>
      {[-0.62, 0.62].map((px) => (
        <mesh key={px} position={[px, 1.5, 0.14]} material={m.limestone} castShadow>
          <cylinderGeometry args={[0.13, 0.16, 3.0, 8]} />
        </mesh>
      ))}
      <mesh position={[0, 3.1, 0.12]} material={m.accentPeach}>
        <boxGeometry args={[1.55, 0.45, 0.34]} />
      </mesh>
      <mesh position={[0, 1.5, 0.04]} material={m.passage}>
        <planeGeometry args={[1.05, 2.7]} />
      </mesh>
      <mesh position={[0, 2.65, 0.14]} rotation={[-Math.PI / 2, 0, 0]} material={m.accentSaffron}>
        <cylinderGeometry args={[0.55, 0.55, 0.24, 12, 1, false, -Math.PI / 2, Math.PI]} />
      </mesh>
    </group>
  );
}

export function Gopuram({
  doorsOpen = 0,
  shadows = true,
  ...props
}: { doorsOpen?: number; shadows?: boolean } & React.ComponentProps<"group">) {
  const m = materials();
  const { baseW, baseD, baseH, doorW, doorH } = GOPURAM;
  const side = (baseW - doorW) / 2;
  const nagarkhanaY = baseH + 0.35;
  const nagarkhanaH = 3.8;
  const shikharaBaseY = nagarkhanaY + nagarkhanaH + 0.4;
  const shikharaTopY = shikharaBaseY + 14.5;

  const bosses = useMemo(() => {
    const out: [number, number][] = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) out.push([0.45 + c * 0.55, 1.2 + r * 1.4]);
    return out;
  }, []);

  return (
    <group {...props}>
      {/* Dressed stone plinth */}
      <mesh position={[0, 0.35, 0]} material={m.limestone} receiveShadow>
        <boxGeometry args={[baseW + 1.0, 0.7, baseD + 1.0]} />
      </mesh>
      {/* Mahadwar stone gateway piers */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (doorW / 2 + side / 2), baseH / 2, 0]} material={m.base} castShadow={shadows} receiveShadow>
          <boxGeometry args={[side, baseH, baseD]} />
        </mesh>
      ))}
      <mesh position={[0, doorH + (baseH - doorH) / 2, 0]} material={m.base} castShadow={shadows}>
        <boxGeometry args={[doorW, baseH - doorH, baseD]} />
      </mesh>
      {/* Front & back pointed Maratha Mehrab arch frames */}
      {[1, -1].map((s) => (
        <mesh
          key={`arch${s}`}
          geometry={mehrabArchGeometry()}
          material={m.limestone}
          position={[0, 0.4, s * (baseD / 2 - 0.18)]}
          rotation={[0, s > 0 ? 0 : Math.PI, 0]}
          castShadow={shadows}
        />
      ))}
      {/* Doorway passage lining */}
      {[-1, 1].map((s) => (
        <mesh key={`p${s}`} position={[s * (doorW / 2 - 0.05), doorH / 2, 0]} material={m.passage}>
          <boxGeometry args={[0.1, doorH, baseD - 0.04]} />
        </mesh>
      ))}
      {/* Dindi Darwaza wooden doors with brass bosses */}
      {[-1, 1].map((s) => (
        <group key={`d${s}`} position={[s * (doorW / 2 - 0.1), 0, baseD / 2 - 0.45]} rotation={[0, s * doorsOpen * 1.45, 0]}>
          <mesh position={[-s * (doorW / 4 - 0.05), doorH / 2, 0]} material={m.door} castShadow={shadows}>
            <boxGeometry args={[doorW / 2 - 0.1, doorH - 0.2, 0.18]} />
          </mesh>
          {bosses.map(([bx, by], k) => (
            <mesh key={k} position={[-s * bx, by, 0.12]} material={goldMaterial()}>
              <sphereGeometry args={[0.075, 8, 6]} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Overhanging Chhajja stone eaves */}
      <mesh position={[0, baseH + 0.18, 0]} material={m.accentPeach} castShadow={shadows}>
        <boxGeometry args={[baseW + 1.2, 0.36, baseD + 1.2]} />
      </mesh>

      {/* Nagarkhana (music gallery balcony) */}
      <mesh position={[0, nagarkhanaY + nagarkhanaH / 2, 0]} material={m.plaster} castShadow={shadows} receiveShadow>
        <boxGeometry args={[12.8, nagarkhanaH, 7.6]} />
      </mesh>
      {[-3.6, -1.8, 0, 1.8, 3.6].map((x) => (
        <React.Fragment key={x}>
          <group position={[0, nagarkhanaY, 0]}>
            <NagarkhanaBay x={x} z={3.8} />
            <NagarkhanaBay x={x} z={-3.8} rotY={Math.PI} />
          </group>
        </React.Fragment>
      ))}
      {/* Nagarkhana cornice & roof parapet */}
      <mesh position={[0, nagarkhanaY + nagarkhanaH + 0.2, 0]} material={m.accentSaffron} castShadow={shadows}>
        <boxGeometry args={[13.6, 0.42, 8.4]} />
      </mesh>

      {/* Central Maratha-Nagara Shikhara */}
      <mesh geometry={shikharaBodyGeometry()} material={m.tiers[0]} position={[0, shikharaBaseY, 0]} castShadow={shadows} receiveShadow />
      {/* Horizontal Bhumi ring bands in pastel shades */}
      {[0.18, 0.36, 0.54, 0.72, 0.88].map((t, i) => {
        const r = 4.65 * Math.pow(1 - t * 0.78, 0.72);
        return (
          <mesh key={i} position={[0, shikharaBaseY + t * 14.5, 0]} material={m.tiers[(i + 1) % m.tiers.length]}>
            <cylinderGeometry args={[r * 0.98, r * 1.04, 0.32, 12]} />
          </mesh>
        );
      })}
      {/* 4 corner Urushringa spirelets */}
      {[
        [-3.4, -2.5],
        [3.4, -2.5],
        [-3.4, 2.5],
        [3.4, 2.5],
      ].map(([ux, uz], i) => (
        <group key={i} position={[ux, shikharaBaseY, uz]}>
          <mesh geometry={urushringaGeometry()} material={m.accentPeach} castShadow={shadows} />
          <mesh geometry={kalasamGeometry()} material={goldMaterial()} position={[0, 5.2, 0]} scale={0.42} />
        </group>
      ))}
      {/* Cardinal Gavaksha arched shrine projections */}
      {[1, -1].map((s) => (
        <group key={`g${s}`} position={[0, shikharaBaseY, s * 4.05]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
          <mesh position={[0, 1.6, 0]} material={m.plaster} castShadow={shadows}>
            <boxGeometry args={[2.1, 3.2, 1.0]} />
          </mesh>
          <mesh position={[0, 3.2, 0]} rotation={[-Math.PI / 2, 0, 0]} material={m.accentPeach} castShadow={shadows}>
            <cylinderGeometry args={[1.05, 1.05, 1.0, 12, 1, false, -Math.PI / 2, Math.PI]} />
          </mesh>
          <mesh position={[0, 1.5, 0.52]} material={m.passage}>
            <planeGeometry args={[1.0, 2.2]} />
          </mesh>
          <mesh geometry={kalasamGeometry()} material={goldMaterial()} position={[0, 4.35, 0]} scale={0.35} />
        </group>
      ))}

      {/* Crown: Fluted Amalaka, Golden Kalash, and fluttering Bhagwa Dhwaj */}
      <mesh geometry={amalakaGeometry()} material={m.accentSaffron} position={[0, shikharaTopY + 0.45, 0]} castShadow={shadows} />
      <mesh geometry={kalasamGeometry()} material={goldMaterial()} position={[0, shikharaTopY + 0.9, 0]} scale={1.05} castShadow={shadows} />
      <group position={[0, shikharaTopY + 2.9, 0]}>
        <mesh material={goldMaterial()}>
          <cylinderGeometry args={[0.05, 0.06, 3.2, 8]} />
        </mesh>
        <mesh geometry={bhagwaFlagGeometry()} material={m.bhagwa} position={[0.04, 0.2, 0]} />
      </group>
    </group>
  );
}

export const GOPURAM_HEIGHT = 33.8;
