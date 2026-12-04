import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { OrganicBoundary } from "./ScrollThread.jsx";
import { SectionHeading } from "./Site.jsx";
import { useMotion } from "./MotionContext.jsx";

gsap.registerPlugin(ScrollTrigger);

const restingRotations = [-5, -3, 3, 5];
const restingOffsets = [12, -8, 12, -8];
const focusedRotations = [-1.5, -1, 1, 1.5];

export default function ScrollReel({ images, services }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const scrollTriggerRef = useRef(null);
  const activeRef = useRef(0);
  const navigationTargetRef = useRef(null);
  const dragRef = useRef(null);
  const dragRafRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const { paused } = useMotion();

  const setActiveSlide = useCallback((index, clearPending = true) => {
    const nextIndex = Math.max(0, Math.min(images.length - 1, index));
    if (clearPending && navigationTargetRef.current === nextIndex) {
      navigationTargetRef.current = null;
    }
    if (activeRef.current === nextIndex) return;

    activeRef.current = nextIndex;
    setActiveIndex(nextIndex);
    Array.from(trackRef.current?.children ?? []).forEach((card, cardIndex) => {
      card.style.zIndex = String(10 - Math.abs(cardIndex - nextIndex));
    });
  }, [images.length]);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!section || !stage || !viewport || !track || !images.length) return undefined;

    if (paused) setActiveSlide(0);

    Array.from(track.children).forEach((card, cardIndex) => {
      card.style.zIndex = String(10 - Math.abs(cardIndex - activeRef.current));
    });
    gsap.set(track, { clearProps: "transform" });
    const media = gsap.matchMedia(section);
    let nativeScrollRaf = 0;

    const clearNavigationTarget = () => {
      navigationTargetRef.current = null;
    };

    const updateIndexFromNativeScroll = () => {
      if (nativeScrollRaf) return;
      nativeScrollRaf = window.requestAnimationFrame(() => {
        nativeScrollRaf = 0;
        const viewportCenter = viewport.getBoundingClientRect().left + viewport.clientWidth / 2;
        let closestIndex = 0;
        let closestDistance = Infinity;

        Array.from(track.children).forEach((card, index) => {
          const cardCenter = card.getBoundingClientRect().left + card.offsetWidth / 2;
          const distance = Math.abs(cardCenter - viewportCenter);
          if (distance < closestDistance) {
            closestIndex = index;
            closestDistance = distance;
          }
        });

        setActiveSlide(closestIndex);
      });
    };

    viewport.addEventListener("scroll", updateIndexFromNativeScroll, { passive: true });
    section.addEventListener("wheel", clearNavigationTarget, { passive: true });
    section.addEventListener("touchstart", clearNavigationTarget, { passive: true });

    if (!paused) {
      media.add("(min-width: 761px)", () => {
        const cards = Array.from(track.children);
        const stepCount = Math.max(1, images.length - 1);
        const compactDeck = window.matchMedia("(max-width: 1100px)").matches;
        const deckStep = window.innerWidth <= 820 ? 0.23 : 0.22;
        const rotations = compactDeck ? [-2, -1, 1, 2] : restingRotations;
        const offsets = compactDeck ? [6, -4, 6, -4] : restingOffsets;

        cards.forEach((card, index) => {
          gsap.set(card, {
            xPercent: -50,
            yPercent: -50,
            rotation: rotations[index] ?? 0,
            y: offsets[index] ?? 0,
            z: -8,
            scale: 0.96,
            opacity: 0.94,
            transformOrigin: "50% 50%",
          });
        });
        if (cards[0]) {
          gsap.set(cards[0], {
            rotation: focusedRotations[0],
            y: 0,
            z: 40,
            scale: 1.02,
            opacity: 1,
          });
        }

        const timeline = gsap.timeline({
          scrollTrigger: {
            id: "production-reel-stack",
            trigger: stage,
            start: "top top",
            end: () => `+=${window.innerHeight * stepCount}`,
            pin: stage,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (trigger) => {
              setActiveSlide(Math.round(trigger.progress * (images.length - 1)));
            },
          },
        });
        scrollTriggerRef.current = timeline.scrollTrigger;

        timeline.to(
          track,
          {
            x: () => -stage.clientWidth * deckStep * (images.length - 1),
            duration: stepCount,
            ease: "none",
          },
          0,
        );

        for (let index = 0; index < images.length - 1; index += 1) {
          const outgoing = cards[index];
          const incoming = cards[index + 1];
          timeline.to(
            outgoing,
            {
              rotation: rotations[index] ?? 0,
              y: offsets[index] ?? 0,
              z: -8,
              scale: 0.96,
              opacity: 0.94,
              duration: 1,
              ease: "none",
            },
            index,
          );
          timeline.to(
            incoming,
            {
              rotation: focusedRotations[index + 1] ?? 0,
              y: 0,
              z: 40,
              scale: 1.02,
              opacity: 1,
              duration: 1,
              ease: "none",
            },
            index,
          );
        }
      });
    }

    return () => {
      viewport.removeEventListener("scroll", updateIndexFromNativeScroll);
      section.removeEventListener("wheel", clearNavigationTarget);
      section.removeEventListener("touchstart", clearNavigationTarget);
      if (nativeScrollRaf) window.cancelAnimationFrame(nativeScrollRaf);
      if (dragRafRef.current) window.cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = 0;
      dragRef.current = null;
      scrollTriggerRef.current = null;
      navigationTargetRef.current = null;
      media.revert();
    };
  }, [images.length, paused, setActiveSlide]);

  function getCurrentSlideIndex() {
    const viewport = viewportRef.current;
    const trigger = scrollTriggerRef.current;
    if (!viewport) return activeRef.current;

    if (!paused && trigger && window.matchMedia("(min-width: 761px)").matches) {
      const progress = Math.max(
        0,
        Math.min(1, (window.scrollY - trigger.start) / Math.max(1, trigger.end - trigger.start)),
      );
      return Math.round(progress * (images.length - 1));
    }

    const viewportCenter = viewport.getBoundingClientRect().left + viewport.clientWidth / 2;
    let closestIndex = 0;
    let closestDistance = Infinity;
    Array.from(trackRef.current?.children ?? []).forEach((card, index) => {
      const cardCenter = card.getBoundingClientRect().left + card.offsetWidth / 2;
      const distance = Math.abs(cardCenter - viewportCenter);
      if (distance < closestDistance) {
        closestIndex = index;
        closestDistance = distance;
      }
    });
    return closestIndex;
  }

  function navigateSlide(direction) {
    const currentIndex = navigationTargetRef.current ?? getCurrentSlideIndex();
    const targetIndex = Math.max(0, Math.min(images.length - 1, currentIndex + direction));
    if (targetIndex === currentIndex) return;

    navigationTargetRef.current = targetIndex;
    setActiveSlide(targetIndex, false);

    const viewport = viewportRef.current;
    const card = trackRef.current?.children[targetIndex];
    if (!viewport || !card) return;

    const trigger = scrollTriggerRef.current;
    if (!paused && trigger && window.matchMedia("(min-width: 761px)").matches) {
      const progress = targetIndex / Math.max(1, images.length - 1);
      window.scrollTo({
        top: trigger.start + progress * (trigger.end - trigger.start),
        behavior: "smooth",
      });
      return;
    }

    const viewportLeft = viewport.getBoundingClientRect().left;
    const cardLeft = card.getBoundingClientRect().left;
    viewport.scrollTo({
      left: Math.max(
        0,
        viewport.scrollLeft + cardLeft - viewportLeft - (viewport.clientWidth - card.offsetWidth) / 2,
      ),
      behavior: paused ? "auto" : "smooth",
    });
  }

  function handleKeyDown(event) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    navigateSlide(event.key === "ArrowRight" ? 1 : -1);
  }

  function handlePointerDown(event) {
    if (event.pointerType === "touch" || event.button !== 0) return;
    navigationTargetRef.current = null;
    const trigger = scrollTriggerRef.current;
    const usePageScroll = !paused && window.matchMedia("(min-width: 761px)").matches && trigger;
    if (usePageScroll && (window.scrollY < trigger.start || window.scrollY > trigger.end)) return;

    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startScroll: usePageScroll ? window.scrollY : viewportRef.current.scrollLeft,
      scrollStart: usePageScroll ? trigger.start : 0,
      scrollEnd: usePageScroll ? trigger.end : 0,
      mode: usePageScroll ? "page" : "native",
      isDragging: false,
    };
  }

  function handlePointerMove(event) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;
    if (!drag.isDragging) {
      if (Math.abs(deltaX) < 7 && Math.abs(deltaY) < 7) return;
      if (Math.abs(deltaY) >= Math.abs(deltaX)) {
        dragRef.current = null;
        return;
      }
      drag.isDragging = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.classList.add("is-dragging");
    }

    event.preventDefault();
    if (drag.mode === "page") {
      const deckStep = window.innerWidth <= 820 ? 0.23 : 0.22;
      const horizontalDistance = Math.max(1, stageRef.current.clientWidth * deckStep * (images.length - 1));
      const scrollRange = drag.scrollEnd - drag.scrollStart;
      drag.pendingScroll = Math.max(
        drag.scrollStart,
        Math.min(drag.scrollEnd, drag.startScroll - (deltaX * scrollRange) / horizontalDistance),
      );
    } else {
      drag.pendingScroll = Math.max(0, drag.startScroll - deltaX);
    }

    if (dragRafRef.current) return;
    dragRafRef.current = window.requestAnimationFrame(() => {
      dragRafRef.current = 0;
      if (!dragRef.current) return;
      if (dragRef.current.mode === "page") {
        window.scrollTo({ top: dragRef.current.pendingScroll, behavior: "instant" });
      } else {
        viewportRef.current.scrollLeft = dragRef.current.pendingScroll;
      }
    });
  }

  function handlePointerUp(event) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (drag.isDragging && drag.pendingScroll !== undefined) {
      if (drag.mode === "page") {
        window.scrollTo({ top: drag.pendingScroll, behavior: "instant" });
      } else {
        viewportRef.current.scrollLeft = drag.pendingScroll;
      }
    }
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    event.currentTarget.classList.remove("is-dragging");
    if (dragRafRef.current) {
      window.cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = 0;
    }
  }

  return (
    <section
      className={`production-reel section-paper home-thread-light organic-boundary-parent${paused ? " is-static" : ""}`}
      id="production-reel"
      ref={sectionRef}
      aria-labelledby="production-reel-title"
    >
      <OrganicBoundary tone="forest" variant={2} />
      <div className="section-wrap production-reel-heading">
        <SectionHeading
          id="production-reel-title"
          eyebrow="Production capabilities"
          title="Production, from prep to post."
          lead="Film and television production, from research and development through delivery."
        />
      </div>
      <div className="production-reel-stage" ref={stageRef}>
        <div className="production-reel-stage-controls">
          <p className="production-reel-count" role="status" aria-live="polite" aria-atomic="true">
            {String(activeIndex + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
          </p>
          <div className="production-reel-controls" role="group" aria-label="Production capability navigation">
            <button
              className="production-reel-arrow"
              type="button"
              aria-label="Previous production capability"
              disabled={activeIndex === 0}
              onClick={() => navigateSlide(-1)}
            >
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <button
              className="production-reel-arrow"
              type="button"
              aria-label="Next production capability"
              disabled={activeIndex === images.length - 1}
              onClick={() => navigateSlide(1)}
            >
              <ArrowRight size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div
          className="production-reel-viewport"
          role="region"
          aria-label="Production capabilities. Use the arrow keys to move between cards."
          aria-roledescription="carousel"
          tabIndex={0}
          ref={viewportRef}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div className="production-reel-track" ref={trackRef}>
            {services.slice(0, images.length).map((service, index) => {
              const image = images[index];
              return (
                <article
                  className={`production-reel-card${activeIndex === index ? " is-current" : ""}`}
                  key={service.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${images.length}`}
                  aria-current={activeIndex === index ? "true" : undefined}
                >
                  <div className="production-reel-card-top">
                    <span className="production-reel-card-count">
                      {String(index + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
                    </span>
                    <span className="production-reel-card-brand">EXCEL MEDIA</span>
                  </div>
                  <figure className="production-reel-card-photo">
                    <picture>
                      <source
                        type="image/webp"
                        srcSet={image.optimizedSrcSet}
                        sizes="(max-width: 760px) 82vw, (max-width: 1023px) 28vw, 32vw"
                      />
                      <img
                        src={image.src}
                        alt={image.alt}
                        width={image.width}
                        height={image.height}
                        loading="lazy"
                        decoding="async"
                        draggable="false"
                      />
                    </picture>
                  </figure>
                  <div className="production-reel-card-copy">
                    <span className="production-reel-card-category">Capabilities</span>
                    <h3>{service.title}</h3>
                  </div>
                  <p className="production-reel-card-description">{service.summary}</p>
                </article>
              );
            })}
          </div>
        </div>
      </div>
      <div className="production-reel-footer section-wrap" aria-hidden="true">
        <span>Camera crews</span>
        <span>South Asia</span>
        <span>Production to post</span>
      </div>
    </section>
  );
}
