"use client";

import { useEffect, useMemo } from "react";
import {
  AdditiveBlending,
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  PlaneGeometry,
  ShaderMaterial,
} from "three";
import { atmosphere, FOG_GLSL } from "./atmosphere";
import { CANDLELIGHT, WHITE } from "./palette";
import { seeded } from "./quality";

const DUST_VERTEX = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uLit;
  uniform float uDim;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.13 + aSeed * 31.0) * 0.6;
    p.y = mod(p.y + uTime * (0.02 + aSeed * 0.05), 7.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vAlpha = (0.25 + 0.35 * sin(uTime * 0.6 + aSeed * 50.0)) * uLit * uDim * smoothstep(26.0, 6.0, -mv.z);
    gl_PointSize = clamp(22.0 / -mv.z, 1.0, 5.0);
    gl_Position = projectionMatrix * mv;
  }
`;

const DUST_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(uColor * smoothstep(0.5, 0.0, d) * max(vAlpha, 0.0), 1.0);
    #include <colorspace_fragment>
  }
`;

const SCRAP_VERTEX = /* glsl */ `
  attribute vec4 aScrap;
  attribute float aSeed;
  uniform float uTime;
  varying float vShade;
  varying float vDepth;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    float a = uTime * (0.12 + aSeed * 0.16) + aSeed * 6.283;
    float b = sin(uTime * 0.2 + aSeed * 12.0) * 0.7 + aSeed * 3.0;
    vec3 p = position * aScrap.w;
    p.z += sin(p.x * 9.0 + aSeed * 4.0) * 0.03;
    p.yz = mat2(cos(b), -sin(b), sin(b), cos(b)) * p.yz;
    p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
    vec3 n = vec3(0.0, 0.0, 1.0);
    n.yz = mat2(cos(b), -sin(b), sin(b), cos(b)) * n.yz;
    n.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * n.xz;
    vShade = abs(n.y) * 0.6 + abs(n.z) * 0.3;
    p += aScrap.xyz;
    p.y += sin(uTime * 0.25 + aSeed * 9.0) * 0.35;
    p.x += sin(uTime * 0.1 + aSeed * 5.0) * 0.4;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const SCRAP_FRAGMENT = /* glsl */ `
  ${FOG_GLSL}
  uniform vec3 uColor;
  uniform float uLit;
  uniform float uDim;
  varying float vShade;
  varying float vDepth;
  varying vec2 vUv;
  void main() {
    // Torn edge and a few faint ruled lines of ink.
    float torn = 0.04 + 0.025 * sin(vUv.y * 37.0) * sin(vUv.x * 29.0);
    vec2 edge = min(vUv, 1.0 - vUv);
    if (min(edge.x, edge.y) < torn) discard;
    float ink = step(0.82, fract(vUv.y * 8.0)) * step(0.16, vUv.x) * step(vUv.x, 0.8);
    vec3 color = uColor * (0.06 + 0.42 * vShade * uLit * uDim) * (1.0 - ink * 0.45);
    gl_FragColor = vec4(mix(color, uFogColor, fogAmount(vDepth)), 1.0);
    #include <colorspace_fragment>
  }
`;

interface DriftProps {
  dust: number;
  scraps: number;
  halfWidth: number;
  length: number;
}

/** Dust in the candlelight and a few loose pieces of parchment. Two draw calls. */
export default function Drift({ dust, scraps, halfWidth, length }: DriftProps) {
  const parts = useMemo(() => {
    const random = seeded(21);
    const positions: number[] = [];
    const seeds: number[] = [];
    for (let i = 0; i < dust; i++) {
      positions.push((random() * 2 - 1) * halfWidth, random() * 7, -random() * length);
      seeds.push(random());
    }
    const dustGeometry = new BufferGeometry();
    dustGeometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
    dustGeometry.setAttribute("aSeed", new Float32BufferAttribute(seeds, 1));

    const scrapData = new Float32Array(scraps * 4);
    const scrapSeeds = new Float32Array(scraps);
    for (let i = 0; i < scraps; i++) {
      const side = i % 2 ? 1 : -1;
      scrapData.set(
        [side * (1.8 + random() * (halfWidth - 2.4)), 1.6 + random() * 3.4, -5 - random() * (length - 14), 0.24 + random() * 0.2],
        i * 4
      );
      scrapSeeds[i] = random();
    }
    const sheet = new PlaneGeometry(0.75, 1, 8, 1);
    const scrapGeometry = new InstancedBufferGeometry();
    scrapGeometry.index = sheet.index;
    scrapGeometry.attributes = { ...sheet.attributes };
    scrapGeometry.instanceCount = scraps;
    scrapGeometry.setAttribute("aScrap", new InstancedBufferAttribute(scrapData, 4));
    scrapGeometry.setAttribute("aSeed", new InstancedBufferAttribute(scrapSeeds, 1));

    return {
      dustGeometry,
      scrapGeometry,
      dustMaterial: new ShaderMaterial({
        vertexShader: DUST_VERTEX,
        fragmentShader: DUST_FRAGMENT,
        uniforms: { ...atmosphere, uColor: { value: CANDLELIGHT } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
      scrapMaterial: new ShaderMaterial({
        vertexShader: SCRAP_VERTEX,
        fragmentShader: SCRAP_FRAGMENT,
        uniforms: { ...atmosphere, uColor: { value: WHITE } },
        side: DoubleSide,
      }),
    };
  }, [dust, scraps, halfWidth, length]);

  useEffect(() => () => Object.values(parts).forEach((part) => part.dispose()), [parts]);

  return (
    <>
      <points geometry={parts.dustGeometry} material={parts.dustMaterial} frustumCulled={false} renderOrder={3} />
      <mesh geometry={parts.scrapGeometry} material={parts.scrapMaterial} frustumCulled={false} />
    </>
  );
}
