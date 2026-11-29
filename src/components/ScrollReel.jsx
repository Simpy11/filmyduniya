import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { OrganicBoundary } from "./ScrollThread.jsx";
import { SectionHeading } from "./Site.jsx";
import { useMotion } from "./MotionContext.jsx";

gsap.registerPlugin(ScrollTrigger);

export default function ScrollReel({ images }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const activeRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const { paused } = useMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return undefined;

    gsap.set(track, { clearProps: "transform" });
    if (paused || window.matchMedia("(max-width: 760px)").matches) {
      return undefined;
    }

    const context = gsap.context(() => {
      const reelTween = gsap.to(track, {
        x: () => -Math.max(0, track.scrollWidth - window.innerWidth),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top 70%",
          end: "bottom 30%",
          scrub: 0.8,
          invalidateOnRefresh: true,
          onUpdate: (trigger) => {
            const nextIndex = Math.min(
              images.length - 1,
              Math.floor(trigger.progress * images.length),
            );
            if (nextIndex !== activeRef.current) {
              activeRef.current = nextIndex;
              setActiveIndex(nextIndex);
            }
          },
        },
      });

      gsap.utils.toArray(".production-reel-frame img", section).forEach((image) => {
        gsap.fromTo(
          image,
          { scale: 1.08, clipPath: "inset(5% 0% 5%)" },
          {
            scale: 1,
            clipPath: "inset(0% 0% 0%)",
            ease: "none",
            scrollTrigger: {
              trigger: image.closest(".production-reel-frame"),
              containerAnimation: reelTween,
              start: "left 90%",
              end: "right 15%",
              scrub: true,
            },
          },
        );
      });
    }, section);

    return () => {
      context.revert();
      ScrollTrigger.refresh();
    };
  }, [images.length, paused]);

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
          eyebrow="Production photography"
          title="The work around the frame."
          lead="Illustrative photographs of camera crews, filming locations and post-production."
        />
        <p className="production-reel-count" aria-hidden="true">
          {String(activeIndex + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
        </p>
      </div>
      <div
        className="production-reel-viewport"
        role="region"
        aria-label="Production photographs. Scroll horizontally when motion is paused or on a small screen."
        tabIndex={0}
      >
        <div className="production-reel-track" ref={trackRef}>
          {images.map((image, index) => (
            <figure className="production-reel-frame" key={image.src}>
              <img
                src={image.src}
                alt={image.alt}
                loading={index === 0 ? "eager" : "lazy"}
              />
            </figure>
          ))}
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
