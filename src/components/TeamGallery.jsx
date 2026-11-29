import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMotion } from "./MotionContext.jsx";

function getPageSize() {
  if (window.innerWidth < 620) return 1;
  if (window.innerWidth < 900) return 2;
  return 3;
}

const slideVariants = {
  enter: (direction) => ({
    x: direction > 0 ? 36 : -36,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction) => ({
    x: direction > 0 ? -36 : 36,
    opacity: 0,
  }),
};

export default function TeamGallery({ people, compact = false }) {
  const prefersReducedMotion = useReducedMotion();
  const { paused } = useMotion();
  const [pageSize, setPageSize] = useState(getPageSize);
  const [pageIndex, setPageIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const pointerStart = useRef(null);
  const pageSizeRef = useRef(pageSize);
  const pageIndexRef = useRef(pageIndex);
  const reduceMotion = Boolean(prefersReducedMotion || paused);
  const pageCount = Math.max(1, Math.ceil(people.length / pageSize));
  const activePage = Math.min(pageIndex, pageCount - 1);
  const firstIndex = activePage * pageSize;
  const pagePeople = people.slice(firstIndex, firstIndex + pageSize);
  const lastIndex = firstIndex + pagePeople.length;
  const centerIndex = Math.floor((pagePeople.length - 1) / 2);

  useEffect(() => {
    const updatePageSize = () => {
      const nextPageSize = getPageSize();
      if (pageSizeRef.current === nextPageSize) return;
      const firstVisibleIndex = pageIndexRef.current * pageSizeRef.current;
      const nextPageIndex = Math.floor(firstVisibleIndex / nextPageSize);
      pageSizeRef.current = nextPageSize;
      pageIndexRef.current = nextPageIndex;
      setPageSize(nextPageSize);
      setPageIndex(nextPageIndex);
    };

    window.addEventListener("resize", updatePageSize, { passive: true });
    return () => window.removeEventListener("resize", updatePageSize);
  }, []);

  useEffect(() => {
    if (pageIndex !== activePage) {
      pageIndexRef.current = activePage;
      setPageIndex(activePage);
    }
  }, [activePage, pageIndex]);

  function showPage(nextPage) {
    if (nextPage < 0 || nextPage >= pageCount || nextPage === activePage) return;
    setDirection(nextPage > activePage ? 1 : -1);
    pageIndexRef.current = nextPage;
    setPageIndex(nextPage);
  }

  function finishSwipe(x, y) {
    if (!pointerStart.current) return;
    const deltaX = x - pointerStart.current.x;
    const deltaY = y - pointerStart.current.y;
    pointerStart.current = null;
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;
    showPage(activePage + (deltaX < 0 ? 1 : -1));
  }

  function handleMouseDown(event) {
    if (event.button !== 0) return;
    pointerStart.current = { x: event.clientX, y: event.clientY };
  }

  function handleTouchStart(event) {
    const touch = event.changedTouches[0];
    if (touch) pointerStart.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event) {
    const touch = event.changedTouches[0];
    if (touch) finishSwipe(touch.clientX, touch.clientY);
  }

  return (
    <div className={`team-portrait-gallery${compact ? " team-portrait-gallery--compact" : ""}`}>
      <div className="team-gallery-toolbar">
        <p className="team-gallery-status" aria-live="polite" aria-atomic="true">
          Portraits {firstIndex + 1}–{lastIndex} of {people.length}
        </p>
        {pageCount > 1 && (
          <div className="team-gallery-controls" role="group" aria-label="Team portraits">
            <button
              className="team-gallery-arrow"
              type="button"
              aria-label="Previous team portraits"
              onClick={() => showPage(activePage - 1)}
              disabled={activePage === 0}
            >
              <ChevronLeft size={19} aria-hidden="true" />
            </button>
            <button
              className="team-gallery-arrow"
              type="button"
              aria-label="Next team portraits"
              onClick={() => showPage(activePage + 1)}
              disabled={activePage === pageCount - 1}
            >
              <ChevronRight size={19} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      <div
        className="team-gallery-viewport"
        onMouseDown={handleMouseDown}
        onMouseUp={(event) => finishSwipe(event.clientX, event.clientY)}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          pointerStart.current = null;
        }}
      >
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={`${activePage}-${pageSize}`}
            className="team-gallery-slide"
            role="group"
            aria-roledescription="slide"
            aria-label={`Portraits ${firstIndex + 1} through ${lastIndex} of ${people.length}`}
            custom={direction}
            variants={slideVariants}
            initial={reduceMotion ? false : "enter"}
            animate="center"
            exit={reduceMotion ? { opacity: 0 } : "exit"}
            transition={{
              duration: reduceMotion ? 0 : 0.42,
              ease: [0.22, 0.72, 0.24, 1],
            }}
          >
            {pagePeople.map((person, index) => {
              const isCenter = pagePeople.length === 1 || index === centerIndex;
              return (
                <motion.article
                  className={`team-profile${person.image ? "" : " team-profile--text"}${
                    isCenter ? " team-profile--center" : " team-profile--side"
                  }`}
                  key={person.name}
                  initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.16 }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.38,
                    delay: reduceMotion ? 0 : index * 0.07,
                  }}
                >
                  <div className="team-profile-image">
                    {person.image ? (
                      <img src={person.image} alt={`Portrait of ${person.name}`} loading="lazy" />
                    ) : (
                      <span className="team-initials" aria-hidden="true">
                        {person.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}
                      </span>
                    )}
                  </div>
                  <div className="team-profile-copy">
                    <h2>{person.name}</h2>
                    <p className="team-profile-role">{person.role}</p>
                    {!compact && <p>{person.bio}</p>}
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
