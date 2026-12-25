import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** The one easing used across the site. Keep in step with --ease in globals.css. */
export const EASE_POINTS = [0.16, 1, 0.3, 1] as const;
export const EASE = "lantern";
export const DURATION = { fast: 0.6, base: 0.9, slow: 1.2 } as const;

export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

gsap.registerPlugin(ScrollTrigger, CustomEase);
CustomEase.create(EASE, "M0,0 C0.16,1 0.3,1 1,1");
gsap.defaults({ ease: EASE, duration: DURATION.base });
ScrollTrigger.config({ ignoreMobileResize: true });

export { gsap, ScrollTrigger };
