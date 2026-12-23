import { useEffect, useRef, useState } from "react";

import { AnimatePresence, motion, useInView } from "motion/react";

import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import "./Gestures.css";

const variants = {
  enter: (direction) => ({
    x: direction > 0 ? "100%" : "-100%",
    opacity: 0,
    scale: 0.96,
  }),

  center: {
    x: "0%",
    opacity: 1,
    scale: 1,
  },

  exit: (direction) => ({
    x: direction > 0 ? "-100%" : "100%",
    opacity: 0,
    scale: 0.96,
  }),
};

function wrap(index, length) {
  return ((index % length) + length) % length;
}

export default function SwipeCarousel({
  slides = [],
  renderSlide,
  className = "",
  autoplay = true,
  interval = 4500,
  label = "Featured content",
  showNavigation = true,
}) {
  const rootRef = useRef(null);

  const [page, setPage] = useState({
    index: 0,
    direction: 1,
  });

  const [hovering, setHovering] = useState(false);

  const [focused, setFocused] = useState(false);

  const [paused, setPaused] = useState(false);

  const [dragging, setDragging] = useState(false);

  const [documentVisible, setDocumentVisible] = useState(
    () => !document.hidden,
  );

  const { reducedMotion } = useMotionPreferences();

  const isInView = useInView(rootRef, {
    amount: 0.2,
  });

  const count = slides.length;

  const activeIndex = count > 0 ? wrap(page.index, count) : 0;

  function paginate(direction) {
    if (count < 2) return;

    setPage((previous) => ({
      index: wrap(previous.index + direction, count),

      direction,
    }));
  }

  function goTo(index) {
    if (index === activeIndex) return;

    setPage({
      index,

      direction: index > activeIndex ? 1 : -1,
    });
  }

  useEffect(() => {
    function updateVisibility() {
      setDocumentVisible(!document.hidden);
    }

    document.addEventListener("visibilitychange", updateVisibility);

    return () => {
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  useEffect(() => {
    if (
      !autoplay ||
      reducedMotion ||
      paused ||
      hovering ||
      focused ||
      dragging ||
      !isInView ||
      !documentVisible ||
      count < 2
    ) {
      return undefined;
    }

    const timer = window.setInterval(
      () => {
        setPage((previous) => ({
          index: wrap(previous.index + 1, count),

          direction: 1,
        }));
      },
      Math.max(1500, interval),
    );

    return () => {
      window.clearInterval(timer);
    };
  }, [
    autoplay,
    reducedMotion,
    paused,
    hovering,
    focused,
    dragging,
    isInView,
    documentVisible,
    count,
    interval,
  ]);

  function handleDragEnd(_, info) {
    setDragging(false);

    const offset = info.offset.x;
    const velocity = info.velocity.x;

    if (offset < -70 || velocity < -500) {
      paginate(1);
    } else if (offset > 70 || velocity > 500) {
      paginate(-1);
    }
  }

  function handleKeyDown(event) {
    if (event.target !== event.currentTarget) {
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();

      paginate(-1);
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();

      paginate(1);
    }

    if (event.key === "Home") {
      event.preventDefault();

      goTo(0);
    }

    if (event.key === "End") {
      event.preventDefault();

      goTo(count - 1);
    }
  }

  if (!count) return null;

  const currentSlide = slides[activeIndex];

  return (
    <section
      ref={rootRef}
      className={`id-swipe-carousel ${className}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onPointerEnter={() => {
        setHovering(true);
      }}
      onPointerLeave={() => {
        setHovering(false);
      }}
      onFocusCapture={() => {
        setFocused(true);
      }}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
    >
      <div className="id-carousel-viewport">
        <AnimatePresence
          initial={false}
          custom={page.direction}
          mode="popLayout"
        >
          <motion.div
            key={activeIndex}
            className="id-carousel-slide"
            role="group"
            aria-roledescription="slide"
            aria-label={`${activeIndex + 1} of ${count}`}
            custom={page.direction}
            variants={reducedMotion ? undefined : variants}
            initial={reducedMotion ? false : "enter"}
            animate={reducedMotion ? undefined : "center"}
            exit={reducedMotion ? undefined : "exit"}
            transition={{
              x: {
                type: "spring",
                stiffness: 220,
                damping: 28,
              },

              opacity: {
                duration: 0.25,
              },

              scale: {
                duration: 0.3,
              },
            }}
            drag={!reducedMotion && count > 1 ? "x" : false}
            dragConstraints={{
              left: 0,
              right: 0,
            }}
            dragElastic={0.35}
            dragMomentum={false}
            onDragStart={() => {
              setDragging(true);
            }}
            onDragEnd={handleDragEnd}
            data-cursor={!reducedMotion && count > 1 ? "drag" : undefined}
          >
            {renderSlide
              ? renderSlide(currentSlide, activeIndex)
              : currentSlide}
          </motion.div>
        </AnimatePresence>
      </div>

      {count > 1 && (
        <div className="id-carousel-controls">
          {(showNavigation || reducedMotion) && (
            <button
              type="button"
              className="id-carousel-arrow"
              aria-label="Previous slide"
              onClick={() => paginate(-1)}
            >
              <ChevronLeft size={20} />
            </button>
          )}

          <div className="id-carousel-dots">
            {slides.map((_, index) => (
              <button
                type="button"
                key={index}
                className={[
                  "id-carousel-dot",

                  index === activeIndex ? "id-carousel-dot-active" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={index === activeIndex ? "true" : undefined}
                onClick={() => goTo(index)}
              />
            ))}
          </div>

          {(showNavigation || reducedMotion) && (
            <button
              type="button"
              className="id-carousel-arrow"
              aria-label="Next slide"
              onClick={() => paginate(1)}
            >
              <ChevronRight size={20} />
            </button>
          )}

          {autoplay && !reducedMotion && (
            <button
              type="button"
              className="id-carousel-arrow"
              aria-label={
                paused ? "Resume automatic slides" : "Pause automatic slides"
              }
              onClick={() => {
                setPaused((value) => !value);
              }}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
