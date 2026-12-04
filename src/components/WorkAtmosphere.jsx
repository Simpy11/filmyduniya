import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "framer-motion";
import { useMotion } from "./MotionContext.jsx";

gsap.registerPlugin(ScrollTrigger);

const particles = [
  ["9%", "17%", "0s"],
  ["24%", "42%", "2.4s"],
  ["53%", "19%", "1.3s"],
  ["72%", "55%", "3.2s"],
  ["88%", "31%", "0.8s"],
  ["37%", "71%", "4.1s"],
];

const imageLayers = [
  {
    src: "/images/stills/still-01.jpg",
    className: "work-atmosphere__plate--left-camera",
    depth: "0.76",
  },
  {
    src: "/images/stock/services-intro.jpg",
    className: "work-atmosphere__plate--left-crew",
    depth: "0.48",
  },
  {
    src: "/images/stock/home-hero.jpg",
    className: "work-atmosphere__plate--camera",
    depth: "0.88",
  },
  {
    src: "/images/stills/still-05.jpg",
    className: "work-atmosphere__plate--crew",
    depth: "0.38",
  },
];

const perforations = Array.from({ length: 6 }, (_, index) => index);
const scrollDistances = [-132, 82, -106, 118, -72];

export default function WorkAtmosphere({ pageRef }) {
  const { paused } = useMotion();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const page = pageRef.current;
    const atmosphere = page?.querySelector(".work-atmosphere");
    if (!page || !atmosphere) return undefined;

    const canAnimate = !paused && !prefersReducedMotion;
    const media = gsap.matchMedia(page);
    let ambientTweens = [];

    const setMotionPaused = () => {
      const inactive = document.hidden || !canAnimate;
      page.classList.toggle("work-page--motion-paused", inactive);
      ambientTweens.forEach((tween) => tween.paused(inactive));
    };

    if (canAnimate) {
      media.add(
        {
          desktop: "(min-width: 761px)",
          mobile: "(max-width: 760px)",
        },
        ({ conditions }) => {
          const isDesktop = conditions.desktop;
          const localAmbientTweens = [];
          ambientTweens = localAmbientTweens;

          gsap
            .utils
            .toArray("[data-work-float]", atmosphere)
            .filter((element) => element.getClientRects().length > 0)
            .forEach((element, index) => {
              const distance = isDesktop ? 1 : 0.45;
              localAmbientTweens.push(
                gsap.to(element, {
                  x: (index % 2 === 0 ? 11 : -13) * distance,
                  y: (index % 2 === 0 ? -19 : 16) * distance,
                  rotation: (index % 2 === 0 ? -1.8 : 1.5) * distance,
                  duration: index % 2 === 0 ? 8 : 10,
                  ease: "sine.inOut",
                  repeat: -1,
                  yoyo: true,
                  delay: index * 0.55,
                }),
              );
            });

          const scrollTargets = gsap
            .utils
            .toArray("[data-work-scroll]", atmosphere)
            .filter((element) => element.getClientRects().length > 0);
          const scrollTimeline = gsap.timeline({
            scrollTrigger: {
              trigger: page,
              start: "top top",
              end: "bottom bottom",
              scrub: isDesktop ? 0.35 : 0.2,
            },
          });
          scrollTargets.forEach((element, index) => {
            const distance = isDesktop ? 1 : 0.45;
            scrollTimeline.to(
              element,
              {
                y: scrollDistances[index % scrollDistances.length] * distance,
                scale: 1 + (index % 2 === 0 ? 0.055 : 0.025) * distance,
                ease: "none",
                duration: 1,
              },
              0,
            );
          });

          const openingFrames = gsap
            .utils
            .toArray(
              ".work-atmosphere__plate--left-camera .work-atmosphere__float-layer, .work-atmosphere__plate--left-crew .work-atmosphere__float-layer, .work-atmosphere__plate--camera .work-atmosphere__float-layer",
              atmosphere,
            )
            .filter((element) => element.getClientRects().length > 0);
          if (openingFrames.length) {
            gsap.fromTo(
              openingFrames,
              { opacity: 0.82, scale: 0.94 },
              {
                opacity: 1,
                scale: 1,
                duration: 1.15,
                stagger: 0.12,
                ease: "power3.out",
              },
            );
          }

          const intro = page.querySelector(".page-intro");
          const introImage = intro?.querySelector(".page-intro-image");
          const introBackdrop = intro?.querySelector(".page-intro-image-stack__back");
          if (introImage) {
            gsap.fromTo(
              introImage,
              { scale: 0.975, opacity: 0.72 },
              {
                scale: 1,
                opacity: 1,
                duration: 1.15,
                delay: 0.12,
                ease: "power3.out",
              },
            );
            gsap.to(introImage, {
              y: isDesktop ? -30 : -12,
              scale: isDesktop ? 1.025 : 1.01,
              ease: "none",
              scrollTrigger: {
                trigger: intro,
                start: "top top",
                end: "bottom top",
                scrub: isDesktop ? 0.3 : 0.15,
              },
            });
          }
          if (introBackdrop) {
            gsap.to(introBackdrop, {
              y: isDesktop ? 34 : 14,
              ease: "none",
              scrollTrigger: {
                trigger: intro,
                start: "top top",
                end: "bottom top",
                scrub: isDesktop ? 0.35 : 0.2,
              },
            });
          }

          const stillsSection = page.querySelector(".work-stills");
          const stillFrames = gsap.utils.toArray(".work-stills .still-button", page);
          if (stillsSection && stillFrames.length) {
            gsap.fromTo(
              stillFrames,
              { opacity: 0.78, scale: 0.975 },
              {
                opacity: 1,
                scale: 1,
                duration: 0.85,
                stagger: 0.065,
                ease: "power2.out",
                scrollTrigger: {
                  trigger: stillsSection,
                  start: "top 78%",
                  once: true,
                },
              },
            );
          }

          let pointerCleanup = () => {};
          if (isDesktop && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
            const pointerItems = Array.from(atmosphere.querySelectorAll("[data-work-pointer]"));
            const pointerBindings = pointerItems.map((element) => {
              const depth = Number(element.dataset.depth) || 0.3;
              return {
                x: gsap.quickTo(element, "x", { duration: 0.9, ease: "power3.out" }),
                y: gsap.quickTo(element, "y", { duration: 0.9, ease: "power3.out" }),
                rotateX: gsap.quickTo(element, "rotationX", {
                  duration: 1.1,
                  ease: "power3.out",
                }),
                rotateY: gsap.quickTo(element, "rotationY", {
                  duration: 1.1,
                  ease: "power3.out",
                }),
                depth,
              };
            });
            let pointerFrame = 0;
            let latestPointer = { x: 0, y: 0 };
            const updatePointer = () => {
              pointerFrame = 0;
              pointerBindings.forEach((binding) => {
                binding.x(latestPointer.x * binding.depth * 38);
                binding.y(latestPointer.y * binding.depth * 28);
                binding.rotateX(-latestPointer.y * binding.depth * 4);
                binding.rotateY(latestPointer.x * binding.depth * 6);
              });
            };
            const onPointerMove = (event) => {
              latestPointer = {
                x: (event.clientX / window.innerWidth - 0.5) * 2,
                y: (event.clientY / window.innerHeight - 0.5) * 2,
              };
              if (!pointerFrame) pointerFrame = window.requestAnimationFrame(updatePointer);
            };
            const resetPointer = () => {
              latestPointer = { x: 0, y: 0 };
              if (pointerFrame) window.cancelAnimationFrame(pointerFrame);
              updatePointer();
            };
            page.addEventListener("pointermove", onPointerMove, { passive: true });
            page.addEventListener("pointerleave", resetPointer);
            pointerCleanup = () => {
              page.removeEventListener("pointermove", onPointerMove);
              page.removeEventListener("pointerleave", resetPointer);
              if (pointerFrame) window.cancelAnimationFrame(pointerFrame);
              pointerBindings.forEach(({ x, y, rotateX, rotateY }) => {
                [x, y, rotateX, rotateY].forEach((quickTo) => quickTo.tween?.kill());
              });
            };
          }

          setMotionPaused();
          return () => {
            pointerCleanup();
            if (ambientTweens === localAmbientTweens) ambientTweens = [];
          };
        },
      );
    }

    setMotionPaused();
    document.addEventListener("visibilitychange", setMotionPaused);

    return () => {
      document.removeEventListener("visibilitychange", setMotionPaused);
      page.classList.remove("work-page--motion-paused");
      media.revert();
    };
  }, [pageRef, paused, prefersReducedMotion]);

  return (
    <div className="work-atmosphere" aria-hidden="true">
      <div className="work-atmosphere__light work-atmosphere__light--field" />
      <div className="work-atmosphere__light work-atmosphere__light--beam" />
      <div
        className="work-atmosphere__gate"
        data-work-float
        data-work-scroll
        data-work-pointer
        data-depth="0.22"
      >
        <span className="work-atmosphere__gate-cross" />
      </div>
      <div className="work-atmosphere__streak work-atmosphere__streak--one" />
      <div className="work-atmosphere__streak work-atmosphere__streak--two" />
      {imageLayers.map((image, index) => (
        <figure
          className={`work-atmosphere__plate ${image.className}`}
          data-work-scroll
          key={image.src}
        >
          <div
            className="work-atmosphere__pointer-layer"
            data-work-pointer
            data-depth={image.depth}
          >
            <div className="work-atmosphere__float-layer" data-work-float>
              <div className="work-atmosphere__sprockets work-atmosphere__sprockets--top">
                {perforations.map((hole) => (
                  <i key={`top-${hole}`} />
                ))}
              </div>
              <img
                src={image.src}
                alt=""
                loading={index < 3 ? "eager" : "lazy"}
                decoding="async"
              />
              <span className="work-atmosphere__frame-corners" />
              <div className="work-atmosphere__sprockets work-atmosphere__sprockets--bottom">
                {perforations.map((hole) => (
                  <i key={`bottom-${hole}`} />
                ))}
              </div>
            </div>
          </div>
        </figure>
      ))}
      <div className="work-atmosphere__dust">
        {particles.map(([left, top, delay], index) => (
          <i key={index} style={{ left, top, animationDelay: delay }} />
        ))}
      </div>
    </div>
  );
}
