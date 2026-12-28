"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { ExtrudeGeometry, Matrix4, Shape, type InstancedMesh, type PointLight } from "three";
import { atmosphere } from "./atmosphere";
import Candles from "./Candles";
import Drift from "./Drift";
import NightSky from "./NightSky";
import { CANDLELIGHT } from "./palette";
import type { Quality } from "./quality";
import { createStone } from "./stone";

const HALF_WIDTH = 5.4;
const LENGTH = 62;
const BAY = 6;
const SPRING = 3.9;
const APEX = 8.6;

/** A pointed arch with its two pillars, spanning the hall. */
function createArch() {
  const outer = HALF_WIDTH + 0.4;
  const inner = HALF_WIDTH - 0.55;
  const shape = new Shape();
  shape.moveTo(-outer, 0);
  shape.lineTo(-outer, SPRING);
  shape.quadraticCurveTo(-outer, APEX - 0.8, 0, APEX + 0.7);
  shape.quadraticCurveTo(outer, APEX - 0.8, outer, SPRING);
  shape.lineTo(outer, 0);
  shape.lineTo(inner, 0);
  shape.lineTo(inner, SPRING);
  shape.quadraticCurveTo(inner, APEX - 1.4, 0, APEX);
  shape.quadraticCurveTo(-inner, APEX - 1.4, -inner, SPRING);
  shape.lineTo(-inner, 0);
  shape.closePath();
  return new ExtrudeGeometry(shape, {
    depth: 0.7,
    curveSegments: 14,
    bevelEnabled: true,
    bevelSize: 0.08,
    bevelThickness: 0.08,
    bevelSegments: 1,
  });
}

const LIGHTS = [
  { position: [-2.2, 4.1, -5] as const, row: 0.02, power: 34 },
  { position: [2.6, 4.4, -13] as const, row: 0.2, power: 42 },
  { position: [-1.8, 4.6, -23] as const, row: 0.42, power: 46 },
  { position: [1.6, 4.8, -35] as const, row: 0.62, power: 50 },
];

/** Long stone hall with an open, starry roof. Every route uses it until its own room is built. */
export default function StoneHall({ quality }: { quality: Quality }) {
  const arches = useRef<InstancedMesh>(null);
  const lights = useRef<(PointLight | null)[]>([]);
  const bays = Math.floor(LENGTH / BAY);
  const { wall, floor, arch, archGeometry } = useMemo(
    () => ({
      wall: createStone({ tone: 0.3 }),
      floor: createStone({ block: [1.9, 1.1], tone: 0.2 }),
      arch: createStone({ block: [0.9, 0.55], tone: 0.42 }),
      archGeometry: createArch(),
    }),
    []
  );

  useEffect(() => () => [wall, floor, arch, archGeometry].forEach((part) => part.dispose()), [wall, floor, arch, archGeometry]);

  useLayoutEffect(() => {
    const mesh = arches.current;
    if (!mesh) return;
    const matrix = new Matrix4();
    for (let i = 0; i < bays; i++) mesh.setMatrixAt(i, matrix.makeTranslation(0, 0, -3 - i * BAY));
    mesh.instanceMatrix.needsUpdate = true;
  }, [bays]);

  useFrame(() => {
    const { uTime, uLit, uDim } = atmosphere;
    lights.current.forEach((light, i) => {
      if (!light) return;
      const { row, power } = LIGHTS[i];
      const lit = Math.min(1, Math.max(0, (uLit.value - row) / 0.16));
      const flicker = 0.94 + 0.04 * Math.sin(uTime.value * 5.3 + i * 9) + 0.02 * Math.sin(uTime.value * 11.7 + i * 4);
      light.intensity = power * lit * flicker * uDim.value;
    });
  });

  return (
    <>
      <NightSky count={quality.stars} pixelRatio={Math.min(window.devicePixelRatio, quality.maxDpr)} />
      <ambientLight color={CANDLELIGHT} intensity={0.05} />
      {LIGHTS.slice(0, quality.mobile ? 2 : LIGHTS.length).map((light, i) => (
        <pointLight
          key={light.row}
          ref={(node) => {
            lights.current[i] = node;
          }}
          color={CANDLELIGHT}
          position={light.position}
          distance={20}
          decay={1.7}
          intensity={0}
        />
      ))}

      <mesh material={floor} rotation-x={-Math.PI / 2} position={[0, 0, -LENGTH / 2 + 6]}>
        <planeGeometry args={[HALF_WIDTH * 2 + 1, LENGTH + 12]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} material={wall} rotation-y={-side * (Math.PI / 2)} position={[side * HALF_WIDTH, 2.6, -LENGTH / 2 + 6]}>
          <planeGeometry args={[LENGTH + 12, 5.2]} />
        </mesh>
      ))}
      <instancedMesh ref={arches} args={[archGeometry, arch, bays]} frustumCulled={false} />

      <Candles count={quality.candles} halfWidth={HALF_WIDTH - 1} minY={2.5} maxY={7} near={-3} far={-54} />
      <Drift dust={quality.dust} scraps={quality.scraps} halfWidth={HALF_WIDTH - 0.6} length={40} />
    </>
  );
}
