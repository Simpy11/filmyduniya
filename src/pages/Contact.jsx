import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Copy, MapPin } from "lucide-react";
import InquiryForm from "../components/InquiryForm.jsx";
import { email, offices, stills, whatsappHref } from "../data/content.js";
import { SectionHeading } from "../components/Site.jsx";

function OfficeCard({ office }) {
  const mapUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(office.mapQuery)}`;
  return (
    <article className="contact-office">
      <p className="eyebrow">{office.name}</p>
      <address>{office.address}</address>
      <a className="contact-office-phone" href={office.tel}>{office.phone}</a>
      <a href={mapUrl} target="_blank" rel="noreferrer">
        <MapPin size={16} aria-hidden="true" /> Open map <ArrowUpRight size={15} aria-hidden="true" />
      </a>
    </article>
  );
}

export default function Contact() {
  const [copyState, setCopyState] = useState("");

  useEffect(() => {
    if (!copyState) return undefined;
    const timer = window.setTimeout(() => setCopyState(""), 2400);
    return () => window.clearTimeout(timer);
  }, [copyState]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setCopyState("Email copied");
    } catch {
      setCopyState("Could not copy. Select the email address to copy it.");
    }
  }

  return (
    <>
      <section className="contact-hero section-ink">
        <div className="section-wrap contact-hero-layout">
          <div>
            <p className="eyebrow eyebrow--cyan"><span /> Contact</p>
            <h1>Tell us about the production.</h1>
            <p>
              Send a brief to the New Delhi and London team, or contact either office
              directly.
            </p>
            <div className="email-copy-row">
              <a href={`mailto:${email}`}>{email}</a>
              <button type="button" onClick={copyEmail} aria-label="Copy Excel Media email address">
                {copyState === "Email copied" ? <Check size={17} /> : <Copy size={17} />}
                <span>{copyState || "Copy email"}</span>
              </button>
            </div>
            <p className="copy-status" role="status" aria-live="polite">
              {copyState && copyState !== "Email copied" ? copyState : ""}
            </p>
            <a className="whatsapp-link" href={whatsappHref} target="_blank" rel="noreferrer">
              WhatsApp production desk <ArrowUpRight size={17} aria-hidden="true" />
            </a>
          </div>
          <div className="contact-artwork">
            <img src={stills[9].src} alt={stills[9].alt} />
          </div>
        </div>
      </section>
      <section className="contact-details section-sand">
        <div className="section-wrap">
          <SectionHeading eyebrow="Office details" title="Reach either studio." />
          <div className="contact-office-grid">
            {offices.map((office) => <OfficeCard office={office} key={office.name} />)}
          </div>
        </div>
      </section>
      <section className="contact-form-section section-paper" id="contact-form">
        <div className="section-wrap contact-form-layout">
          <div className="contact-form-copy">
            <SectionHeading eyebrow="Project inquiry" title="Send a project brief." />
            <p>
              Include the production format, proposed dates, locations and support
              required. A screener request from the Work page is added to the note.
            </p>
            <div className="contact-direct-list">
              {offices.map((office) => (
                <a href={office.tel} key={office.name}>
                  <span>{office.name}</span>{office.phone}
                </a>
              ))}
            </div>
          </div>
          <InquiryForm />
        </div>
      </section>
    </>
  );
}
