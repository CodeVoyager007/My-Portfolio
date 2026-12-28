"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import { gsap, EASE } from "@/lib/motion";
import { atmosphere } from "./atmosphere";
import { FOG_DENSITY, NIGHT } from "./palette";
import { readQuality, type Quality } from "./quality";
import StoneHall from "./StoneHall";

const EYE = 1.75;
const TRAVEL = 15;

/**
 * Compiles the room's shaders in the background before anything is drawn. Drawing first would freeze
 * the page while the graphics driver builds them.
 */
function Warmup({ onWarm }: { onWarm: () => void }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);

  useEffect(() => {
    let cancelled = false;
    gl.compileAsync(scene, camera)
      .catch(() => undefined)
      .then(() => {
        if (!cancelled) onWarm();
      });
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera, onWarm]);

  return null;
}

/** Lights the candles once, dips them on every room change, and keeps the clock running. */
function Atmosphere({ still, warm }: { still: boolean; warm: boolean }) {
  const pathname = usePathname();
  const lastPath = useRef(pathname);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    if (!warm) return;
    if (still) {
      atmosphere.uLit.value = 1;
      atmosphere.uDim.value = 1;
      atmosphere.uTime.value = 4;
      invalidate();
      return;
    }
    // Linear on purpose: it is the walk down the hall. Each candle eases itself in the shader.
    const tween = gsap.fromTo(atmosphere.uLit, { value: 0 }, { value: 1, duration: 1.4, ease: "none" });
    return () => {
      tween.kill();
    };
  }, [still, warm, invalidate]);

  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    if (still) return;
    const tween = gsap.fromTo(atmosphere.uDim, { value: 0.08 }, { value: 1, duration: 0.9, ease: EASE });
    return () => {
      tween.kill();
      atmosphere.uDim.value = 1;
    };
  }, [pathname, still]);

  useFrame((_, delta) => {
    if (!still) atmosphere.uTime.value += Math.min(delta, 0.05);
  });

  return null;
}

/**
 * Lowers the resolution when the graphics chip falls behind. If that does not help, the browser itself
 * is holding the frame rate down (battery saver does this), so the room goes back to full sharpness.
 */
function AdaptiveSharpness({ fullDpr, setDpr }: { fullDpr: number; setDpr: (dpr: number) => void }) {
  const trial = useRef({ dpr: fullDpr, fps: 0, settled: false });

  return (
    <PerformanceMonitor
      onDecline={({ fps }) => {
        const state = trial.current;
        if (state.settled) return;
        if (state.fps && fps < state.fps * 1.1) {
          state.settled = true;
          setDpr(fullDpr);
          return;
        }
        state.fps = fps;
        state.dpr = Math.max(0.75, state.dpr - 0.25);
        setDpr(state.dpr);
      }}
    />
  );
}

/** Scroll walks the camera down the hall, the pointer adds a few degrees of parallax. */
function CameraWalk({ quality }: { quality: Quality }) {
  const pointer = useRef({ x: 0, y: 0 });
  const camera = useThree((state) => state.camera);
  const fixed = quality.still || quality.mobile;

  useEffect(() => {
    if (fixed) return;
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [fixed]);

  useFrame((_, delta) => {
    if (fixed) return;
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const progress = range > 0 ? Math.min(1, Math.max(0, window.scrollY / range)) : 0;
    const follow = 1 - Math.exp(-delta * 4);
    camera.position.z += (-progress * TRAVEL - camera.position.z) * follow;
    camera.rotation.y += (-pointer.current.x * 0.05 - camera.rotation.y) * follow;
    camera.rotation.x += (0.14 - pointer.current.y * 0.03 - camera.rotation.x) * follow;
  });

  return null;
}

export default function Scene({ onReady, onLost }: { onReady: () => void; onLost: () => void }) {
  const [quality, setQuality] = useState(readQuality);
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, readQuality().maxDpr));
  const [warm, setWarm] = useState(false);
  const onWarm = useCallback(() => {
    setWarm(true);
    onReady();
  }, [onReady]);
  const [awake, setAwake] = useState(() => !document.hidden);

  useEffect(() => {
    const queries = ["(max-width: 767px)", "(prefers-reduced-motion: reduce)"].map((query) => window.matchMedia(query));
    const refresh = () => {
      const next = readQuality();
      setQuality(next);
      setDpr(Math.min(window.devicePixelRatio, next.maxDpr));
    };
    const onVisibility = () => setAwake(!document.hidden);
    queries.forEach((query) => query.addEventListener("change", refresh));
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      queries.forEach((query) => query.removeEventListener("change", refresh));
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const camera = useMemo(() => ({ position: [0, EYE, 0] as [number, number, number], rotation: [0.14, 0, 0] as [number, number, number], fov: 52, near: 0.1, far: 120 }), []);

  return (
    <Canvas
      flat
      dpr={dpr}
      camera={camera}
      frameloop={!warm || !awake ? "never" : quality.still ? "demand" : "always"}
      gl={{ antialias: !quality.mobile, alpha: false, powerPreference: "high-performance", stencil: false }}
      onCreated={({ gl }) => {
        gl.setClearColor(NIGHT);
        // Reading shader errors forces the driver to finish at once, which undoes the background compile.
        gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
        gl.domElement.addEventListener("webglcontextlost", onLost, { once: true });
      }}
    >
      <fogExp2 attach="fog" args={[NIGHT, FOG_DENSITY]} />
      <AdaptiveSharpness fullDpr={Math.min(window.devicePixelRatio, quality.maxDpr)} setDpr={setDpr} />
      <Atmosphere still={quality.still} warm={warm} />
      <CameraWalk quality={quality} />
      <StoneHall key={quality.mobile ? "mobile" : "desktop"} quality={quality} />
      <Warmup onWarm={onWarm} />
    </Canvas>
  );
}
