import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  useLocation,
} from "react-router-dom";

export default function useEditorialNavigation() {
  const location = useLocation();

  const rootRef = useRef(null);
  const menuButtonRef = useRef(null);

  const [menuOpen, setMenuOpen] =
    useState(false);

  const [scrolled, setScrolled] =
    useState(() => {
      return (
        typeof window !== "undefined" &&
        window.scrollY > 16
      );
    });

  const openMenu = useCallback(() => {
    setMenuOpen(true);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  const toggleMenu = useCallback(() => {
    setMenuOpen((previous) => !previous);
  }, []);

  useEffect(() => {
    let frame = 0;

    function updateScrollState() {
      frame = 0;

      setScrolled(
        window.scrollY > 16
      );
    }

    function handleScroll() {
      if (frame) return;

      frame = window.requestAnimationFrame(
        updateScrollState
      );
    }

    updateScrollState();

    window.addEventListener(
      "scroll",
      handleScroll,
      { passive: true }
    );

    return () => {
      window.removeEventListener(
        "scroll",
        handleScroll
      );

      if (frame) {
        window.cancelAnimationFrame(frame);
      }
    };
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [
    location.pathname,
    location.search,
    location.hash,
  ]);

  return {
    pathname: location.pathname,

    rootRef,
    menuButtonRef,

    menuOpen,
    scrolled,

    openMenu,
    closeMenu,
    toggleMenu,
  };
}
