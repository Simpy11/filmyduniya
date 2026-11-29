import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { email, offices, services, whatsappHref } from "../data/content.js";
import { MotionToggle, useMotion } from "./MotionContext.jsx";

const navigation = [
  { label: "Home", to: "/", preview: "/images/stock/home-hero.jpg" },
  { label: "Work", to: "/work", preview: "/images/stock/work-intro.jpg" },
  { label: "Services", to: "/services", preview: "/images/stock/services-intro.jpg" },
  { label: "About", to: "/about", preview: "/images/stills/still-08.jpg" },
  { label: "Team", to: "/team", preview: "/images/team/santosh-singh.jpg" },
  { label: "Contact", to: "/contact", preview: "/images/stills/still-11.jpg" },
];

export function Mark() {
  return (
    <svg aria-hidden="true" className="play-mark" viewBox="0 0 32 32">
      <path d="M6 3.9c0-.9 1-1.4 1.8-.9l20 12.1c.8.5.8 1.5 0 2L7.8 29.2c-.8.5-1.8 0-1.8-.9z" fill="#EFD85D" />
      <path d="M6 3.9v24.4c0 .9 1 1.4 1.8.9l5.1-3.1V6.1L7.8 3c-.8-.5-1.8 0-1.8.9" fill="#A9BBA6" />
    </svg>
  );
}

function StudioClocks({ compact = false }) {
  const [clock, setClock] = useState({ times: { London: "", "New Delhi": "" }, iso: "" });

  useEffect(() => {
    const update = () => {
      const current = new Date();
      const format = (timezone) =>
        new Intl.DateTimeFormat("en-GB", {
          timeZone: timezone,
          hour: "2-digit",
          minute: "2-digit",
          timeZoneName: "short",
        }).format(current);
      setClock({
        iso: current.toISOString(),
        times: {
          London: format("Europe/London"),
          "New Delhi": format("Asia/Kolkata"),
        },
      });
    };
    update();
    const interval = window.setInterval(update, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className={compact ? "studio-clocks studio-clocks--compact" : "studio-clocks"}>
      {offices.map((office) => (
        <p key={office.name}>
          <span>{office.name}</span>
          <time dateTime={clock.iso}>{clock.times[office.name] || "—"}</time>
        </p>
      ))}
    </div>
  );
}

function NavigationPreview({ item, compact = false, reduceMotion = false, style }) {
  return (
    <motion.div
      className={`nav-preview${compact ? " nav-preview--compact" : ""}`}
      style={style}
      initial={reduceMotion ? false : { opacity: 0, y: -7, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -5, scale: 0.99 }}
      transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.2, 0.8, 0.2, 1] }}
      aria-hidden="true"
    >
      <span className="nav-preview-image">
        <motion.img
          src={item.preview}
          alt=""
          initial={reduceMotion ? false : { scale: 1 }}
          animate={{ scale: reduceMotion ? 1 : 1.035 }}
          transition={{ duration: reduceMotion ? 0 : 0.65, ease: "easeOut" }}
        />
      </span>
      <span className="nav-preview-copy">
        <span className="nav-preview-accent" />
        <span className="nav-preview-label">{item.label}</span>
      </span>
    </motion.div>
  );
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activePreview, setActivePreview] = useState(null);
  const [previewLeft, setPreviewLeft] = useState(0);
  const location = useLocation();
  const menuButtonRef = useRef(null);
  const desktopNavRef = useRef(null);
  const previewCloseTimer = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const { paused } = useMotion();
  const reduceMotion = Boolean(prefersReducedMotion || paused);
  const activePreviewItem = navigation.find((item) => item.to === activePreview);

  useEffect(() => {
    setMenuOpen(false);
    setActivePreview(null);
  }, [location.pathname]);

  useEffect(() => {
    document.body.classList.toggle("menu-is-open", menuOpen);
    return () => document.body.classList.remove("menu-is-open");
  }, [menuOpen]);

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key !== "Escape") return;
      if (activePreview) {
        setActivePreview(null);
      } else if (menuOpen) {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [activePreview, menuOpen]);

  useEffect(
    () => () => {
      if (previewCloseTimer.current) window.clearTimeout(previewCloseTimer.current);
    },
    [],
  );

  function showDesktopPreview(item, link) {
    if (previewCloseTimer.current) window.clearTimeout(previewCloseTimer.current);
    const nav = desktopNavRef.current;
    if (!nav) return;
    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const previewWidth = Math.min(226, nav.clientWidth);
    const center = linkRect.left - navRect.left + linkRect.width / 2;
    setPreviewLeft(Math.max(0, Math.min(nav.clientWidth - previewWidth, center - previewWidth / 2)));
    setActivePreview(item.to);
  }

  function schedulePreviewClose() {
    if (previewCloseTimer.current) window.clearTimeout(previewCloseTimer.current);
    previewCloseTimer.current = window.setTimeout(() => {
      if (!desktopNavRef.current?.contains(document.activeElement)) {
        setActivePreview(null);
      }
    }, 100);
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="wordmark" to="/" aria-label="Excel Media home">
          <Mark />
          <span>Excel Media</span>
        </Link>
        <nav
          ref={desktopNavRef}
          className="desktop-nav"
          aria-label="Main navigation"
          onMouseLeave={schedulePreviewClose}
          onMouseEnter={() => {
            if (previewCloseTimer.current) window.clearTimeout(previewCloseTimer.current);
          }}
        >
          {navigation.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onMouseEnter={(event) => showDesktopPreview(item, event.currentTarget)}
              onFocus={(event) => showDesktopPreview(item, event.currentTarget)}
              onBlur={(event) => {
                if (!desktopNavRef.current?.contains(event.relatedTarget)) {
                  schedulePreviewClose();
                }
              }}
            >
              {item.label}
            </NavLink>
          ))}
          <AnimatePresence mode="wait" initial={false}>
            {activePreviewItem && (
              <NavigationPreview
                key={activePreviewItem.to}
                item={activePreviewItem}
                reduceMotion={reduceMotion}
                style={{ left: `${previewLeft}px` }}
              />
            )}
          </AnimatePresence>
        </nav>
        <Link className="button button--primary header-cta" to="/contact#contact-form">
          Start a project <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
        <button
          ref={menuButtonRef}
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>
      <div
        className={`mobile-navigation${menuOpen ? " is-open" : ""}`}
        id="mobile-navigation"
        aria-hidden={!menuOpen}
      >
        <nav aria-label="Mobile navigation">
          {navigation.map((item, index) => (
            <div className="mobile-nav-item" key={item.to}>
              <NavLink
                className="mobile-nav-link"
                to={item.to}
                end={item.to === "/"}
                tabIndex={menuOpen ? 0 : -1}
                onClick={() => {
                  setMenuOpen(false);
                  setActivePreview(null);
                }}
              >
                <span className="mobile-nav-number">0{index + 1}</span>
                <span>{item.label}</span>
                <ArrowUpRight size={20} aria-hidden="true" />
              </NavLink>
              <button
                className="mobile-nav-preview-toggle"
                type="button"
                tabIndex={menuOpen ? 0 : -1}
                aria-label={`${activePreview === item.to ? "Hide" : "Show"} ${item.label} image preview`}
                aria-expanded={activePreview === item.to}
                onClick={() =>
                  setActivePreview((current) => (current === item.to ? null : item.to))
                }
              >
                Preview
              </button>
              <AnimatePresence initial={false}>
                {activePreview === item.to && (
                  <NavigationPreview
                    key={`mobile-${item.to}`}
                    item={item}
                    compact
                    reduceMotion={reduceMotion}
                  />
                )}
              </AnimatePresence>
            </div>
          ))}
          <Link
            className="button button--primary mobile-project-button"
            to="/contact#contact-form"
            tabIndex={menuOpen ? 0 : -1}
            onClick={() => setMenuOpen(false)}
          >
            Start a project <ArrowUpRight size={18} aria-hidden="true" />
          </Link>
          <StudioClocks compact />
        </nav>
      </div>
    </header>
  );
}

function OfficeFooter({ office }) {
  const mapUrl = `https://www.openstreetmap.org/search?query=${encodeURIComponent(office.mapQuery)}`;
  return (
    <div className="footer-office">
      <p className="footer-label">{office.name}</p>
      <address>{office.address}</address>
      <a href={office.tel}>{office.phone}</a>
      <a href={mapUrl} target="_blank" rel="noreferrer">
        Get directions <ArrowUpRight size={14} aria-hidden="true" />
      </a>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <img
            src="/images/brand/excel-media-logo.png"
            alt="Excel Media"
            width="112"
            height="55"
          />
          <p>Film production, line production and post-production.</p>
          <a className="footer-email" href={`mailto:${email}`}>
            {email}
          </a>
        </div>
        <div className="footer-nav-column">
          <p className="footer-label">Pages</p>
          {navigation.map((item) => (
            <Link key={item.to} to={item.to}>
              {item.label}
            </Link>
          ))}
        </div>
        <div className="footer-nav-column">
          <p className="footer-label">Services</p>
          {services.map((service) => (
            <Link key={service.id} to={`/services#${service.id}`}>
              {service.title}
            </Link>
          ))}
        </div>
        <OfficeFooter office={offices[0]} />
        <OfficeFooter office={offices[1]} />
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Excel Media</span>
        <a href={whatsappHref} target="_blank" rel="noreferrer">
          WhatsApp production desk <ArrowUpRight size={14} aria-hidden="true" />
        </a>
        <a href="https://www.pexels.com/license/" target="_blank" rel="noreferrer">
          Illustrative photography via Pexels
        </a>
        <MotionToggle className="footer-motion-toggle" />
        <StudioClocks />
      </div>
    </footer>
  );
}

export function SectionHeading({ eyebrow, title, lead, light = false, id }) {
  return (
    <div className={`section-heading${light ? " section-heading--light" : ""}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 id={id}>{title}</h2>
      {lead && <p className="section-lead">{lead}</p>}
    </div>
  );
}

export function PageIntro({
  label,
  title,
  description,
  image,
  alt,
  imageBackdrop,
  dark = false,
}) {
  const imageFrame = (
    <div className="page-intro-image">
      <img src={image} alt={alt} />
    </div>
  );

  return (
    <section className={`page-intro${dark ? " page-intro--dark" : ""}`}>
      <div className="page-intro-copy">
        <p className="eyebrow">{label}</p>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {imageBackdrop ? (
        <div className="page-intro-image-stack">
          <div className="page-intro-image-stack__back" aria-hidden="true">
            <img src={imageBackdrop} alt="" />
          </div>
          {imageFrame}
        </div>
      ) : (
        imageFrame
      )}
    </section>
  );
}
