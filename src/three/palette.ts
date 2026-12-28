import { Color } from "three";

// The only colours used in the 3D rooms. Warm light is crimson mixed into white, never gold.
export const NIGHT = new Color("#0b080c");
export const CRIMSON = new Color("#CF5959");
export const DEEP_RED = new Color("#9E1010");
export const WHITE = new Color("#ffffff");
export const ASH = new Color("#aaaaaa");
export const CANDLELIGHT = WHITE.clone().lerp(CRIMSON, 0.45);

export const FOG_DENSITY = 0.034;
