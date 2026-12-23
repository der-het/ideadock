import { useRef, useState } from "react";

import { createPortal } from "react-dom";

import { Link } from "react-router-dom";

import { motion, AnimatePresence } from "motion/react";

import { ArrowUpRight, ArrowRight, X } from "lucide-react";

import Magnetic from "../../animations/interaction/Magnetic";

import VelocityMarquee from "../../animations/typography/VelocityMarquee";

import useMenuAccessibility from "./useMenuAccessibility";

import MenuArtwork from "./MenuArtwork";

import { PUBLIC_NAVIGATION, isNavigationActive } from "./navigationData";

import "./CinematicMenu.css";

const EASE = [0.22, 1, 0.36, 1];

function MenuContent({
  panelId,
  pathname,
  accountLinks,
  closeMenu,
  triggerRef,
  reducedMotion,
  allowPointerEffects,
}) {
  const portalRef = useRef(null);
  const dialogRef = useRef(null);

  const currentId =
    PUBLIC_NAVIGATION.find((item) => isNavigationActive(pathname, item.href))
      ?.id || "home";

  const [hoveredId, setHoveredId] = useState(null);

  const [focusedId, setFocusedId] = useState(null);

  const activeId = hoveredId || focusedId || currentId;

  useMenuAccessibility({
    dialogRef,
    portalRef,
    triggerRef,
    onClose: closeMenu,
  });

  const duration = reducedMotion ? 0 : 0.65;

  return (
    <motion.div
      ref={portalRef}
      className="id-cinematic-menu-portal"
      initial="closed"
      animate="open"
      exit="closed"
    >
      <motion.div
        className="id-cinematic-menu-curtain"
        aria-hidden="true"
        variants={{
          closed: {
            scaleY: 0,
          },
          open: {
            scaleY: 1,
          },
        }}
        transition={{
          duration,
          ease: EASE,
        }}
      />

      <motion.div
        ref={dialogRef}
        id={panelId}
        className="id-cinematic-menu-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${panelId}-title`}
        tabIndex={-1}
        variants={{
          closed: {
            clipPath: "inset(0 0 100% 0)",
            opacity: reducedMotion ? 0 : 1,
          },
          open: {
            clipPath: "inset(0 0 0% 0)",
            opacity: 1,
          },
        }}
        transition={{
          duration,
          delay: reducedMotion ? 0 : 0.09,
          ease: EASE,
        }}
      >
        <header className="id-cinematic-menu-header">
          <Link
            to="/"
            className="id-cinematic-menu-brand"
            onClick={closeMenu}
            aria-label="IDEADOCK home"
          >
            <img src="/logo.svg" alt="" width="36" height="36" />

            <span>
              IDEADOCK<span>.</span>
            </span>
          </Link>

          <span className="id-cinematic-menu-header-label">
            BEYOND THE INTERFACE
          </span>

          <Magnetic
            strength={0.2}
            maxDistance={10}
            disabled={!allowPointerEffects}
          >
            <button
              type="button"
              className="id-cinematic-menu-close"
              onClick={closeMenu}
              data-menu-initial-focus
              aria-label="Close navigation"
            >
              <X size={23} strokeWidth={1.7} aria-hidden="true" />

              <span>CLOSE</span>
            </button>
          </Magnetic>
        </header>

        <div className="id-cinematic-menu-body">
          <div className="id-cinematic-menu-content">
            <motion.div
              className="id-cinematic-menu-intro"
              variants={{
                closed: {
                  opacity: 0,
                  y: reducedMotion ? 0 : 15,
                },
                open: {
                  opacity: 1,
                  y: 0,
                },
              }}
              transition={{
                duration: reducedMotion ? 0 : 0.4,
                delay: reducedMotion ? 0 : 0.2,
              }}
            >
              <span>01 — NAVIGATION</span>

              <h2 id={`${panelId}-title`}>Explore IDEADOCK.</h2>
            </motion.div>

            <nav
              className="id-cinematic-menu-links"
              aria-label="Main navigation"
              onPointerLeave={() => {
                setHoveredId(null);
              }}
            >
              {PUBLIC_NAVIGATION.map((item, index) => {
                const current = isNavigationActive(pathname, item.href);

                return (
                  <div key={item.id} className="id-cinematic-menu-link-mask">
                    <motion.div
                      variants={{
                        closed: {
                          y: reducedMotion ? 0 : "110%",
                          opacity: 0,
                        },
                        open: {
                          y: 0,
                          opacity: 1,
                        },
                      }}
                      transition={{
                        duration: reducedMotion ? 0 : 0.65,

                        delay: reducedMotion ? 0 : 0.24 + index * 0.085,

                        ease: EASE,
                      }}
                    >
                      <Link
                        to={item.href}
                        className={[
                          "id-cinematic-menu-link",
                          current ? "is-current" : "",
                          activeId === item.id ? "is-artwork-active" : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        aria-current={current ? "page" : undefined}
                        onClick={closeMenu}
                        onPointerEnter={(event) => {
                          if (event.pointerType === "mouse") {
                            setHoveredId(item.id);
                          }
                        }}
                        onFocus={() => {
                          setFocusedId(item.id);
                        }}
                        onBlur={() => {
                          setFocusedId(null);
                        }}
                      >
                        <span className="id-cinematic-menu-link-number">
                          {item.number}
                        </span>

                        <span className="id-cinematic-menu-link-copy">
                          <strong>{item.label}</strong>

                          <small>{item.description}</small>
                        </span>

                        <motion.span
                          className="id-cinematic-menu-link-arrow"
                          whileHover={
                            reducedMotion
                              ? undefined
                              : {
                                  x: 3,
                                  y: -3,
                                }
                          }
                        >
                          <ArrowUpRight
                            size={30}
                            strokeWidth={1.4}
                            aria-hidden="true"
                          />
                        </motion.span>
                      </Link>
                    </motion.div>
                  </div>
                );
              })}
            </nav>

            {accountLinks.length > 0 && (
              <motion.div
                className="id-cinematic-menu-account"
                variants={{
                  closed: {
                    opacity: 0,
                    y: reducedMotion ? 0 : 15,
                  },
                  open: {
                    opacity: 1,
                    y: 0,
                  },
                }}
                transition={{
                  duration: reducedMotion ? 0 : 0.4,
                  delay: reducedMotion ? 0 : 0.5,
                }}
              >
                <span className="id-cinematic-menu-account-label">
                  YOUR NEXT MOVE
                </span>

                <div className="id-cinematic-menu-actions">
                  {accountLinks.map((item) => (
                    <Magnetic
                      key={item.id}
                      strength={0.15}
                      maxDistance={8}
                      disabled={!allowPointerEffects}
                    >
                      <Link
                        to={item.href}
                        onClick={closeMenu}
                        className={[
                          "id-cinematic-menu-account-link",
                          item.primary ? "is-primary" : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                      >
                        {item.label}

                        <ArrowRight size={17} aria-hidden="true" />
                      </Link>
                    </Magnetic>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          <motion.aside
            className="id-cinematic-menu-artwork-column"
            variants={{
              closed: {
                opacity: 0,
                scale: reducedMotion ? 1 : 0.96,
              },
              open: {
                opacity: 1,
                scale: 1,
              },
            }}
            transition={{
              duration: reducedMotion ? 0 : 0.7,
              delay: reducedMotion ? 0 : 0.25,
              ease: EASE,
            }}
            aria-hidden="true"
          >
            <MenuArtwork
              activeId={activeId}
              reducedMotion={reducedMotion}
              allowPointerEffects={allowPointerEffects}
            />
          </motion.aside>
        </div>

        <footer className="id-cinematic-menu-footer">
          <div className="id-cinematic-menu-marquee" aria-hidden="true">
            <VelocityMarquee
              text="IDEAS NEED PEOPLE."
              separator="✳"
              speed={35}
              velocityStrength={0}
              pauseOnHover={false}
            />
          </div>

          <div className="id-cinematic-menu-footer-meta">
            <span>DISCOVER. CONNECT. COLLABORATE.</span>
            <span>IDEADOCK © {new Date().getFullYear()}</span>
          </div>
        </footer>
      </motion.div>
    </motion.div>
  );
}

export default function CinematicMenu({ menuOpen, ...props }) {
  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <AnimatePresence initial={false}>
      {menuOpen && <MenuContent key="ideadock-cinematic-menu" {...props} />}
    </AnimatePresence>,
    document.body,
  );
}
