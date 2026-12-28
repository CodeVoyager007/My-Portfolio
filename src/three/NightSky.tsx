"use client";

import { useEffect, useMemo } from "react";
import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, ShaderMaterial } from "three";
import { atmosphere } from "./atmosphere";
import { WHITE } from "./palette";
import { seeded } from "./quality";

const VERTEX = /* glsl */ `
  attribute float aSeed;
  uniform float uTime;
  uniform float uPixelRatio;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float twinkle = 0.65 + 0.35 * sin(uTime * (0.4 + aSeed) + aSeed * 60.0);
    vAlpha = twinkle * (0.4 + 0.6 * aSeed);
    gl_PointSize = (1.7 + pow(aSeed, 5.0) * 3.0) * uPixelRatio;
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(uColor * smoothstep(0.5, 0.1, d) * vAlpha, 1.0);
    #include <colorspace_fragment>
  }
`;

/** The enchanted ceiling: stars on a high dome above the open roof. One draw call. */
export default function NightSky({ count, pixelRatio }: { count: number; pixelRatio: number }) {
  const { geometry, material } = useMemo(() => {
    const random = seeded(3);
    const positions: number[] = [];
    const seeds: number[] = [];
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2;
      const height = 0.08 + random() * 0.92;
      const ring = Math.sqrt(1 - height * height);
      positions.push(Math.cos(angle) * ring * 90, height * 90, Math.sin(angle) * ring * 90);
      seeds.push(random());
    }
    const stars = new BufferGeometry();
    stars.setAttribute("position", new Float32BufferAttribute(positions, 3));
    stars.setAttribute("aSeed", new Float32BufferAttribute(seeds, 1));
    return {
      geometry: stars,
      material: new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: { ...atmosphere, uColor: { value: WHITE }, uPixelRatio: { value: pixelRatio } },
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    };
  }, [count, pixelRatio]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
