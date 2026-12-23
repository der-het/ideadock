import { useCallback, useEffect, useRef, useState } from "react";

import useMotionPreferences from "./useMotionPreferences";

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export default function useCoreInteraction({ scrollDriven = true } = {}) {
  const rootRef = useRef(null);

  const { reducedMotion, allowPointerEffects } = useMotionPreferences();

  const [hovering, setHovering] = useState(false);

  const [expanded, setExpanded] = useState(false);

  const [selected, setSelected] = useState(null);

  const [hovered, setHovered] = useState(null);

  const [bursting, setBursting] = useState(false);

  const [dragging, setDragging] = useState(false);

  const [scrollAmount, setScrollAmount] = useState(0);

  const pointerRef = useRef({
    x: 0,
    y: 0,
  });

  const rotationRef = useRef({
    x: 0,
    y: 0,
    velocityX: 0,
    velocityY: 0,
  });

  const gestureRef = useRef(null);

  const suppressClickRef = useRef(0);

  const burstTimerRef = useRef(null);

  const clickTimerRef = useRef(null);

  const lastTapRef = useRef(0);

  const clearSelection = useCallback(() => {
    clearTimeout(clickTimerRef.current);

    setSelected(null);
    setHovered(null);
    setExpanded(false);
  }, []);

  const burst = useCallback(() => {
    clearTimeout(clickTimerRef.current);
    clearTimeout(burstTimerRef.current);

    setSelected(null);
    setHovered(null);

    if (reducedMotion) {
      setExpanded((value) => !value);
      return;
    }

    setBursting(true);

    rotationRef.current.velocityY += 2.5;

    burstTimerRef.current = setTimeout(() => {
      setBursting(false);
      setExpanded(false);
    }, 950);
  }, [reducedMotion]);

  useEffect(() => {
    return () => {
      clearTimeout(burstTimerRef.current);
      clearTimeout(clickTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!reducedMotion) return;

    clearTimeout(burstTimerRef.current);

    setBursting(false);

    rotationRef.current.velocityX = 0;
    rotationRef.current.velocityY = 0;

    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  }, [reducedMotion]);

  useEffect(() => {
    if (!scrollDriven || reducedMotion) {
      setScrollAmount(0);
      return;
    }

    let frame = 0;

    function update() {
      frame = 0;

      const element = rootRef.current;

      if (!element) return;

      const rect = element.getBoundingClientRect();

      const viewport = window.innerHeight;

      const progress = clamp(
        (viewport - rect.top) / (viewport + rect.height),
        0,
        1,
      );

      const amount = Math.sin(progress * Math.PI);

      setScrollAmount(Math.round(amount * 100) / 100);
    }

    function schedule() {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    }

    schedule();

    window.addEventListener("scroll", schedule, { passive: true });

    window.addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(frame);

      window.removeEventListener("scroll", schedule);

      window.removeEventListener("resize", schedule);
    };
  }, [scrollDriven, reducedMotion]);

  function handlePointerEnter(event) {
    if (event.pointerType === "mouse" && allowPointerEffects) {
      setHovering(true);
    }
  }

  function handlePointerLeave() {
    setHovering(false);
    setHovered(null);

    pointerRef.current.x = 0;
    pointerRef.current.y = 0;
  }

  function handlePointerDown(event) {
    if (!event.isPrimary || event.button !== 0) {
      return;
    }

    gestureRef.current = {
      id: event.pointerId,
      type: event.pointerType,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      lastTime: performance.now(),
      moved: false,
      vertical: false,
    };

    rotationRef.current.velocityX = 0;
    rotationRef.current.velocityY = 0;
  }

  function handlePointerMove(event) {
    const element = rootRef.current;

    if (!element) return;

    const rect = element.getBoundingClientRect();

    if (allowPointerEffects) {
      pointerRef.current.x = clamp(
        ((event.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
        -1,
        1,
      );

      pointerRef.current.y = clamp(
        ((event.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1,
        -1,
        1,
      );
    }

    const gesture = gestureRef.current;

    if (!gesture || gesture.id !== event.pointerId) {
      return;
    }

    const totalX = event.clientX - gesture.startX;

    const totalY = event.clientY - gesture.startY;

    if (!gesture.moved && Math.hypot(totalX, totalY) > 7) {
      if (
        gesture.type === "touch" &&
        Math.abs(totalY) > Math.abs(totalX) * 1.2
      ) {
        gesture.vertical = true;
      }

      gesture.moved = true;

      if (!gesture.vertical) {
        setDragging(true);
        setHovered(null);

        try {
          element.setPointerCapture(event.pointerId);
        } catch {
          // Pointer may already be released.
        }
      }
    }

    if (!gesture.moved || gesture.vertical) {
      return;
    }

    const now = performance.now();

    const dt = Math.max(8, now - gesture.lastTime);

    const dx = event.clientX - gesture.lastX;

    const dy = event.clientY - gesture.lastY;

    const rotation = rotationRef.current;

    rotation.y += dx * 0.009;

    rotation.x = clamp(rotation.x + dy * 0.006, -0.75, 0.75);

    if (!reducedMotion) {
      rotation.velocityY = clamp((dx / dt) * 5, -4, 4);

      rotation.velocityX = clamp((dy / dt) * 3, -2, 2);
    }

    gesture.lastX = event.clientX;
    gesture.lastY = event.clientY;
    gesture.lastTime = now;
  }

  function finishGesture(event, cancelled) {
    const gesture = gestureRef.current;

    if (!gesture || gesture.id !== event.pointerId) {
      return;
    }

    gestureRef.current = null;

    setDragging(false);

    if (gesture.moved || cancelled) {
      suppressClickRef.current = performance.now() + 350;
    }

    if (
      cancelled ||
      gesture.vertical ||
      performance.now() - gesture.lastTime > 100
    ) {
      rotationRef.current.velocityX = 0;
      rotationRef.current.velocityY = 0;
    }

    const element = rootRef.current;

    try {
      if (element?.hasPointerCapture(event.pointerId)) {
        element.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Pointer capture already released.
    }

    if (!cancelled && !gesture.moved && gesture.type === "touch") {
      const now = performance.now();

      if (lastTapRef.current && now - lastTapRef.current < 300) {
        lastTapRef.current = 0;

        suppressClickRef.current = now + 350;

        burst();
      } else {
        lastTapRef.current = now;
      }
    }
  }

  function handleModuleClick(module) {
    if (performance.now() < suppressClickRef.current) {
      return;
    }

    clearTimeout(clickTimerRef.current);

    clickTimerRef.current = setTimeout(() => {
      setSelected((previous) => (previous?.id === module.id ? null : module));

      setExpanded(true);
    }, 320);
  }

  function handleModuleHover(module) {
    if (dragging || !allowPointerEffects) {
      return;
    }

    setHovered(module);
  }

  function handleBackgroundClick() {
    if (performance.now() < suppressClickRef.current) {
      return;
    }

    clearTimeout(clickTimerRef.current);

    clickTimerRef.current = setTimeout(() => {
      if (selected) {
        setSelected(null);
      } else {
        setExpanded((value) => !value);
      }
    }, 320);
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      clearSelection();
    }
  }

  function selectModule(module) {
    clearTimeout(clickTimerRef.current);

    setSelected((previous) => (previous?.id === module.id ? null : module));

    setExpanded(true);
  }

  const explosion = bursting
    ? 1.3
    : selected
      ? 1
      : hovering || expanded
        ? 1
        : scrollAmount * 0.85;

  return {
    rootRef,
    pointerRef,
    rotationRef,

    hovering,
    expanded,
    selected,
    hovered,
    bursting,
    dragging,

    explosion,

    reducedMotion,

    selectModule,
    clearSelection,
    handleModuleClick,
    handleModuleHover,
    handleBackgroundClick,

    handlers: {
      onPointerEnter: handlePointerEnter,
      onPointerLeave: handlePointerLeave,
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,

      onPointerUp: (event) => finishGesture(event, false),

      onPointerCancel: (event) => finishGesture(event, true),

      onLostPointerCapture: (event) => finishGesture(event, true),

      onDoubleClick: (event) => {
        if (event.nativeEvent?.sourceCapabilities?.firesTouchEvents) {
          return;
        }

        burst();
      },

      onKeyDown: handleKeyDown,
    },
  };
}
