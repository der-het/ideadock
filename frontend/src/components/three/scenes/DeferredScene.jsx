import {
  Component,
  Suspense,
  lazy,
  useMemo,
} from "react";

import useDeferredScene from
  "../../../hooks/animation/useDeferredScene";

import useMotionPreferences from
  "../../../hooks/animation/useMotionPreferences";

import useWebGLSupport from
  "../../../hooks/animation/useWebGLSupport";

import SceneFallback from
  "./SceneFallback";

import "./DeferredScene.css";

class DeferredSceneBoundary
  extends Component {

  constructor(props) {
    super(props);

    this.state = {
      failed: false,
    };
  }

  static getDerivedStateFromError() {
    return {
      failed: true,
    };
  }

  componentDidCatch(error, information) {
    console.error(
      "[IDEADOCK] Deferred scene failed:",
      error,
      information
    );
  }

  render() {
    if (this.state.failed) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}

export default function DeferredScene({
  loader,

  label = "Interactive 3D experience",

  className = "",

  height =
    "clamp(380px, 70svh, 760px)",

  dark = false,

  rootMargin,

  staticOnReducedMotion = false,

  fallback,

  sceneProps = {},
}) {
  const {
    reducedMotion,
  } = useMotionPreferences();

  const {
    supported,
    checking,
  } = useWebGLSupport();

  const useStaticFallback =
    staticOnReducedMotion &&
    reducedMotion;

  const canLoad =
    typeof loader === "function" &&
    supported === true &&
    !checking &&
    !useStaticFallback;

  const {
    rootRef,
    requested,
    active,
  } = useDeferredScene({
    enabled: canLoad,
    rootMargin,
  });

  const Scene = useMemo(
    () =>
      typeof loader === "function"
        ? lazy(loader)
        : null,
    [loader]
  );

  const staticFallback =
    fallback ?? (
      <SceneFallback
        dark={dark}
        loading={false}
        label={label}
      />
    );

  const loadingFallback = (
    <SceneFallback
      dark={dark}
      loading={true}
      label={label}
    />
  );

  const readyToRender =
    canLoad &&
    requested &&
    Scene !== null;

  return (
    <div
      ref={rootRef}
      className={[
        "id-deferred-scene",

        dark
          ? "id-deferred-scene-dark"
          : "",

        className,
      ]
        .filter(Boolean)
        .join(" ")}

      style={{
        "--id-deferred-height": height,
      }}

      data-scene-requested={
        requested ? "true" : "false"
      }

      data-scene-active={
        active ? "true" : "false"
      }
    >
      {readyToRender ? (
        <DeferredSceneBoundary
          fallback={staticFallback}
        >
          <Suspense
            fallback={loadingFallback}
          >
            <Scene
              {...sceneProps}
              height={height}
            />
          </Suspense>
        </DeferredSceneBoundary>
      ) : (
        <div
          className="id-deferred-scene-placeholder"
        >
          {staticFallback}
        </div>
      )}
    </div>
  );
}
