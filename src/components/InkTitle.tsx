"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { SPELL_EFFECTS } from "@/data/effects";
import { gsap, EASE, REDUCED_MOTION } from "@/lib/motion";
import "./styles/InkTitle.css";

// Titles already written in this visit. Filled only in the browser, so server markup never changes.
const written = new Set<string>();

const TRAIL_SECONDS = 0.55;
const INK_SECONDS = 0.9;

interface InkTitleProps {
  /** Unique name of this title, so its light trail plays once per visit. */
  name: string;
  className?: string;
  children: ReactNode;
}

/**
 * A page title that spreads like ink into parchment. The sweep is plain CSS, so the title shows even
 * without JavaScript. JavaScript only adds the ragged ink edge.
 */
export default function InkTitle({ name, className, children }: InkTitleProps) {
  const id = `ink${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const textRef = useRef<HTMLSpanElement>(null);
  const edgeRef = useRef<SVGFEFuncAElement>(null);
  const [trail] = useState(() => SPELL_EFFECTS && !written.has(name));

  useLayoutEffect(() => {
    const text = textRef.current;
    const edge = edgeRef.current;
    if (!text || !edge || window.matchMedia(REDUCED_MOTION).matches) return;

    // Noise plus a rising offset, sharpened by a steep slope, gives an uneven edge that fills in.
    const ink = { amount: 0 };
    const draw = () => edge.setAttribute("intercept", String(-4.6 + ink.amount * 5.4));
    draw();
    text.style.filter = `url(#${id})`;
    const tween = gsap.to(ink, {
      amount: 1,
      duration: INK_SECONDS,
      delay: trail ? TRAIL_SECONDS * 0.6 : 0,
      ease: EASE,
      onUpdate: draw,
      onComplete: () => {
        text.style.filter = "";
      },
    });
    return () => {
      tween.kill();
      text.style.filter = "";
    };
  }, [id, trail]);

  useEffect(() => {
    written.add(name);
  }, [name]);

  return (
    <h1 className={`ink-title ${className ?? ""}`} data-trail={trail || undefined}>
      <span className="ink-line">
        <span ref={textRef} className="ink-text">
          {children}
        </span>
        {trail && (
          <span className="ink-trail" aria-hidden="true">
            <svg viewBox="0 0 600 100" preserveAspectRatio="none">
              <path
                d="M4 62 C40 10 62 14 66 52 S96 92 128 48 S176 18 190 54 S226 88 262 46 S312 16 326 56 S368 86 398 44 S446 20 462 56 S506 82 596 34"
              />
            </svg>
            <i /><i /><i /><i /><i />
          </span>
        )}
      </span>
      <svg className="ink-defs" aria-hidden="true" focusable="false">
        <filter id={id} x="-5%" y="-15%" width="110%" height="130%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="grain" />
          <feComponentTransfer in="grain" result="spread">
            <feFuncA ref={edgeRef} type="linear" slope="7" intercept="4" />
          </feComponentTransfer>
          <feComposite in="SourceGraphic" in2="spread" operator="in" />
        </filter>
      </svg>
    </h1>
  );
}
