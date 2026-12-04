import { useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Route, Routes, useLocation } from "react-router-dom";
import { Footer, Header } from "./components/Site.jsx";
import { MotionProvider, useMotion } from "./components/MotionContext.jsx";
import Preloader from "./components/Preloader.jsx";
import ScrollThread from "./components/ScrollThread.jsx";
import Seo from "./components/Seo.jsx";
import Home from "./pages/Home.jsx";
import Work from "./pages/Work.jsx";
import Services from "./pages/Services.jsx";
import About from "./pages/About.jsx";
import Team from "./pages/Team.jsx";
import Contact from "./pages/Contact.jsx";

function RouteContent() {
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const { paused } = useMotion();

  useEffect(() => {
    const target = location.hash ? document.querySelector(location.hash) : null;
    if (target) {
      window.requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [location.pathname, location.hash]);

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.main
        id="main"
        key={location.pathname}
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduceMotion ? undefined : { opacity: 0 }}
        transition={{ duration: reduceMotion || paused ? 0 : 0.24, ease: [0.2, 0.8, 0.2, 1] }}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/work" element={<Work />} />
          <Route path="/services" element={<Services />} />
          <Route path="/about" element={<About />} />
          <Route path="/team" element={<Team />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </motion.main>
    </AnimatePresence>
  );
}

function AppContent() {
  const location = useLocation();

  return (
    <Preloader>
      <>
        <Seo />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Header />
        {(location.pathname === "/" || location.pathname === "/about") && <ScrollThread />}
        <RouteContent />
        <Footer />
      </>
    </Preloader>
  );
}

export default function App() {
  return (
    <MotionProvider>
      <AppContent />
    </MotionProvider>
  );
}
