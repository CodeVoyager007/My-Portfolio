"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { gsap, REDUCED_MOTION, ScrollTrigger } from "@/lib/motion";

/** Smooth wheel scrolling, driven by GSAP's ticker so ScrollTrigger stays in sync. Touch keeps native scrolling. */
const SmoothScroll = () => {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const reduced = window.matchMedia(REDUCED_MOTION);
    let stop: (() => void) | undefined;

    const start = () => {
      const lenis = new Lenis({ autoRaf: false, lerp: 0.1, anchors: true });
      const tick = (time: number) => lenis.raf(time * 1000);
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      lenisRef.current = lenis;

      return () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenisRef.current = null;
      };
    };

    const apply = () => {
      stop?.();
      stop = reduced.matches ? undefined : start();
    };

    apply();
    reduced.addEventListener("change", apply);
    return () => {
      reduced.removeEventListener("change", apply);
      stop?.();
    };
  }, []);

  // Drop leftover wheel momentum when the route changes, keeping the position Next.js restored.
  useEffect(() => {
    lenisRef.current?.scrollTo(window.scrollY, { immediate: true, force: true });
    ScrollTrigger.refresh();
  }, [pathname]);

  return null;
};

export default SmoothScroll;
