import { useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import Filmography from "../components/Filmography.jsx";
import StillsGallery from "../components/StillsGallery.jsx";
import { PageIntro, SectionHeading } from "../components/Site.jsx";
import WorkAtmosphere from "../components/WorkAtmosphere.jsx";
import { stills } from "../data/content.js";
import "./Work.css";

export default function Work() {
  const pageRef = useRef(null);

  return (
    <div className="work-page" ref={pageRef}>
      <WorkAtmosphere pageRef={pageRef} />
      <div className="work-page__content">
        <PageIntro
          label="Work"
          title="Selected film credits and production photography."
          description="The titles below are named in the supplied brief. All photography is illustrative stock, not Excel Media project stills."
          image="/images/stock/work-intro.jpg"
          imageBackdrop="/images/stills/still-04.jpg"
          alt="Illustrative stock photograph of a camera operator and colleague walking through an outdoor architectural setting."
        />
        <section className="work-filmography section-paper" id="filmography">
          <div className="section-wrap">
            <div className="work-filmography-heading">
              <SectionHeading
                eyebrow="Selected credits"
                title="Credits, by title."
                lead="Open a title to request screening access."
              />
              <a className="text-link" href="#stills-library">
                Go to stills <ArrowDown size={16} aria-hidden="true" />
              </a>
            </div>
            <Filmography />
          </div>
        </section>
        <section className="work-stills section-sand" id="stills-library">
          <div className="section-wrap">
            <div className="work-stills-heading">
              <SectionHeading
                eyebrow="Illustrative stock photography"
                title="Production image library."
                lead="Illustrative stock photographs of film crews, camera setups, locations and post-production—not Excel Media project stills."
              />
              <Link className="text-link" to="/contact">
                Contact the studio <ArrowUpRight size={17} aria-hidden="true" />
              </Link>
            </div>
            <StillsGallery images={stills} parallaxIndex={4} />
          </div>
        </section>
      </div>
    </div>
  );
}
