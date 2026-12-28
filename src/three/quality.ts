export interface Quality {
  mobile: boolean;
  still: boolean;
  candles: number;
  dust: number;
  scraps: number;
  stars: number;
  maxDpr: number;
}

export function readQuality(): Quality {
  const mobile = window.matchMedia("(max-width: 767px)").matches;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return mobile
    ? { mobile, still, candles: 90, dust: 70, scraps: 4, stars: 600, maxDpr: 1.5 }
    : { mobile, still, candles: 320, dust: 240, scraps: 14, stars: 1800, maxDpr: 2 };
}

/** Small seeded generator, so a room looks the same on every visit. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
