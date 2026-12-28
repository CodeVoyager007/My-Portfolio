"use client";

import { useEffect, useMemo } from "react";
import {
  AdditiveBlending,
  CylinderGeometry,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  PlaneGeometry,
  ShaderMaterial,
  type BufferGeometry,
} from "three";
import { atmosphere, FOG_GLSL } from "./atmosphere";
import { CANDLELIGHT, CRIMSON, WHITE } from "./palette";
import { seeded } from "./quality";

const CANDLE_HEIGHT = 0.42;

// aCandle = x, y, z, size. aSeed = random phase. aRow = 0 (nearest) to 1 (furthest).
const SHARED_VERTEX = /* glsl */ `
  attribute vec4 aCandle;
  attribute float aSeed;
  attribute float aRow;
  uniform float uTime;
  uniform float uLit;
  uniform float uDim;
  varying float vLit;
  varying float vDepth;
  varying vec2 vUv;

  vec3 candleBase() {
    vec3 p = aCandle.xyz;
    p.y += sin(uTime * 0.45 + aSeed * 6.283) * 0.09;
    p.x += sin(uTime * 0.21 + aSeed * 17.0) * 0.04;
    return p;
  }

  void lightCandle() {
    float flicker = 0.9
      + 0.07 * sin(uTime * 7.0 + aSeed * 40.0)
      + 0.05 * sin(uTime * 13.0 + aSeed * 91.0);
    vLit = smoothstep(aRow * 0.86, aRow * 0.86 + 0.14, uLit) * flicker * uDim;
  }
`;

const WAX_VERTEX = /* glsl */ `
  ${SHARED_VERTEX}
  varying float vSide;
  void main() {
    vUv = uv;
    lightCandle();
    vec4 mv = modelViewMatrix * vec4(candleBase() + position * aCandle.w, 1.0);
    vSide = normalize(normalMatrix * normal).z;
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const WAX_FRAGMENT = /* glsl */ `
  ${FOG_GLSL}
  uniform vec3 uWax;
  uniform vec3 uWarm;
  varying float vLit;
  varying float vDepth;
  varying vec2 vUv;
  varying float vSide;
  void main() {
    // Wax glows from the flame downwards, like light passing through it.
    float glow = (0.22 + 0.78 * pow(clamp(vUv.y, 0.0, 1.0), 1.7)) * vLit;
    vec3 color = mix(uWarm, uWax, glow) * (0.04 + (0.35 + 0.65 * vSide) * 0.95 * glow);
    gl_FragColor = vec4(mix(color, uFogColor, fogAmount(vDepth)), 1.0);
    #include <colorspace_fragment>
  }
`;

const FLAME_VERTEX = /* glsl */ `
  ${SHARED_VERTEX}
  void main() {
    vUv = uv * 2.0 - 1.0;
    lightCandle();
    vec3 tip = candleBase() + vec3(0.0, ${(CANDLE_HEIGHT / 2 + 0.07).toFixed(3)} * aCandle.w, 0.0);
    vec4 mv = modelViewMatrix * vec4(tip, 1.0);
    mv.xy += position.xy * aCandle.w * 0.9;
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const FLAME_FRAGMENT = /* glsl */ `
  ${FOG_GLSL}
  uniform vec3 uCore;
  uniform vec3 uEdge;
  varying float vLit;
  varying float vDepth;
  varying vec2 vUv;
  void main() {
    // Teardrop flame in the middle of the quad, with a faint halo around it.
    vec2 p = vUv * vec2(9.5, 5.2);
    p.x *= 1.0 + smoothstep(-0.4, 1.3, p.y) * 1.6;
    float flame = smoothstep(1.0, 0.15, length(p));
    float core = smoothstep(0.75, 0.0, length(p + vec2(0.0, 0.25)));
    float halo = pow(max(0.0, 1.0 - length(vUv)), 3.0) * 0.1;
    vec3 color = mix(uEdge, uCore, core) * flame + mix(uEdge, uCore, 0.35) * halo;
    color *= vLit * (1.0 - fogAmount(vDepth) * 0.85);
    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

export interface CandleField {
  count: number;
  /** Half width of the field. */
  halfWidth: number;
  minY: number;
  maxY: number;
  /** Nearest and furthest z. */
  near: number;
  far: number;
  seed?: number;
}

/** Every floating candle in a room, drawn in two draw calls. */
export default function Candles({ count, halfWidth, minY, maxY, near, far, seed = 7 }: CandleField) {
  const { wax, flame, waxMaterial, flameMaterial } = useMemo(() => {
    const random = seeded(seed);
    const candles = new Float32Array(count * 4);
    const seeds = new Float32Array(count);
    const rows = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const row = (i + random()) / count;
      const x = (random() * 2 - 1) * halfWidth;
      // Candles sit higher in the middle, which keeps the view down the hall open.
      const lift = 1 - Math.abs(x) / halfWidth;
      candles[i * 4] = x;
      candles[i * 4 + 1] = minY + lift * 1.1 + random() * (maxY - minY - 1.1);
      candles[i * 4 + 2] = near + (far - near) * row;
      candles[i * 4 + 3] = 0.6 + random() * 0.5;
      seeds[i] = random();
      rows[i] = row;
    }

    const instance = (base: BufferGeometry) => {
      const geometry = new InstancedBufferGeometry();
      geometry.index = base.index;
      geometry.attributes = { ...base.attributes };
      geometry.instanceCount = count;
      geometry.setAttribute("aCandle", new InstancedBufferAttribute(candles, 4));
      geometry.setAttribute("aSeed", new InstancedBufferAttribute(seeds, 1));
      geometry.setAttribute("aRow", new InstancedBufferAttribute(rows, 1));
      return geometry;
    };

    return {
      wax: instance(new CylinderGeometry(0.045, 0.05, CANDLE_HEIGHT, 10, 1)),
      flame: instance(new PlaneGeometry(1, 1)),
      waxMaterial: new ShaderMaterial({
        vertexShader: WAX_VERTEX,
        fragmentShader: WAX_FRAGMENT,
        uniforms: { ...atmosphere, uWax: { value: WHITE }, uWarm: { value: CANDLELIGHT } },
      }),
      flameMaterial: new ShaderMaterial({
        vertexShader: FLAME_VERTEX,
        fragmentShader: FLAME_FRAGMENT,
        uniforms: { ...atmosphere, uCore: { value: WHITE }, uEdge: { value: CRIMSON } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    };
  }, [count, halfWidth, minY, maxY, near, far, seed]);

  useEffect(
    () => () => {
      wax.dispose();
      flame.dispose();
      waxMaterial.dispose();
      flameMaterial.dispose();
    },
    [wax, flame, waxMaterial, flameMaterial]
  );

  return (
    <>
      <mesh geometry={wax} material={waxMaterial} frustumCulled={false} />
      <mesh geometry={flame} material={flameMaterial} frustumCulled={false} renderOrder={2} />
    </>
  );
}
