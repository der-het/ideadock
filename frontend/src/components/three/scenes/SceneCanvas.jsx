import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import useWebGLSupport from "../../../hooks/animation/useWebGLSupport";

import useSceneQuality from "../../../hooks/animation/useSceneQuality";

import SceneErrorBoundary from "./SceneErrorBoundary";

import SceneFallback from "./SceneFallback";

import "./Scene.css";

const SceneRenderer = lazy(() => import("./SceneRenderer"));

export default function SceneCanvas({
  children,
  className = "",
  label = "Interactive 3D artwork",
  poster,
  dark = false,
  quality = "auto",
  continuous = true,
  controls = false,
  lighting = true,
  environment = true,
  camera,
  height = "clamp(340px, 65vh, 760px)",
  decorative = true,
  staticOnReducedMotion = false,
}) {
  const rootRef = useRef(null);

  const { supported, checking } = useWebGLSupport();

  const profile = useSceneQuality(quality);

  const [nearViewport, setNearViewport] = useState(false);

  const [visible, setVisible] = useState(false);

  const [pageVisible, setPageVisible] = useState(true);

  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const element = rootRef.current;

    if (!element) {
      return undefined;
    }

    if (typeof IntersectionObserver === "undefined") {
      setNearViewport(true);
      setVisible(true);

      return undefined;
    }

    const preloadObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true);

          preloadObserver.disconnect();
        }
      },
      {
        rootMargin: "300px",
      },
    );

    const visibilityObserver = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      {
        threshold: 0,
      },
    );

    preloadObserver.observe(element);

    visibilityObserver.observe(element);

    return () => {
      preloadObserver.disconnect();

      visibilityObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    function update() {
      setPageVisible(!document.hidden);
    }

    update();

    document.addEventListener("visibilitychange", update);

    return () => {
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const handleContextLost = useCallback(() => {
    setContextLost(true);
  }, []);

  const reducedFallback = staticOnReducedMotion && profile.reducedMotion;

  const canRender =
    supported === true && nearViewport && !contextLost && !reducedFallback;

  const active = visible && pageVisible;

  const fallback = <SceneFallback dark={dark} poster={poster} label={label} />;

  const loadingFallback = (
    <SceneFallback dark={dark} poster={poster} label={label} loading />
  );

  return (
    <div
      ref={rootRef}
      className={[
        "id-scene-root",

        dark ? "id-scene-dark" : "id-scene-light",

        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        "--id-scene-height": height,
      }}
      role={decorative ? undefined : "region"}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? true : undefined}
    >
      {canRender ? (
        <SceneErrorBoundary fallback={fallback}>
          <Suspense fallback={loadingFallback}>
            <SceneRenderer
              quality={profile}
              active={active}
              continuous={continuous}
              dark={dark}
              controls={controls && !decorative}
              lighting={lighting}
              environment={environment}
              camera={camera}
              onContextLost={handleContextLost}
            >
              {children}
            </SceneRenderer>
          </Suspense>
        </SceneErrorBoundary>
      ) : checking ? (
        loadingFallback
      ) : (
        fallback
      )}
    </div>
  );
}
