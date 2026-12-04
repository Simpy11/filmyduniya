import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "./MotionContext.jsx";
import "./ScrollThread.css";

gsap.registerPlugin(ScrollTrigger);

const threadPath =
  "M30 20 C28 90 27 130 30 190 S34 285 30 360 S27 450 29 525 S34 615 30 690 S27 785 29 855 S33 930 30 980";

const boundaryPaths = [
  "M0 0H1440V36 C1280 50 1150 18 1000 32 S720 57 560 36 S230 20 0 45Z",
  "M0 0H1440V28 C1280 14 1180 48 1020 37 S760 18 600 42 S250 58 0 33Z",
  "M0 0H1440V42 C1280 34 1140 10 980 26 S720 59 550 41 S230 14 0 52Z",
  "M0 0H1440V31 C1300 52 1200 42 1040 22 S760 21 610 44 S300 54 0 28Z",
  "M0 0H1440V47 C1280 56 1160 24 980 33 S720 37 540 18 S220 39 0 34Z",
];

export function OrganicBoundary({ tone, variant = 0 }) {
  const fill = tone === "forest" ? "#001A0B" : "#F3EFE6";
  const path = boundaryPaths[variant % boundaryPaths.length];

  return (
    <svg
      className="organic-boundary"
      viewBox="0 0 1440 96"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path d={path} fill={fill} />
    </svg>
  );
}

export default function ScrollThread() {
  const svgRef = useRef(null);
  const pathRef = useRef(null);
  const progressPathRef = useRef(null);
  const markerRef = useRef(null);
  const { paused } = useMotion();

  useEffect(() => {
    const svg = svgRef.current;
    const path = pathRef.current;
    const progressPath = progressPathRef.current;
    const marker = markerRef.current;
    if (!svg || !path || !progressPath || !marker) return undefined;

    const pathLength = path.getTotalLength();
    let scaleX = 1;
    let scaleY = 1;
    let active = true;
    let context;
    let refreshFrame;

    const updateScale = () => {
      scaleX = Math.max(svg.clientWidth, 1) / 120;
      scaleY = Math.max(svg.clientHeight, 1) / 1000;
    };

    const setProgress = (progress) => {
      const boundedProgress = Math.max(0, Math.min(1, progress));
      const point = path.getPointAtLength(pathLength * boundedProgress);

      marker.setAttribute(
        "transform",
        `translate(${point.x} ${point.y}) scale(${1 / scaleX} ${1 / scaleY})`,
      );
      progressPath.style.strokeDashoffset = String(pathLength * (1 - boundedProgress));
    };

    const getPageProgress = () => {
      const maxScroll = ScrollTrigger.maxScroll(window);
      return maxScroll > 0 ? window.scrollY / maxScroll : 0;
    };

    progressPath.style.strokeDasharray = String(pathLength);
    progressPath.style.strokeDashoffset = String(pathLength);
    updateScale();
    setProgress(getPageProgress());

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!paused && !reducedMotion) {
      context = gsap.context(() => {
        const playhead = { progress: 0 };
        gsap.to(playhead, {
          progress: 1,
          ease: "none",
          onUpdate: () => setProgress(playhead.progress),
          scrollTrigger: {
            trigger: document.documentElement,
            start: 0,
            end: "max",
            scrub: 0.35,
            invalidateOnRefresh: true,
            onRefresh: (trigger) => setProgress(trigger.progress),
          },
        });
      }, svg);

      refreshFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    }

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(() => {
            if (!active) return;
            updateScale();
            if (paused || reducedMotion) {
              setProgress(getPageProgress());
              return;
            }
            if (refreshFrame) window.cancelAnimationFrame(refreshFrame);
            refreshFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh());
          });
    resizeObserver?.observe(svg);
    resizeObserver?.observe(document.querySelector("#main") || document.body);

    return () => {
      active = false;
      if (refreshFrame) window.cancelAnimationFrame(refreshFrame);
      resizeObserver?.disconnect();
      context?.revert();
    };
  }, [paused]);

  return (
    <svg
      className={`scroll-thread${paused ? " is-paused" : ""}`}
      ref={svgRef}
      viewBox="0 0 120 1000"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path className="scroll-thread__base" d={threadPath} ref={pathRef} />
      <path className="scroll-thread__progress" d={threadPath} ref={progressPathRef} />
      <g className="scroll-thread__marker" ref={markerRef}>
        <circle className="scroll-thread__halo" r="8" />
        <circle className="scroll-thread__core" r="4" />
        <circle className="scroll-thread__centre" r="2" />
      </g>
    </svg>
  );
}
