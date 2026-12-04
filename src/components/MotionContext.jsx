import { createContext, useContext, useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useReducedMotion } from "framer-motion";

const MotionContext = createContext(null);

export function MotionProvider({ children }) {
  const prefersReducedMotion = useReducedMotion();
  const [motionOverride, setMotionOverride] = useState(null);
  const paused = motionOverride ?? Boolean(prefersReducedMotion);

  useEffect(() => {
    document.documentElement.dataset.motionPaused = String(paused);
    document.documentElement.dataset.motionOverride =
      motionOverride === null ? "system" : motionOverride ? "pause" : "play";
  }, [motionOverride, paused]);

  useEffect(() => {
    const updateVisibility = () => {
      document.documentElement.dataset.pageHidden = String(document.hidden);
    };

    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  function toggleMotion() {
    setMotionOverride(!paused);
  }

  return (
    <MotionContext.Provider value={{ paused, toggleMotion }}>
      {children}
    </MotionContext.Provider>
  );
}

export function useMotion() {
  const context = useContext(MotionContext);
  if (!context) {
    throw new Error("useMotion must be used inside MotionProvider.");
  }
  return context;
}

export function MotionToggle({ className = "" }) {
  const { paused, toggleMotion } = useMotion();
  return (
    <button
      className={`motion-control ${className}`.trim()}
      type="button"
      aria-label={paused ? "Play motion" : "Pause motion"}
      aria-pressed={paused}
      onClick={toggleMotion}
    >
      {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
      <span>{paused ? "Play motion" : "Pause motion"}</span>
    </button>
  );
}
