import { useId, lazy, Suspense, useState } from "react";

import { Link } from "react-router-dom";

import { motion } from "motion/react";

import { ArrowUpRight, Plus } from "lucide-react";

import { useApp } from "../../context/AppContext";

import useMotionPreferences from "../../hooks/animation/useMotionPreferences";

import Magnetic from "../animations/interaction/Magnetic";

import Elastic from "../animations/interaction/Elastic";

import useEditorialNavigation from "./navigation/useEditorialNavigation";

import {
  PUBLIC_NAVIGATION,
  getAccountNavigation,
  isNavigationActive,
} from "./navigation/navigationData";

import "./EditorialNavbar.css";

const CinematicMenu = lazy(() => import("./navigation/CinematicMenu"));

function EditorialBrand({ onNavigate, reducedMotion }) {
  return (
    <Link
      to="/"
      className="id-editorial-brand"
      aria-label="IDEADOCK home"
      onClick={onNavigate}
    >
      <motion.span
        className="id-editorial-brand-symbol"
        whileHover={
          reducedMotion
            ? undefined
            : {
                rotate: -8,
                scale: 1.06,
              }
        }
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 22,
        }}
      >
        <img src="/logo.svg" alt="" width="36" height="36" draggable={false} />
      </motion.span>

      <span className="id-editorial-brand-word">
        IDEADOCK
        <span className="id-editorial-brand-period" aria-hidden="true">
          .
        </span>
      </span>
    </Link>
  );
}

function EditorialNavLink({
  item,
  pathname,
  allowPointerEffects,
  reducedMotion,
  onNavigate,
}) {
  const active = isNavigationActive(pathname, item.href);

  return (
    <Magnetic strength={0.16} maxDistance={8} disabled={!allowPointerEffects}>
      <Link
        to={item.href}
        onClick={onNavigate}
        className={["id-editorial-nav-link", active ? "is-active" : ""]
          .filter(Boolean)
          .join(" ")}
        aria-current={active ? "page" : undefined}
      >
        <span className="id-editorial-nav-label">{item.label}</span>

        {active && (
          <motion.span
            className="id-editorial-nav-indicator"
            layoutId={
              reducedMotion ? undefined : "id-editorial-active-indicator"
            }
            transition={{
              type: "spring",
              stiffness: 400,
              damping: 34,
            }}
            aria-hidden="true"
          />
        )}
      </Link>
    </Magnetic>
  );
}

function EditorialAccountLink({ item, allowPointerEffects, onNavigate }) {
  return (
    <Magnetic strength={0.16} maxDistance={9} disabled={!allowPointerEffects}>
      <Link
        to={item.href}
        onClick={onNavigate}
        className={[
          "id-editorial-account-link",
          item.primary ? "is-primary" : "is-secondary",
        ].join(" ")}
      >
        <span>{item.label}</span>

        {item.primary && (
          <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" />
        )}
      </Link>
    </Magnetic>
  );
}

export default function EditorialNavbar() {
  const panelId = useId();

  const [menuRequested, setMenuRequested] = useState(false);

  const { currentUser, isAuthenticated, authLoading } = useApp();

  const { reducedMotion, allowPointerEffects } = useMotionPreferences();

  const {
    pathname,

    rootRef,
    menuButtonRef,

    menuOpen,
    scrolled,

    closeMenu,
    toggleMenu,
  } = useEditorialNavigation();

  const accountLinks = getAccountNavigation({
    currentUser,
    isAuthenticated,
    authLoading,
  });

  function prepareMenu() {
    setMenuRequested(true);
  }

  function handleMenuClick() {
    prepareMenu();
    toggleMenu();
  }

  return (
    <>
      <header
        ref={rootRef}
        className={[
          "id-editorial-navbar",
          scrolled ? "is-scrolled" : "",
          menuOpen ? "is-menu-open" : "",
        ]
          .filter(Boolean)
          .join(" ")}
      >
        <div className="id-editorial-navbar-inner">
          <div className="id-editorial-navbar-left">
            <EditorialBrand
              reducedMotion={reducedMotion}
              onNavigate={closeMenu}
            />
          </div>

          <nav
            className="id-editorial-navbar-center"
            aria-label="Main navigation"
          >
            {PUBLIC_NAVIGATION.map((item) => (
              <EditorialNavLink
                key={item.id}
                item={item}
                pathname={pathname}
                reducedMotion={reducedMotion}
                allowPointerEffects={allowPointerEffects}
                onNavigate={closeMenu}
              />
            ))}
          </nav>

          <div className="id-editorial-navbar-right">
            <div className="id-editorial-account-actions">
              {accountLinks.map((item) => (
                <EditorialAccountLink
                  key={item.id}
                  item={item}
                  allowPointerEffects={allowPointerEffects}
                  onNavigate={closeMenu}
                />
              ))}
            </div>

            <Elastic
              hoverScale={1.025}
              pressScale={0.96}
              lift={0}
              disabled={!allowPointerEffects}
            >
              <button
                ref={menuButtonRef}
                type="button"
                className="id-editorial-menu-button"
                aria-expanded={menuOpen}
                aria-haspopup="dialog"
                aria-controls={menuOpen ? panelId : undefined}
                aria-label={menuOpen ? "Close navigation" : "Open navigation"}
                onPointerEnter={prepareMenu}
                onFocus={prepareMenu}
                onClick={handleMenuClick}
              >
                <motion.span
                  className="id-editorial-menu-icon"
                  animate={{
                    rotate: menuOpen ? 45 : 0,
                  }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.3,

                    ease: [0.22, 1, 0.36, 1],
                  }}
                  aria-hidden="true"
                >
                  <Plus size={21} strokeWidth={1.8} />
                </motion.span>

                <span>{menuOpen ? "CLOSE" : "MENU"}</span>
              </button>
            </Elastic>
          </div>
        </div>
      </header>

      {menuRequested && (
        <Suspense
          fallback={
            menuOpen ? (
              <div className="id-editorial-menu-loading" role="status">
                Loading navigation…
              </div>
            ) : null
          }
        >
          <CinematicMenu
            panelId={panelId}
            pathname={pathname}
            accountLinks={accountLinks}
            menuOpen={menuOpen}
            closeMenu={closeMenu}
            triggerRef={menuButtonRef}
            reducedMotion={reducedMotion}
            allowPointerEffects={allowPointerEffects}
          />
        </Suspense>
      )}
    </>
  );
}
