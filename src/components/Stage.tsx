"use client";

import { Component, useCallback, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import "./styles/Stage.css";

const Scene = dynamic(() => import("@/three/Scene"), { ssr: false });

/**
 * Runs the callback once the browser has really shown the page. Starting WebGL blocks the page while
 * the graphics process wakes up, so it must never come before the text.
 */
function afterFirstPaint(callback: () => void) {
  let frame = 0;
  let observer: PerformanceObserver | undefined;
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    window.clearTimeout(timer);
    observer?.disconnect();
    frame = requestAnimationFrame(callback);
  };
  // Browsers that do not report paint times start here instead.
  const timer = window.setTimeout(run, 2500);

  const painted = (entries: PerformanceEntryList) => entries.some((entry) => entry.name === "first-contentful-paint");
  if (painted(performance.getEntriesByType("paint"))) run();
  else if (typeof PerformanceObserver !== "undefined") {
    observer = new PerformanceObserver((list) => {
      if (painted(list.getEntries())) run();
    });
    observer.observe({ type: "paint", buffered: true });
  }

  return () => {
    done = true;
    window.clearTimeout(timer);
    cancelAnimationFrame(frame);
    observer?.disconnect();
  };
}

function hasWebGL() {
  try {
    const context = document.createElement("canvas").getContext("webgl2");
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    return Boolean(context);
  } catch {
    return false;
  }
}

class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * The 3D room behind every page. It loads only after the page text has painted, and the page
 * works without it: the painted candlelight in Stage.css stays when WebGL is missing or fails.
 */
export default function Stage() {
  const [state, setState] = useState<"waiting" | "loading" | "ready" | "none">("waiting");
  const onReady = useCallback(() => setState("ready"), []);
  const onFail = useCallback(() => setState("none"), []);

  useEffect(() => {
    return afterFirstPaint(() => setState(hasWebGL() ? "loading" : "none"));
  }, []);

  return (
    <div className="stage" data-state={state} aria-hidden="true">
      {(state === "loading" || state === "ready") && (
        <SceneBoundary onError={onFail}>
          <div className="stage-canvas">
            <Scene onReady={onReady} onLost={onFail} />
          </div>
        </SceneBoundary>
      )}
      <div className="stage-shade" />
    </div>
  );
}
