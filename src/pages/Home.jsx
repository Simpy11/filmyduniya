import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  RotateCcw,
} from "lucide-react";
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

const panLimit = 180;
const artworkTiles = stills.slice(0, 5);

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

function HeroArtwork() {
  const { paused } = useMotion();
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [cursor, setCursor] = useState({ x: 0, y: 0, active: false });
  const [controlsOpen, setControlsOpen] = useState(false);
  const dragOrigin = useRef(null);

  function moveArtwork(x, y) {
    setPan((current) => ({
      x: Math.max(-panLimit, Math.min(panLimit, current.x + x)),
      y: Math.max(-panLimit, Math.min(panLimit, current.y + y)),
    }));
  }

  function resetArtwork() {
    setPan({ x: 0, y: 0 });
    setPointer({ x: 0, y: 0 });
  }

  function handlePointerDown(event) {
    if (event.button !== 0) return;
    dragOrigin.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event) {
    if (dragOrigin.current) {
      const dx = event.clientX - dragOrigin.current.x;
      const dy = event.clientY - dragOrigin.current.y;
      dragOrigin.current = { x: event.clientX, y: event.clientY };
      moveArtwork(dx * 0.8, dy * 0.8);
      return;
    }

    if (event.target.closest(".artwork-tools")) return;

    if (event.pointerType === "mouse") {
      const bounds = event.currentTarget.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      setPointer({
        x: (x / bounds.width - 0.5) * 2,
        y: (y / bounds.height - 0.5) * 2,
      });
      setCursor({ x, y, active: true });
    }
  }

  function endPointer(event) {
    dragOrigin.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }

  function handleCanvasKeyDown(event) {
    if (event.target !== event.currentTarget) return;
    const step = event.shiftKey ? 72 : 40;
    const moves = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };

    if (event.key === "Home") {
      event.preventDefault();
      resetArtwork();
      return;
    }

    if (moves[event.key]) {
      event.preventDefault();
      moveArtwork(...moves[event.key]);
    }
  }

  return (
    <section className="immersive-hero" aria-labelledby="home-title">
      <div className="immersive-hero-copy">
        <p className="eyebrow"><span /> New Delhi · London</p>
        <h1 id="home-title">
          Film production
          <span>across South Asia.</span>
        </h1>
        <p className="immersive-hero-lead">
          Line production and post-production support from New Delhi and London.
        </p>
        <div className="button-row immersive-hero-actions">
          <Link className="button button--primary" to="/contact#contact-form">
            Start a project <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <Link className="button button--secondary" to="/work">
            See selected work <ArrowDownRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <div className="immersive-hero-phones">
          {offices.map((office) => (
            <a href={office.tel} key={office.name}>
              <span>{office.name}</span>
              {office.phone}
            </a>
          ))}
        </div>
      </div>

      <div
        className={`artwork-canvas${paused ? " is-paused" : ""}`}
        role="region"
        aria-label="Interactive production artwork. Drag or use the arrow keys to move the images; press Home to reset."
        tabIndex={0}
        onKeyDown={handleCanvasKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
        onPointerLeave={() => {
          if (!dragOrigin.current) {
            setPointer({ x: 0, y: 0 });
            setCursor((current) => ({ ...current, active: false }));
          }
        }}
      >
        <div className="artwork-tiles">
          {artworkTiles.map((image, index) => {
            const depth = 0.22 + index * 0.09;
            const x = pan.x * depth + pointer.x * 9 * depth;
            const y = pan.y * depth + pointer.y * 9 * depth;
            return (
              <div
                className={`artwork-tile artwork-tile--${index + 1}`}
                key={image.src}
                style={{
                  transform: `translate3d(${x}px, ${y}px, 0)`,
                  transitionDuration: paused ? "0ms" : undefined,
                }}
              >
                <div className="artwork-photo" style={{ animationDelay: `${index * -0.8}s` }}>
                  <img src={image.src} alt={image.alt} fetchPriority={index === 0 ? "high" : "auto"} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="artwork-orbit-labels" aria-hidden="true">
          <span>Pre-production</span>
          <span>Production</span>
          <span>Post-production</span>
        </div>
        <span
          className={`artwork-cursor-label${cursor.active ? " is-visible" : ""}`}
          style={{ left: cursor.x, top: cursor.y }}
          aria-hidden="true"
        >
          Drag to explore
        </span>

        <div className="artwork-tools" onPointerDown={(event) => event.stopPropagation()}>
          <div className="artwork-tools-row">
            <button
              className="artwork-explore"
              type="button"
              aria-expanded={controlsOpen}
              aria-controls="artwork-pan-controls"
              onClick={() => setControlsOpen((open) => !open)}
            >
              {controlsOpen ? "Close artwork controls" : "Explore artwork"}
              <ArrowUpRight size={16} aria-hidden="true" />
            </button>
            <MotionToggle className="hero-motion-toggle" />
          </div>
          {controlsOpen && (
            <div className="artwork-pan-controls" id="artwork-pan-controls" aria-label="Move the artwork">
              <button type="button" aria-label="Move artwork left" onClick={() => moveArtwork(-48, 0)}>
                <ArrowLeft size={18} aria-hidden="true" />
              </button>
              <button type="button" aria-label="Move artwork up" onClick={() => moveArtwork(0, -48)}>
                <ArrowUp size={18} aria-hidden="true" />
              </button>
              <button type="button" aria-label="Reset artwork position" onClick={resetArtwork}>
                <RotateCcw size={16} aria-hidden="true" />
                <span>Reset</span>
              </button>
              <button type="button" aria-label="Move artwork down" onClick={() => moveArtwork(0, 48)}>
                <ArrowDown size={18} aria-hidden="true" />
              </button>
              <button type="button" aria-label="Move artwork right" onClick={() => moveArtwork(48, 0)}>
                <ArrowRight size={18} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>

      <a className="scroll-cue" href="#home-about">
        Scroll to discover <ArrowDown size={15} aria-hidden="true" />
      </a>
    </section>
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
    <section className="credits-strip organic-boundary-parent" aria-label="Selected production credits">
      <OrganicBoundary tone="cream" variant={1} />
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
          <p className="eyebrow">Production approach</p>
          <h2>Seven decisions shape a production.</h2>
        </div>
        <div className="principles-list">
          {principles.map((principle, index) => (
            <details className="principle-row" key={principle.title}>
              <summary>
                <span className="principle-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="principle-title">{principle.title}</span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </summary>
              <p>{principle.detail}</p>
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
      <ScrollReel images={stills.slice(5, 9)} />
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
