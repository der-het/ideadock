/* =========================================================
   IDEADOCK — POINTER FRAME SCHEDULER
   Batch 24.9.5.4A
========================================================= */

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

export default function usePointerFrame({ enabled = true, onMove, onReset }) {
  const frameRef = useRef(0);

  const pendingRef = useRef(null);

  const enabledRef = useRef(enabled);

  const moveRef = useRef(onMove);

  const resetRef = useRef(onReset);

  useLayoutEffect(() => {
    enabledRef.current = enabled;
    moveRef.current = onMove;
    resetRef.current = onReset;
  }, [enabled, onMove, onReset]);

  /* =====================================================
     CANCEL PENDING POINTER WORK
  ===================================================== */

  const cancel = useCallback(() => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);

      frameRef.current = 0;
    }

    pendingRef.current = null;
  }, []);

  /* =====================================================
     RESET INTERACTION
  ===================================================== */

  const reset = useCallback(() => {
    cancel();

    resetRef.current?.();
  }, [cancel]);

  /* =====================================================
     PROCESS LATEST POINTER POSITION
  ===================================================== */

  const flush = useCallback(() => {
    frameRef.current = 0;

    const pending = pendingRef.current;

    pendingRef.current = null;

    if (!pending || !enabledRef.current || document.hidden) {
      return;
    }

    const { element, clientX, clientY } = pending;

    if (!element?.isConnected) {
      return;
    }

    const bounds = element.getBoundingClientRect();

    if (!bounds.width || !bounds.height) {
      return;
    }

    moveRef.current?.({
      clientX,
      clientY,
      bounds,

      localX: clientX - bounds.left,

      localY: clientY - bounds.top,

      normalizedX: (clientX - bounds.left) / bounds.width,

      normalizedY: (clientY - bounds.top) / bounds.height,
    });
  }, []);

  /* =====================================================
     QUEUE POINTER POSITION

     Store coordinates instead of retaining
     the React synthetic event.
  ===================================================== */

  const handlePointerMove = useCallback(
    (event) => {
      if (
        !enabledRef.current ||
        document.hidden ||
        event.pointerType !== "mouse"
      ) {
        return;
      }

      pendingRef.current = {
        element: event.currentTarget,

        clientX: event.clientX,

        clientY: event.clientY,
      };

      if (!frameRef.current) {
        frameRef.current = requestAnimationFrame(flush);
      }
    },
    [flush],
  );

  /* =====================================================
     DISABLED STATE CLEANUP
  ===================================================== */

  useEffect(() => {
    if (!enabled) {
      reset();
    }
  }, [enabled, reset]);

  /* =====================================================
     UNMOUNT CLEANUP
  ===================================================== */

  useEffect(() => {
    return cancel;
  }, [cancel]);

  return {
    handlePointerMove,

    reset,

    cancel,
  };
}
