import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import { stills } from "../data/content.js";
import { useMotion } from "./MotionContext.jsx";

function ScrollMomentImage({ image, loading }) {
  const ref = useRef(null);
  const { paused } = useMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [18, -18]);

  return (
    <motion.div
      className="still-scroll-motion"
      ref={ref}
      style={{ y: paused ? 0 : y }}
    >
      <img src={image.src} alt={image.alt} loading={loading} />
    </motion.div>
  );
}

export default function StillsGallery({
  images = stills,
  limit = images.length,
  variant = "",
  parallaxIndex = -1,
}) {
  const [activeIndex, setActiveIndex] = useState(null);
  const closeRef = useRef(null);
  const previousFocus = useRef(null);
  const visibleImages = images.slice(0, limit);

  useEffect(() => {
    if (activeIndex === null) return undefined;
    previousFocus.current = document.activeElement;
    closeRef.current?.focus();
    document.body.classList.add("lightbox-is-open");

    const onKeyDown = (event) => {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowRight") {
        setActiveIndex((index) => (index + 1) % visibleImages.length);
      }
      if (event.key === "ArrowLeft") {
        setActiveIndex((index) => (index - 1 + visibleImages.length) % visibleImages.length);
      }
      if (event.key === "Tab") {
        const controls = Array.from(
          document.querySelectorAll(".lightbox button:not([disabled])"),
        );
        if (controls.length === 0) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.classList.remove("lightbox-is-open");
      previousFocus.current?.focus?.();
    };
  }, [activeIndex, visibleImages.length]);

  const step = (direction) => {
    setActiveIndex((index) => (index + direction + visibleImages.length) % visibleImages.length);
  };

  return (
    <>
      <div className={`stills-grid${variant ? ` stills-grid--${variant}` : ""}`}>
        {visibleImages.map((image, index) => (
          <button
            className={`still-button still-button--${(index % 5) + 1}`}
            key={image.src}
            type="button"
            aria-label={`Open illustrative production photograph ${index + 1}`}
            onClick={() => setActiveIndex(index)}
          >
            {index === parallaxIndex ? (
              <ScrollMomentImage image={image} loading={index > 2 ? "lazy" : "eager"} />
            ) : (
              <img src={image.src} alt={image.alt} loading={index > 2 ? "lazy" : "eager"} />
            )}
          </button>
        ))}
      </div>
      {activeIndex !== null && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Illustrative production photograph viewer"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setActiveIndex(null);
          }}
        >
          <button
            ref={closeRef}
            className="lightbox-close"
            type="button"
            aria-label="Close photograph"
            onClick={() => setActiveIndex(null)}
          >
            <X size={24} />
          </button>
          <button
            className="lightbox-arrow lightbox-arrow--prev"
            type="button"
            aria-label="Previous photograph"
            onClick={() => step(-1)}
          >
            <ArrowLeft size={24} />
          </button>
          <img src={visibleImages[activeIndex].src} alt={visibleImages[activeIndex].alt} />
          <button
            className="lightbox-arrow lightbox-arrow--next"
            type="button"
            aria-label="Next photograph"
            onClick={() => step(1)}
          >
            <ArrowRight size={24} />
          </button>
          <p className="lightbox-count" aria-live="polite">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(visibleImages.length).padStart(2, "0")}
          </p>
        </div>
      )}
    </>
  );
}
