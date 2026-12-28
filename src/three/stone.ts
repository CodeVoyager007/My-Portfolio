import { MeshStandardMaterial } from "three";
import { ASH } from "./palette";

/**
 * Old cut stone, drawn in the shader from world position, so there is no texture to download
 * and the blocks line up across walls, floors and arches.
 */
export function createStone({ block = [1.5, 0.7], tone = 0.5 }: { block?: [number, number]; tone?: number } = {}) {
  const material = new MeshStandardMaterial({
    color: ASH.clone().multiplyScalar(tone),
    roughness: 0.94,
    metalness: 0,
  });

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uBlock = { value: block };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vStone;\nvarying vec3 vStoneNormal;")
      .replace(
        "#include <project_vertex>",
        /* glsl */ `#include <project_vertex>
        vec4 stonePosition = vec4(transformed, 1.0);
        vec3 stoneNormal = objectNormal;
        #ifdef USE_INSTANCING
          stonePosition = instanceMatrix * stonePosition;
          stoneNormal = mat3(instanceMatrix) * stoneNormal;
        #endif
        vStone = (modelMatrix * stonePosition).xyz;
        vStoneNormal = mat3(modelMatrix) * stoneNormal;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        uniform vec2 uBlock;
        varying vec3 vStone;
        varying vec3 vStoneNormal;
        float stoneHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float stoneNoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(stoneHash(i), stoneHash(i + vec2(1.0, 0.0)), f.x),
            mix(stoneHash(i + vec2(0.0, 1.0)), stoneHash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }`
      )
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        vec3 facing = abs(vStoneNormal);
        vec2 stoneUv = facing.y > facing.x && facing.y > facing.z
          ? vStone.xz * vec2(1.0, 0.55)
          : (facing.x > facing.z ? vStone.zy : vStone.xy);
        vec2 cell = stoneUv / uBlock;
        cell.x += 0.5 * mod(floor(cell.y), 2.0);
        vec2 inside = fract(cell);
        vec2 joint = min(inside, 1.0 - inside) * uBlock;
        float worn = stoneNoise(stoneUv * 5.0) * 0.6 + stoneNoise(stoneUv * 17.0) * 0.4;
        float mortar = smoothstep(0.008, 0.045 + worn * 0.02, min(joint.x, joint.y));
        float tint = 0.72 + 0.4 * stoneHash(floor(cell));
        diffuseColor.rgb *= tint * (0.62 + 0.55 * worn) * mix(0.28, 1.0, mortar);`
      );
  };

  return material;
}
