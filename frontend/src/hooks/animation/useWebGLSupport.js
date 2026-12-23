import { useEffect, useState } from "react";

let cachedSupport = null;

function detectWebGL() {
  if (cachedSupport !== null) {
    return cachedSupport;
  }

  if (typeof document === "undefined") {
    return false;
  }

  let canvas;
  let context;

  try {
    canvas = document.createElement("canvas");

    context = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      failIfMajorPerformanceCaveat: false,
    });

    cachedSupport = Boolean(context);

    return cachedSupport;
  } catch {
    cachedSupport = false;

    return false;
  } finally {
    try {
      context?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      // Temporary detection context cleanup.
    }

    if (canvas) {
      canvas.width = 0;
      canvas.height = 0;
    }
  }
}

export default function useWebGLSupport() {
  const [supported, setSupported] = useState(cachedSupport);

  useEffect(() => {
    setSupported(detectWebGL());
  }, []);

  return {
    supported,

    checking: supported === null,
  };
}
