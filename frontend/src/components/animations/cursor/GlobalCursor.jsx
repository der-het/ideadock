import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

import useMotionPreferences from "../../../hooks/animation/useMotionPreferences";

import { createCursorEngine } from "./cursorEngine";

import "./GlobalCursor.css";

export default function GlobalCursor() {
  const canvasRef = useRef(null);

  const { allowCustomCursor } = useMotionPreferences();

  useEffect(() => {
    if (!allowCustomCursor || !canvasRef.current) {
      return undefined;
    }

    const forcedColors = window.matchMedia("(forced-colors: active)");

    let destroyEngine;

    function synchronize() {
      destroyEngine?.();
      destroyEngine = undefined;

      if (!forcedColors.matches && canvasRef.current) {
        destroyEngine = createCursorEngine(canvasRef.current);
      }
    }

    synchronize();

    forcedColors.addEventListener("change", synchronize);

    return () => {
      forcedColors.removeEventListener("change", synchronize);

      destroyEngine?.();
    };
  }, [allowCustomCursor]);

  if (!allowCustomCursor || typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <canvas
      ref={canvasRef}
      className="id-aero-cursor-canvas"
      aria-hidden="true"
      role="presentation"
    />,
    document.body,
  );
}
