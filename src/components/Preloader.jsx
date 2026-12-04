import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import "./Preloader.css";

const STORAGE_KEY = "excel-flim-preloader-seen";
const BRAND = "EXCEL-FLIM";

function hasSeenPreloader() {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function markPreloaderSeen() {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, "true");
  } catch {
    // The animation still completes if session storage is unavailable.
  }
}

function waitForEssentialAssets(signal, timeoutMs) {
  const visibleImages = Array.from(document.images).filter((image) => {
    if (image.loading === "lazy") return false;
    const bounds = image.getBoundingClientRect();
    return (
      bounds.bottom > 0 &&
      bounds.top < window.innerHeight &&
      bounds.right > 0 &&
      bounds.left < window.innerWidth
    );
  });
  const pendingImages = visibleImages.filter((image) => !image.complete);
  const fontsPending = Boolean(document.fonts);

  return new Promise((resolve) => {
    let remaining = pendingImages.length + Number(fontsPending);
    let settled = false;
    let timeout;
    const imageController = new AbortController();

    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      signal.removeEventListener("abort", finish);
      imageController.abort();
      resolve();
    };

    const assetReady = () => {
      if (settled) return;
      remaining -= 1;
      if (remaining <= 0) finish();
    };

    if (signal.aborted) {
      finish();
      return;
    }

    signal.addEventListener("abort", finish, { once: true });
    timeout = window.setTimeout(finish, timeoutMs);

    pendingImages.forEach((image) => {
      image.addEventListener("load", assetReady, {
        once: true,
        signal: imageController.signal,
      });
      image.addEventListener("error", assetReady, {
        once: true,
        signal: imageController.signal,
      });
    });

    if (fontsPending) {
      document.fonts.ready.then(assetReady, assetReady);
    }

    if (remaining === 0) finish();
  });
}

export default function Preloader({ children }) {
  const [visible, setVisible] = useState(() => !hasSeenPreloader());
  const preloaderRef = useRef(null);
  const percentageRef = useRef(null);
  const progressRef = useRef(null);

  useEffect(() => {
    if (!visible || !preloaderRef.current) return undefined;

    const preloader = preloaderRef.current;
    const controller = new AbortController();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const progress = { value: 0 };
    let active = true;
    let minimumTimer;
    let finishTimer;
    let progressTween;
    let completionTween;
    let exitTween;
    let animationContext;

    const pauseAnimationsWhenHidden = () => {
      const shouldPause = document.hidden;
      animationContext?.getTweens().forEach((tween) => tween.paused(shouldPause));
      completionTween?.paused(shouldPause);
      exitTween?.paused(shouldPause);
    };

    markPreloaderSeen();
    document.body.classList.add("preloader-active");

    const renderProgress = () => {
      if (percentageRef.current) {
        percentageRef.current.textContent = `${Math.round(progress.value)}%`;
      }
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress.value / 100})`;
      }
    };

    if (reducedMotion) {
      progress.value = 100;
      renderProgress();
    } else {
      animationContext = gsap.context(() => {
        gsap.fromTo(
          ".preloader-frame",
          { scale: 0.96, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.8, ease: "power3.out" },
        );
        gsap.fromTo(
          ".preloader-letter",
          { yPercent: 115, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.055,
            delay: 0.18,
            ease: "power4.out",
          },
        );
        gsap.to(".preloader-aperture", {
          rotation: 360,
          duration: 2.2,
          ease: "none",
          repeat: -1,
        });
        gsap.fromTo(
          ".preloader-light-sweep",
          { xPercent: -120, opacity: 0 },
          {
            xPercent: 250,
            opacity: 1,
            duration: 1.7,
            ease: "none",
            repeat: -1,
            repeatDelay: 0.25,
          },
        );
        progressTween = gsap.to(progress, {
          value: 86,
          duration: 1.55,
          delay: 0.12,
          ease: "power2.out",
          onUpdate: renderProgress,
        });
      }, preloader);
      document.addEventListener("visibilitychange", pauseAnimationsWhenHidden);
      pauseAnimationsWhenHidden();
    }

    const minimumDuration = reducedMotion ? 300 : 1650;
    const minimumTime = new Promise((resolve) => {
      minimumTimer = window.setTimeout(resolve, minimumDuration);
    });

    Promise.all([
      waitForEssentialAssets(controller.signal, reducedMotion ? 1200 : 2600),
      minimumTime,
    ]).then(() => {
      if (!active) return;

      if (reducedMotion) {
        finishTimer = window.setTimeout(() => {
          if (!active) return;
          document.body.classList.remove("preloader-active");
          setVisible(false);
        }, 120);
        return;
      }

      progressTween?.kill();
      completionTween = gsap.to(progress, {
        value: 100,
        duration: 0.42,
        ease: "power2.out",
        onUpdate: renderProgress,
        onComplete: () => {
          exitTween = gsap.to(preloader, {
            yPercent: -100,
            duration: 0.78,
            ease: "power4.inOut",
            onComplete: () => {
              if (!active) return;
              document.body.classList.remove("preloader-active");
              setVisible(false);
            },
          });
          exitTween.paused(document.hidden);
        },
      });
      completionTween.paused(document.hidden);
    });

    return () => {
      active = false;
      controller.abort();
      document.removeEventListener("visibilitychange", pauseAnimationsWhenHidden);
      window.clearTimeout(minimumTimer);
      window.clearTimeout(finishTimer);
      progressTween?.kill();
      completionTween?.kill();
      exitTween?.kill();
      animationContext?.revert();
      document.body.classList.remove("preloader-active");
    };
  }, [visible]);

  return (
    <>
      <div
        className="preloader-site-content"
        inert={visible}
        aria-hidden={visible ? "true" : undefined}
        aria-busy={visible}
      >
        {children}
      </div>
      {visible && (
        <div
          className="cinematic-preloader"
          ref={preloaderRef}
          role="status"
          aria-label="Loading EXCEL-FLIM"
          aria-live="polite"
        >
          <div className="preloader-panel">
            <div className="preloader-frame" aria-hidden="true">
              <span className="preloader-light-sweep" />
            </div>
            <div className="preloader-aperture" aria-hidden="true">
              <span />
            </div>
            <h1 className="preloader-wordmark" aria-label={BRAND}>
              {Array.from(BRAND).map((letter, index) => (
                <span
                  className={`preloader-letter${letter === "-" ? " preloader-letter--accent" : ""}`}
                  aria-hidden="true"
                  key={`${letter}-${index}`}
                >
                  {letter}
                </span>
              ))}
            </h1>
            <div className="preloader-progress" aria-hidden="true">
              <div className="preloader-progress-meta">
                <span>Preparing the frame</span>
                <span ref={percentageRef}>0%</span>
              </div>
              <div className="preloader-progress-track">
                <span ref={progressRef} />
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
