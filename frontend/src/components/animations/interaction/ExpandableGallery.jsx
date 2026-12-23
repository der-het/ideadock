import { useState } from "react";

import { motion, AnimatePresence } from "motion/react";

import { ArrowUpRight } from "lucide-react";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import "./Gestures.css";

export default function ExpandableGallery({
  items = [],
  className = "",
  initialIndex = 0,
  expandedFlex = 4,
  label = "Explore features",
}) {
  const [selectedIndex, setSelectedIndex] = useState(initialIndex);

  const [hoveredIndex, setHoveredIndex] = useState(null);

  const { reducedMotion, allowPointerEffects } = useMotionPreferences();

  const activeIndex = Math.max(
    0,
    Math.min(items.length - 1, hoveredIndex ?? selectedIndex),
  );

  if (!items.length) return null;

  return (
    <section
      className={`id-expandable-gallery ${className}`}
      aria-label={label}
      onPointerLeave={() => {
        setHoveredIndex(null);
      }}
    >
      {items.map((item, index) => {
        const active = index === activeIndex;

        const Icon = item.icon;

        return (
          <motion.article
            key={item.id || index}
            className={[
              "id-gallery-panel",

              active ? "id-gallery-panel-active" : "",
            ]
              .filter(Boolean)
              .join(" ")}
            animate={{
              flexGrow: active ? expandedFlex : 1,
            }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : {
                    type: "spring",
                    stiffness: 160,
                    damping: 24,
                    mass: 0.9,
                  }
            }
            onPointerEnter={(event) => {
              if (allowPointerEffects && event.pointerType === "mouse") {
                setHoveredIndex(index);
              }
            }}
            style={{
              "--id-gallery-color": item.color || "#2563eb",
            }}
          >
            {item.image && (
              <img
                className="id-gallery-image"
                src={item.image}
                alt=""
                loading="lazy"
                draggable={false}
              />
            )}

            <div className="id-gallery-shade" aria-hidden="true" />

            <button
              type="button"
              className="id-gallery-trigger"
              aria-expanded={active}
              onFocus={() => {
                setHoveredIndex(null);

                setSelectedIndex(index);
              }}
              onClick={() => {
                setHoveredIndex(null);

                setSelectedIndex(index);
              }}
            >
              <span className="id-gallery-number">
                {String(index + 1).padStart(2, "0")}
              </span>

              {Icon && (
                <Icon
                  className="id-gallery-icon"
                  size={32}
                  aria-hidden="true"
                />
              )}

              <span className="id-gallery-title">{item.title}</span>

              <ArrowUpRight
                className="id-gallery-arrow"
                size={22}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence initial={false}>
              {active && (
                <motion.div
                  className="id-gallery-details"
                  initial={
                    reducedMotion
                      ? false
                      : {
                          opacity: 0,
                          y: 15,
                        }
                  }
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  exit={{
                    opacity: 0,
                    y: reducedMotion ? 0 : 8,
                  }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.25,
                  }}
                >
                  {item.description && <p>{item.description}</p>}

                  {item.content}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.article>
        );
      })}
    </section>
  );
}
