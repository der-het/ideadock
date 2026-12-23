import { Suspense, useEffect, useRef, useState } from "react";

import LandingSectionBoundary from "./LandingSectionBoundary";

export function LandingSectionSkeleton({
  label = "Preparing experience",
  minHeight = "600px",
}) {
  return (
    <div
      className="id-landing-section-skeleton"
      style={{
        "--id-section-min-height": minHeight,
      }}
      role="status"
      aria-label={label}
    >
      <div className="id-landing-skeleton-inner" aria-hidden="true">
        <div className="id-landing-skeleton-top">
          <span />

          <span />
        </div>

        <div className="id-landing-skeleton-heading">
          <span />

          <span />
        </div>

        <div className="id-landing-skeleton-description">
          <span />

          <span />
        </div>

        <div className="id-landing-skeleton-artwork">
          <div className="id-landing-skeleton-shape" />

          <div className="id-landing-skeleton-shape id-landing-skeleton-shape-back" />
        </div>

        <div className="id-landing-skeleton-progress">
          <span />
        </div>
      </div>

      <span className="id-landing-sr-only">{label}</span>
    </div>
  );
}

export default function DeferredLandingSection({
  children,

  name = "IDEADOCK experience",

  description,

  minHeight = "600px",

  rootMargin = "1200px 0px",

  eager = false,

  className = "",

  fallbackHref = "/jobs",

  fallbackLabel = "Explore opportunities",
}) {
  const rootRef = useRef(null);

  const [ready, setReady] = useState(eager);

  useEffect(() => {
    if (ready) {
      return undefined;
    }

    if (eager) {
      setReady(true);

      return undefined;
    }

    const element = rootRef.current;

    if (!element || typeof IntersectionObserver === "undefined") {
      setReady(true);

      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];

        if (entry?.isIntersecting) {
          setReady(true);

          observer.disconnect();
        }
      },
      {
        root: null,

        rootMargin,

        threshold: 0,
      },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [ready, eager, rootMargin]);

  const fallback = (
    <LandingSectionSkeleton label={`Preparing ${name}`} minHeight={minHeight} />
  );

  return (
    <div
      ref={rootRef}
      className={[
        "id-landing-deferred-section",
        ready ? "is-ready" : "is-pending",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={{
        "--id-section-min-height": minHeight,
      }}
    >
      <LandingSectionBoundary
        name={name}
        description={description}
        href={fallbackHref}
        linkLabel={fallbackLabel}
      >
        {ready ? (
          <Suspense fallback={fallback}>{children}</Suspense>
        ) : (
          <div className="id-landing-section-placeholder" aria-hidden="true" />
        )}
      </LandingSectionBoundary>
    </div>
  );
}
