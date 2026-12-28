import { FOG_DENSITY, NIGHT } from "./palette";

/** Uniforms shared by every candle, flame, star and speck of dust, so one write per frame moves them all. */
export const atmosphere = {
  uTime: { value: 0 },
  /** 0 to 1: how far down the hall the candles have been lit. */
  uLit: { value: 0 },
  /** 1 is full candlelight. Room changes dip this and bring it back. */
  uDim: { value: 1 },
  uFogColor: { value: NIGHT },
  uFogDensity: { value: FOG_DENSITY },
};

export const FOG_GLSL = /* glsl */ `
  uniform vec3 uFogColor;
  uniform float uFogDensity;
  float fogAmount(float depth) {
    float d = uFogDensity * depth;
    return 1.0 - exp(-d * d);
  }
`;
