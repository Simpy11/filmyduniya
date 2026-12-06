import { useEffect, useRef } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import Filmography from "../components/Filmography.jsx";
import InquiryForm from "../components/InquiryForm.jsx";
import { MotionToggle, useMotion } from "../components/MotionContext.jsx";
import { OrganicBoundary } from "../components/ScrollThread.jsx";
import ScrollReel from "../components/ScrollReel.jsx";
import TeamGallery from "../components/TeamGallery.jsx";
import StillsGallery from "../components/StillsGallery.jsx";
import { SectionHeading } from "../components/Site.jsx";
import { email, films, offices, services, stills, team } from "../data/content.js";

const principles = [
  {
    title: "Set the brief before the schedule",
    detail: "Format, dates, locations and delivery needs shape the production plan.",
  },
  {
    title: "Research the locations",
    detail: "Location scouting and management are part of pre-production.",
  },
  {
    title: "Arrange permissions early",
    detail: "Film permits and local authority permissions can be planned with the shoot.",
  },
  {
    title: "Match crews to the work",
    detail: "Crew and equipment are coordinated around the format and schedule.",
  },
  {
    title: "Plan the unit's travel",
    detail: "Accommodation, catering and ground transfers support visiting productions.",
  },
  {
    title: "Coordinate on the ground",
    detail: "Local production coordination supports domestic and international crews.",
  },
  {
    title: "Include post in the plan",
    detail: "Editorial, sound, graphics and delivery are available within the production scope.",
  },
];

function HeroPhotoFrame({
  image,
  className,
  depth,
  index,
  isMotionPaused,
  pointerX,
  pointerY,
  rotation,
}) {
  const x = useSpring(useTransform(pointerX, (value) => value * depth), {
    stiffness: 150,
    damping: 26,
    mass: 0.45,
  });
  const y = useSpring(useTransform(pointerY, (value) => value * depth), {
    stiffness: 150,
    damping: 26,
    mass: 0.45,
  });

  return (
    <motion.figure
      className={`hero-collage__frame ${className}`}
      style={{
        x: isMotionPaused ? 0 : x,
        y: isMotionPaused ? 0 : y,
        rotate: rotation,
        animationDelay: `${index * 150}ms`,
        animationPlayState: isMotionPaused ? "paused" : "running",
      }}
    >
      <div className="hero-collage__float">
        <div
          className={`hero-collage__photo${index === 0 ? " hero-collage__photo--lead" : ""}`}
          style={{ animationPlayState: isMotionPaused ? "paused" : "running" }}
        >
          <img
            src={image.src}
            alt={image.alt}
            fetchPriority={index === 0 ? "high" : "auto"}
            decoding="async"
          />
        </div>
      </div>
    </motion.figure>
  );
}

function HeroArtwork() {
  const { paused } = useMotion();
  const reduceMotion = useReducedMotion();
  const heroRef = useRef(null);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const exitOpacity = useTransform(scrollYProgress, [0.72, 1], [1, 0]);
  const collageScale = useTransform(scrollYProgress, [0, 0.78, 1], [1, 1.035, 1.08]);
  const collageScrollY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const copyScrollY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const copyScrollOpacity = useTransform(scrollYProgress, [0.55, 1], [1, 0.72]);
  const copyX = useSpring(useTransform(pointerX, (value) => value * -3.5), {
    stiffness: 120,
    damping: 24,
  });
  const collageX = useSpring(useTransform(pointerX, (value) => value * 8), {
    stiffness: 110,
    damping: 24,
  });
  const collageY = useSpring(useTransform(pointerY, (value) => value * 6), {
    stiffness: 110,
    damping: 24,
  });
  const isMotionPaused = paused || reduceMotion;
  const layers = [
    { image: stills[5], className: "hero-collage__frame--lead", depth: 2, rotation: -1.2 },
    { image: stills[0], className: "hero-collage__frame--camera", depth: 8, rotation: 3.5 },
    { image: stills[6], className: "hero-collage__frame--crew", depth: 10, rotation: -4 },
    { image: stills[9], className: "hero-collage__frame--location", depth: 6, rotation: 2.5 },
  ];

  useEffect(() => {
    if (!isMotionPaused) return;
    pointerX.set(0);
    pointerY.set(0);
  }, [isMotionPaused, pointerX, pointerY]);

  function handlePointerMove(event) {
    if (isMotionPaused || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 2);
    pointerY.set(((event.clientY - bounds.top) / bounds.height - 0.5) * 2);
  }

  return (
    <motion.section
      className={`immersive-hero${isMotionPaused ? " is-motion-paused" : ""}`}
      ref={heroRef}
      aria-labelledby="home-title"
      style={isMotionPaused ? undefined : { opacity: exitOpacity }}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        pointerX.set(0);
        pointerY.set(0);
      }}
    >
      <motion.div
        className="immersive-hero-copy"
        style={
          isMotionPaused
            ? undefined
            : { x: copyX, y: copyScrollY, opacity: copyScrollOpacity }
        }
      >
        <motion.p
          className="hero-kicker"
          initial={isMotionPaused ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="hero-kicker__line" aria-hidden="true" />
          New Delhi · London
        </motion.p>
        <motion.h1
          id="home-title"
          initial={isMotionPaused ? false : "hidden"}
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.16, delayChildren: 0.2 } },
          }}
        >
          <motion.span
            className="hero-title-mask"
            variants={{
              hidden: { opacity: 0, y: 34 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.78, ease: [0.22, 1, 0.36, 1] },
              },
            }}
          >
            <span className="hero-title-line">FILMING STORIES.</span>
          </motion.span>
          <motion.span
            className="hero-title-mask"
            variants={{
              hidden: { opacity: 0, y: 34 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.78, ease: [0.22, 1, 0.36, 1] },
              },
            }}
          >
            <span className="hero-title-line hero-title-line--accent">BUILDING WORLDS.</span>
          </motion.span>
        </motion.h1>
        <motion.p
          className="immersive-hero-lead"
          initial={isMotionPaused ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.72, ease: [0.22, 1, 0.36, 1] }}
        >
          International film and television production and line-production services across South
          Asia.
        </motion.p>
        <motion.nav
          className="immersive-hero-actions"
          aria-label="Featured pages"
          initial={isMotionPaused ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 0.86, ease: [0.22, 1, 0.36, 1] }}
        >
          <Link className="hero-cta-link" to="/work">
            Explore Our Work <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <Link className="hero-cta-link" to="/services">
            Discover Our Services <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </motion.nav>
      </motion.div>

      <span className="hero-light-sweep" aria-hidden="true" />

      <motion.div
        className="hero-collage"
        role="group"
        aria-label="Film crews and cinema cameras on location"
        style={
          isMotionPaused
            ? undefined
            : { x: collageX, y: collageScrollY, scale: collageScale }
        }
      >
        <span className="hero-collage__outline hero-collage__outline--one" aria-hidden="true" />
        <span className="hero-collage__outline hero-collage__outline--two" aria-hidden="true" />
        {layers.map(({ image, className, depth, rotation }, index) => (
          <HeroPhotoFrame
            image={image}
            className={className}
            depth={depth}
            index={index}
            isMotionPaused={isMotionPaused}
            pointerX={pointerX}
            pointerY={pointerY}
            rotation={rotation}
            key={image.src}
          />
        ))}
      </motion.div>

      <a className="scroll-cue" href="#home-about">
        <span>Scroll to discover</span>
        <ArrowDown size={15} aria-hidden="true" />
      </a>
      <MotionToggle className="hero-motion-toggle" />
    </motion.section>
  );
}

function AboutSection() {
  return (
    <section className="home-about section-paper home-thread-light organic-boundary-parent" id="home-about">
      <OrganicBoundary tone="forest" variant={0} />
      <div className="section-wrap home-about-layout">
        <div className="home-about-heading">
          <p className="eyebrow">About Excel Media</p>
          <h2>Film and television production from New Delhi and London, across South Asia.</h2>
        </div>
        <div className="home-about-copy">
          <p>
            Excel Media provides production, line production and post-production support for
            domestic and international film and television work.
          </p>
          <p>
            The team works across research, locations, permissions, crew, equipment, travel and
            delivery.
          </p>
          <Link className="text-link" to="/about">
            Read about Excel Media <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
          <div className="home-about-offices">
            {offices.map((office) => (
              <div className="home-about-office" key={office.name}>
                <span>{office.name}</span>
                <a href={office.tel}>{office.phone}</a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function CreditsStrip() {
  const creditNames = films.map((film) => film.title);
  return (
    <section className="credits-strip" aria-label="Selected production credits">
      <p className="credits-strip-label">Selected production credits</p>
      <div className="credits-strip-window">
        <div className="credits-strip-track" aria-hidden="true">
          {[0, 1].map((copy) => (
            <div className="credits-strip-group" key={copy}>
              {creditNames.map((name) => <span key={`${copy}-${name}`}>{name}</span>)}
            </div>
          ))}
        </div>
        <p className="visually-hidden">Selected credits: {creditNames.join(", ")}.</p>
      </div>
    </section>
  );
}

function PrinciplesSection() {
  return (
    <section className="principles-section section-sand organic-boundary-parent" id="principles">
      <OrganicBoundary tone="cream" variant={2} />
      <div className="section-wrap">
        <div className="principles-heading">
          <p className="eyebrow">
            <span>Production approach</span>
            <span>01 / 07</span>
          </p>
          <h2>
            Seven decisions
            <span> shape a production.</span>
          </h2>
        </div>
        <div className="principles-list">
          {principles.map((principle, index) => (
            <details className="principle-row" key={principle.title}>
              <summary>
                <span className="principle-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="principle-title">{principle.title}</span>
                <span className="principle-action" aria-hidden="true">
                  <ArrowUpRight size={16} />
                </span>
              </summary>
              <p>
                <span className="principle-detail-line" aria-hidden="true" />
                {principle.detail}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function SelectedWork() {
  return (
    <section className="home-credits-section section-paper home-thread-light organic-boundary-parent" id="home-work">
      <OrganicBoundary tone="forest" variant={3} />
      <div className="section-wrap">
        <div className="home-section-heading">
          <SectionHeading
            eyebrow="Selected credits"
            title="Film credits"
            lead="Open a title to request screening access."
          />
          <Link className="text-link" to="/work">
            See all selected work <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <Filmography limit={6} />
        <p className="source-note">
          The supplied materials name six credits. Screening access is requested through the project form.
        </p>
      </div>
    </section>
  );
}

function WorkGallery() {
  return (
    <section className="home-gallery-section section-sand organic-boundary-parent" id="home-gallery">
      <OrganicBoundary tone="cream" variant={4} />
      <div className="section-wrap">
        <div className="home-section-heading">
          <SectionHeading
            eyebrow="Production photography"
            title="Film crews and locations"
          />
          <Link className="text-link" to="/work#stills-library">
            View the full image library <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <StillsGallery
          images={stills.slice(9, 12)}
          variant="editorial"
        />
      </div>
    </section>
  );
}

function ServicesOverview() {
  return (
    <section className="home-services-section section-paper home-thread-light organic-boundary-parent" id="home-services">
      <OrganicBoundary tone="forest" variant={1} />
      <div className="section-wrap">
        <div className="home-section-heading">
          <SectionHeading
            eyebrow="Production services"
            title="Support from prep to post"
          />
          <Link className="text-link" to="/services">
            View production services <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <div className="service-rows home-service-rows">
          {services.map((service) => (
            <Link className="service-row" to={`/services#${service.id}`} key={service.id}>
              <span className="service-number">{service.number}</span>
              <span className="service-row-title">{service.title}</span>
              <span className="service-row-summary">{service.summary}</span>
              <ArrowUpRight className="service-row-arrow" size={20} aria-hidden="true" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function WorkflowSection() {
  const stages = [
    ["01", "Brief", "Scope, format, schedule and locations."],
    ["02", "Prepare", "Research, permissions, recce, crew and unit plan."],
    ["03", "Shoot", "Production logistics and local coordination."],
    ["04", "Finish", "Editorial, sound, graphics and delivery."],
  ];

  return (
    <section className="home-workflow-section section-paper organic-boundary-parent" id="home-process">
      <OrganicBoundary tone="cream" variant={2} />
      <div className="section-wrap">
        <div className="home-section-heading">
          <SectionHeading eyebrow="Production process" title="How a job runs" />
        </div>
        <div className="home-workflow">
          {stages.map(([number, title, description]) => (
            <article className="home-workflow-stage" key={number}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function TeamPreview() {
  return (
    <section className="home-team-section section-sand home-thread-light organic-boundary-parent" id="home-team">
      <OrganicBoundary tone="forest" variant={4} />
      <div className="section-wrap">
        <div className="home-section-heading">
          <SectionHeading
            eyebrow="The people"
            title="Excel Media team"
            lead="Six published portraits and nine verified team profiles."
          />
          <Link className="text-link" to="/team">
            Meet the team <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <TeamGallery people={team.slice(0, 6)} compact />
      </div>
    </section>
  );
}

function ProjectClose() {
  return (
    <section className="project-close section-paper organic-boundary-parent" id="project-inquiry">
      <OrganicBoundary tone="cream" variant={0} />
      <div className="project-close-visual">
        <div className="project-close-ring">
          <span className="project-close-ring-orbit" aria-hidden="true" />
          {team.slice(0, 6).map((person, index) => (
            <span
              className={`project-close-portrait project-close-portrait--${index + 1}`}
              key={person.name}
            >
              <img src={person.image} alt={`Portrait of ${person.name}`} loading="lazy" />
            </span>
          ))}
          <div className="project-close-ring-center">
            <span>New Delhi · London</span>
            <Link className="button button--primary" to="/contact#contact-form">
              Start a project <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
      <div className="project-close-content">
        <p className="eyebrow">Project inquiry</p>
        <h2>Tell us about the production.</h2>
        <p>
          Share the format, location and production dates. The project form needs a configured
          delivery endpoint before it can send.
        </p>
        <a className="text-link" href={`mailto:${email}`}>
          Email Excel Media <ArrowUpRight size={17} aria-hidden="true" />
        </a>
        <InquiryForm compact />
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <HeroArtwork />
      <AboutSection />
      <CreditsStrip />
      <ScrollReel images={stills.slice(5, 9)} services={services} />
      <PrinciplesSection />
      <SelectedWork />
      <WorkGallery />
      <ServicesOverview />
      <WorkflowSection />
      <TeamPreview />
      <ProjectClose />
    </>
  );
}
