import { useEffect, useRef } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useMotion } from "../components/MotionContext.jsx";
import { offices, services, stills, whatsappHref } from "../data/content.js";
import "./About.css";

gsap.registerPlugin(ScrollTrigger);

function ProductionImage({
  image,
  className = "",
  loading = "lazy",
  sizes = "100vw",
  fetchPriority = "auto",
  float = false,
  parallax = false,
  reveal = false,
}) {
  const imageElement = (
    <picture>
      <source
        type="image/webp"
        srcSet={image.optimizedSrcSet}
        sizes={sizes}
      />
      <img
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        loading={loading}
        fetchPriority={fetchPriority}
        decoding="async"
      />
    </picture>
  );
  return (
    <figure
      className={className}
      data-about-float={float ? "" : undefined}
      data-about-reveal-item={reveal ? "" : undefined}
    >
      {parallax ? (
        <span className="about-image-parallax" data-about-parallax="">
          {imageElement}
        </span>
      ) : imageElement}
    </figure>
  );
}

export default function About() {
  const pageRef = useRef(null);
  const { paused } = useMotion();

  useEffect(() => {
    const root = pageRef.current;
    if (!root || paused) return undefined;

    const media = gsap.matchMedia();
    media.add(
      {
        desktop: "(min-width: 851px)",
        mobile: "(max-width: 850px)",
      },
      (context) => {
        const { desktop } = context.conditions;
        const floats = desktop
          ? gsap.utils.toArray("[data-about-float]", root).map((element, index) =>
              gsap.to(element, {
                y: index % 2 === 0 ? -8 : 8,
                duration: 6 + index,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
              }),
            )
          : [];

        const onVisibilityChange = () => {
          floats.forEach((tween) => tween.paused(document.hidden));
        };
        document.addEventListener("visibilitychange", onVisibilityChange);
        onVisibilityChange();

        const collage = root.querySelector(".about-hero__collage");
        let pointerFrame = 0;
        let pointerMove;
        let pointerLeave;
        if (desktop && collage) {
          const layers = gsap.utils.toArray("[data-about-parallax]", collage);
          const quickX = layers.map((layer) =>
            gsap.quickTo(layer, "x", { duration: 0.55, ease: "power2.out" }),
          );
          const quickY = layers.map((layer) =>
            gsap.quickTo(layer, "y", { duration: 0.55, ease: "power2.out" }),
          );

          pointerMove = (event) => {
            const bounds = collage.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width - 0.5;
            const y = (event.clientY - bounds.top) / bounds.height - 0.5;
            window.cancelAnimationFrame(pointerFrame);
            pointerFrame = window.requestAnimationFrame(() => {
              layers.forEach((_, index) => {
                const depth = (index + 1) * 5;
                quickX[index](-x * depth);
                quickY[index](-y * depth);
              });
            });
          };
          pointerLeave = () => {
            window.cancelAnimationFrame(pointerFrame);
            layers.forEach((_, index) => {
              quickX[index](0);
              quickY[index](0);
            });
          };
          collage.addEventListener("pointermove", pointerMove);
          collage.addEventListener("pointerleave", pointerLeave);
        }

        const introItems = gsap.utils.toArray("[data-about-enter]", root);
        if (introItems.length) {
          gsap.fromTo(
            introItems,
            { y: 14, opacity: 0.88, scale: 0.99 },
            {
              y: 0,
              opacity: 1,
              scale: 1,
              duration: 0.85,
              stagger: 0.1,
              ease: "power3.out",
              clearProps: "transform,opacity",
            },
          );
        }

        gsap.utils.toArray("[data-about-reveal]", root).forEach((section) => {
          const items = gsap.utils.toArray("[data-about-reveal-item]", section);
          if (!items.length) return;
          gsap.fromTo(
            items,
            { y: 16 },
            {
              y: 0,
              duration: 0.72,
              stagger: 0.08,
              ease: "power2.out",
              immediateRender: false,
              clearProps: "transform",
              scrollTrigger: {
                trigger: section,
                start: "top 82%",
                once: true,
              },
            },
          );
        });

        const cinematicImage = root.querySelector(".about-cinematic__image");
        const cinematicSection = root.querySelector(".about-cinematic");
        if (cinematicImage && cinematicSection) {
          gsap.to(cinematicImage, {
            yPercent: desktop ? -4 : -1,
            scale: desktop ? 1.035 : 1.015,
            ease: "none",
            scrollTrigger: {
              trigger: cinematicSection,
              start: "top bottom",
              end: "bottom top",
              scrub: 0.45,
            },
          });
        }

        return () => {
          document.removeEventListener("visibilitychange", onVisibilityChange);
          if (collage && pointerMove) collage.removeEventListener("pointermove", pointerMove);
          if (collage && pointerLeave) collage.removeEventListener("pointerleave", pointerLeave);
          window.cancelAnimationFrame(pointerFrame);
        };
      },
    );

    return () => media.revert();
  }, [paused]);

  return (
    <div className="about-page" ref={pageRef}>
      <section className="about-hero">
        <div className="section-wrap about-hero__layout">
          <div className="about-hero__copy" data-about-enter>
            <p className="eyebrow eyebrow--cyan"><span /> About Excel Media</p>
            <h1>
              <span>Film and television</span>
              <span>production from New</span>
              <span>Delhi and London,</span>
              <span className="about-hero__accent">across South Asia.</span>
            </h1>
            <p className="about-hero__lead">
              International film and television production and line-production
              services across South Asia.
            </p>
            <nav className="about-hero__links" aria-label="Explore Excel Media">
              <Link className="about-link about-link--primary" to="/work">
                Explore our work <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
              <Link className="about-link about-link--secondary" to="/services">
                Discover our services <ArrowDownRight size={17} aria-hidden="true" />
              </Link>
            </nav>
          </div>

          <div
            className="about-hero__collage"
            data-about-enter
            role="group"
            aria-label="Film production photography"
          >
            <ProductionImage
              image={stills[0]}
              className="about-hero__frame about-hero__frame--lead"
              loading="eager"
              sizes="(max-width: 850px) 78vw, 44vw"
              fetchPriority="high"
              parallax
            />
            <ProductionImage
              image={stills[2]}
              className="about-hero__frame about-hero__frame--location"
              loading="eager"
              sizes="(max-width: 850px) 35vw, 18vw"
              float
              parallax
            />
            <ProductionImage
              image={stills[4]}
              className="about-hero__frame about-hero__frame--crew"
              loading="eager"
              sizes="(max-width: 850px) 44vw, 24vw"
              float
              parallax
            />
            <ProductionImage
              image={stills[11]}
              className="about-hero__frame about-hero__frame--operator"
              loading="eager"
              sizes="(max-width: 850px) 34vw, 18vw"
              float
              parallax
            />
          </div>

          <div className="about-hero__foot">
            <span>New Delhi <i /> London</span>
            <span>Film · Television · Production</span>
          </div>
        </div>
      </section>

      <section className="about-story" data-about-reveal>
        <div className="section-wrap about-story__layout">
          <div className="about-story__visual" data-about-reveal-item>
            <ProductionImage
              image={stills[3]}
              className="about-story__photo"
              sizes="(max-width: 850px) 84vw, 48vw"
            />
            <ProductionImage
              image={stills[8]}
              className="about-story__insert"
              sizes="(max-width: 850px) 42vw, 22vw"
            />
            <span className="about-story__index" aria-hidden="true">Excel Media</span>
          </div>
          <div className="about-story__copy" data-about-reveal-item>
            <p className="eyebrow eyebrow--dark">The company</p>
            <h2>Production support, from the first plan to final delivery.</h2>
            <p>
              Excel Media provides film and television production, line-production
              and post-production support, with offices in New Delhi and London.
            </p>
            <p>
              Its work spans research, preparation, locations, permissions, crews,
              equipment, production logistics, editorial and delivery.
            </p>
            <Link className="about-text-link" to="/team">
              Meet the Excel Media team <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="about-cinematic" data-about-reveal>
        <ProductionImage
          image={stills[9]}
          className="about-cinematic__image"
          loading="lazy"
          sizes="100vw"
        />
        <div className="section-wrap about-cinematic__layout">
          <div className="about-cinematic__copy" data-about-reveal-item>
            <p className="eyebrow eyebrow--cyan"><span /> Production network</p>
            <h2>Local production knowledge across South Asia.</h2>
            <p>
              Production support spans India, Nepal, Sri Lanka,
              Bangladesh, Bhutan and the Maldives.
            </p>
          </div>
        </div>
      </section>

      <section className="about-presence" id="offices" data-about-reveal>
        <div className="section-wrap">
          <div className="about-section-heading" data-about-reveal-item>
            <p className="eyebrow eyebrow--dark">Our presence</p>
            <h2>New Delhi and London offices.</h2>
            <p>Two production offices in New Delhi and London support work across South Asia.</p>
          </div>
          <div className="about-presence__grid">
            {[stills[7], stills[6]].map((image, index) => {
              const office = offices[index];
              return (
                <article className="about-presence-card" data-about-reveal-item key={office.name}>
                  <ProductionImage
                    image={image}
                    className="about-presence-card__photo"
                    sizes="(max-width: 850px) 90vw, 36vw"
                  />
                  <div className="about-presence-card__body">
                    <p className="eyebrow eyebrow--cyan"><span /> Production office</p>
                    <h3>{office.name}</h3>
                    <address>{office.address}</address>
                    <a className="about-presence-card__phone" href={office.tel}>
                      {office.phone}
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="about-capabilities" data-about-reveal>
        <div className="section-wrap about-capabilities__layout">
          <div className="about-capabilities__copy" data-about-reveal-item>
            <p className="eyebrow eyebrow--cyan"><span /> Production capabilities</p>
            <h2>Every part of production, considered.</h2>
            <p className="about-capabilities__lead">
              Support for film and television productions, from early research
              through post-production and delivery.
            </p>
            <div className="about-capabilities__list">
              {services.map((service) => (
                <Link
                  className="about-capability"
                  to={`/services#${service.id}`}
                  key={service.id}
                >
                  <span>
                    <strong>{service.title}</strong>
                    <small>{service.summary}</small>
                  </span>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
          <ProductionImage
            image={stills[10]}
            className="about-capabilities__photo"
            sizes="(max-width: 850px) 90vw, 36vw"
            reveal
          />
        </div>
      </section>

      <section className="about-contact" data-about-reveal>
        <div className="section-wrap about-contact__layout">
          <div className="about-contact__copy" data-about-reveal-item>
            <p className="eyebrow eyebrow--cyan"><span /> Start a conversation</p>
            <h2>Bring your next production to South Asia.</h2>
            <p>
              Share your brief with the New Delhi and London team to discuss
              production support.
            </p>
            <div className="about-contact__links">
              <Link className="about-link about-link--primary" to="/contact#contact-form">
                Contact Excel Media <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
              <a className="about-contact__whatsapp" href={whatsappHref} target="_blank" rel="noreferrer">
                WhatsApp production desk <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="about-contact__collage" data-about-reveal-item>
            <ProductionImage
              image={stills[1]}
              className="about-contact__photo about-contact__photo--lead"
              sizes="(max-width: 850px) 86vw, 45vw"
            />
            <ProductionImage
              image={stills[5]}
              className="about-contact__photo about-contact__photo--insert"
              sizes="(max-width: 850px) 42vw, 19vw"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
