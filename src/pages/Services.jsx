import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { additionalCapabilities, services } from "../data/content.js";
import { PageIntro, SectionHeading } from "../components/Site.jsx";

export default function Services() {
  return (
    <>
      <PageIntro
        label="Services"
        title="Production support, from preparation to post."
        description="Film and television production services for domestic and international productions working across South Asia. The image is illustrative stock, not a record of an Excel Media production."
        image="/images/stock/services-intro.jpg"
        alt="Illustrative stock photograph of a crew preparing a cinema camera on an indoor production set."
        dark
      />
      <section className="service-chapters section-paper" id="service-chapters">
        <div className="section-wrap">
          <SectionHeading
            eyebrow="Production scope"
            title="Four connected chapters."
            lead="Each service can be scoped to the production brief."
          />
          <div className="service-chapters-list">
            {services.map((service) => (
              <article className="service-chapter" id={service.id} key={service.id}>
                <div className="service-chapter-title">
                  <span>{service.number}</span>
                  <h2>{service.title}</h2>
                </div>
                <div className="service-chapter-copy">
                  <p>{service.intro}</p>
                  <ul>
                    {service.points.map((point) => <li key={point}>{point}</li>)}
                  </ul>
                  <Link
                    className="text-link"
                    to={`/contact?service=${encodeURIComponent(service.title)}#contact-form`}
                  >
                    Discuss {service.title.toLowerCase()} <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="international-callout section-sand">
        <div className="section-wrap international-layout">
          <div>
            <p className="eyebrow">International productions</p>
            <h2>Bring your production to India and South Asia.</h2>
          </div>
          <div>
            <p>
              Excel Media supports visiting crews with local production planning,
              permissions, locations, accommodation, travel and crew coordination.
              Customs and carnet support can be discussed as part of the production brief.
            </p>
            <Link className="button button--primary" to="/contact#contact-form">
              Start a project <ArrowUpRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
      <section className="additional-capabilities section-paper">
        <div className="section-wrap additional-layout">
          <SectionHeading eyebrow="Related capabilities" title="More production disciplines." />
          <ul>
            {additionalCapabilities.map((capability, index) => (
              <li key={capability}>
                <span>0{index + 1}</span>
                {capability}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
