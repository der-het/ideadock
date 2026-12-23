import { useEffect, useRef } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

function getFocusableElements(container) {
  if (!container) return [];

  return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
    (element) => {
      return (
        element.getClientRects().length > 0 &&
        !element.closest("[inert]") &&
        element.getAttribute("aria-hidden") !== "true"
      );
    },
  );
}

export default function useMenuAccessibility({
  dialogRef,
  portalRef,
  triggerRef,
  onClose,
}) {
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    const portal = portalRef.current;

    if (!dialog || !portal) return;

    const body = document.body;

    const previousOverflow = body.style.overflow;
    const previousPadding = body.style.paddingRight;

    const previousFocus = document.activeElement;

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    const existingPadding =
      parseFloat(window.getComputedStyle(body).paddingRight) || 0;

    const backgroundElements = Array.from(body.children).filter((element) => {
      return (
        element !== portal &&
        !element.contains(portal) &&
        !["SCRIPT", "STYLE", "LINK"].includes(element.tagName)
      );
    });

    const previousInertStates = backgroundElements.map((element) => ({
      element,
      inert: element.inert,
    }));

    body.style.overflow = "hidden";

    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${existingPadding + scrollbarWidth}px`;
    }

    backgroundElements.forEach((element) => {
      element.inert = true;
    });

    function focusFirst() {
      const focusable = getFocusableElements(dialog);

      const initialTarget =
        dialog.querySelector("[data-menu-initial-focus]") ||
        focusable[0] ||
        dialog;

      initialTarget.focus({
        preventScroll: true,
      });
    }

    const frame = window.requestAnimationFrame(focusFirst);

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();

        closeRef.current?.();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = getFocusableElements(dialog);

      if (!focusable.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];

      const last = focusable[focusable.length - 1];

      const active = document.activeElement;

      if (!dialog.contains(active)) {
        event.preventDefault();

        (event.shiftKey ? last : first).focus();
        return;
      }

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    function handleFocusIn(event) {
      if (!dialog.contains(event.target)) {
        focusFirst();
      }
    }

    document.addEventListener("keydown", handleKeyDown, true);

    document.addEventListener("focusin", handleFocusIn);

    return () => {
      window.cancelAnimationFrame(frame);

      document.removeEventListener("keydown", handleKeyDown, true);

      document.removeEventListener("focusin", handleFocusIn);

      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPadding;

      previousInertStates.forEach(({ element, inert }) => {
        element.inert = inert;
      });

      const restoreTarget = triggerRef.current?.isConnected
        ? triggerRef.current
        : previousFocus;

      if (restoreTarget?.isConnected) {
        restoreTarget.focus({
          preventScroll: true,
        });
      }
    };
  }, [dialogRef, portalRef, triggerRef]);
}
