import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { PageIntro, SectionHeading } from "../components/Site.jsx";
import { offices, stills, whatsappHref } from "../data/content.js";

export default function About() {
  return (
    <>
      <PageIntro
        label="About Excel Media"
        title="Two offices. A South Asia production network."
        description="Excel Media is a film and television production company with offices in New Delhi and London. The photography is illustrative stock, not Excel Media project work."
        image={stills[1].src}
        alt={stills[1].alt}
      />
      <section className="about-story section-paper">
        <div className="section-wrap about-story-layout">
          <div className="about-statement">
            <p className="eyebrow">Company</p>
            <h2>Local production knowledge, connected to international crews.</h2>
          </div>
          <div className="about-story-copy">
            <p>
              Excel Media provides film and television production, line production and
              post-production support. Its network reaches across the South Asia
              subcontinent, with production offices in New Delhi and London.
            </p>
            <p>
              The work spans research, preparation, locations, permissions, crews,
              equipment, production logistics, editorial and delivery.
            </p>
            <Link className="text-link" to="/services">
              See production services <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
      <section className="about-network section-sand">
        <div className="section-wrap about-network-layout">
          <div className="network-image">
            <img
              src={stills[9].src}
              alt={stills[9].alt}
              loading="lazy"
            />
          </div>
          <div className="network-copy">
            <p className="eyebrow">Production network</p>
            <h2>South Asia, planned on the ground.</h2>
            <p>
              Regional support is coordinated through local locations, suppliers and
              production teams. The supplied service brief identifies production
              coverage across India, Nepal, Sri Lanka, Bangladesh, Bhutan and the
              Maldives.
            </p>
            <div className="network-list" aria-label="Production regions">
              {["India", "Nepal", "Sri Lanka", "Bangladesh", "Bhutan", "Maldives"].map((region) => (
                <span key={region}>{region}</span>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="office-section section-paper" id="offices">
        <div className="section-wrap">
          <SectionHeading eyebrow="Locations" title="Two studio offices." />
          <div className="office-grid">
            {offices.map((office) => (
              <article className="office-card" key={office.name}>
                <span className="office-index">{office.name === "New Delhi" ? "01" : "02"}</span>
                <h3>{office.name}</h3>
                <address>{office.address}</address>
                <a href={office.tel}>{office.phone}</a>
                {office.name === "New Delhi" && (
                  <a href={whatsappHref} target="_blank" rel="noreferrer">
                    WhatsApp production desk <ArrowUpRight size={15} aria-hidden="true" />
                  </a>
                )}
              </article>
            ))}
          </div>
          <Link className="text-link about-team-link" to="/team">
            Meet the Excel Media team <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
