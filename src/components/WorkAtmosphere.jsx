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
    const ambientTweens = [];
    let context;
    let pointerBindings = [];
    let cleanupPointer = () => {};

    const setMotionPaused = () => {
      const inactive = document.hidden || !canAnimate;
      page.classList.toggle("work-page--motion-paused", inactive);
      ambientTweens.forEach((tween) => tween.paused(inactive));
    };

    if (canAnimate) {
      context = gsap.context(() => {
        gsap.utils.toArray("[data-work-float]", atmosphere).forEach((element, index) => {
          ambientTweens.push(
            gsap.to(element, {
              x: index % 2 === 0 ? 11 : -13,
              y: index % 2 === 0 ? -19 : 16,
              rotation: index % 2 === 0 ? -1.8 : 1.5,
              duration: index % 2 === 0 ? 8 : 10,
              ease: "sine.inOut",
              repeat: -1,
              yoyo: true,
              delay: index * 0.55,
            }),
          );
        });

        gsap.utils.toArray("[data-work-scroll]", atmosphere).forEach((element, index) => {
          gsap.fromTo(
            element,
            { y: 0, scale: 1 },
            {
              y: scrollDistances[index % scrollDistances.length],
              scale: index % 2 === 0 ? 1.055 : 1.025,
              ease: "none",
              scrollTrigger: {
                trigger: page,
                start: "top top",
                end: "bottom bottom",
                scrub: 0.8,
                invalidateOnRefresh: true,
              },
            },
          );
        });

        const openingFrames = gsap.utils.toArray(
          ".work-atmosphere__plate--left-camera .work-atmosphere__float-layer, .work-atmosphere__plate--left-crew .work-atmosphere__float-layer, .work-atmosphere__plate--camera .work-atmosphere__float-layer",
          atmosphere,
        );
        if (openingFrames.length) {
          gsap.fromTo(
            openingFrames,
            { clipPath: "inset(8% 7% 8% 7%)", scale: 0.94 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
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
            { clipPath: "inset(3% 2% 3% 2%)", opacity: 0.72 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              opacity: 1,
              duration: 1.15,
              delay: 0.12,
              ease: "power3.out",
            },
          );
          gsap.to(introImage, {
            y: -30,
            scale: 1.025,
            ease: "none",
            scrollTrigger: {
              trigger: intro,
              start: "top top",
              end: "bottom top",
              scrub: 0.8,
            },
          });
        }
        if (introBackdrop) {
          gsap.to(introBackdrop, {
            y: 34,
            ease: "none",
            scrollTrigger: {
              trigger: intro,
              start: "top top",
              end: "bottom top",
              scrub: 1,
            },
          });
        }

        const stillsSection = page.querySelector(".work-stills");
        const stillFrames = gsap.utils.toArray(".work-stills .still-button", page);
        if (stillsSection && stillFrames.length) {
          gsap.fromTo(
            stillFrames,
            { clipPath: "inset(4% 3% 4% 3%)", opacity: 0.78, scale: 0.975 },
            {
              clipPath: "inset(0% 0% 0% 0%)",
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
      }, page);

      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const pointerItems = Array.from(atmosphere.querySelectorAll("[data-work-pointer]"));
        pointerBindings = pointerItems.map((element) => {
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

        const onPointerMove = (event) => {
          const x = (event.clientX / window.innerWidth - 0.5) * 2;
          const y = (event.clientY / window.innerHeight - 0.5) * 2;
          pointerBindings.forEach((binding) => {
            binding.x(x * binding.depth * 38);
            binding.y(y * binding.depth * 28);
            binding.rotateX(-y * binding.depth * 4);
            binding.rotateY(x * binding.depth * 6);
          });
        };
        const resetPointer = () => {
          pointerBindings.forEach((binding) => {
            binding.x(0);
            binding.y(0);
            binding.rotateX(0);
            binding.rotateY(0);
          });
        };
        page.addEventListener("pointermove", onPointerMove, { passive: true });
        page.addEventListener("pointerleave", resetPointer);
        cleanupPointer = () => {
          page.removeEventListener("pointermove", onPointerMove);
          page.removeEventListener("pointerleave", resetPointer);
          pointerBindings.forEach(({ x, y, rotateX, rotateY }) => {
            [x, y, rotateX, rotateY].forEach((quickTo) => quickTo.tween?.kill());
          });
        };
      }
    }

    setMotionPaused();
    document.addEventListener("visibilitychange", setMotionPaused);

    return () => {
      document.removeEventListener("visibilitychange", setMotionPaused);
      cleanupPointer();
      page.classList.remove("work-page--motion-paused");
      context?.revert();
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
