import { Suspense, useEffect, useRef, useState } from "react";

import AboutSectionBoundary from "./AboutSectionBoundary";

export function AboutSectionSkeleton({
  label = "About IDEADOCK",
  minHeight = 650,
}) {
  return (
    <div
      className="id-about-section-skeleton"
      style={{
        "--about-placeholder-height":
          typeof minHeight === "number" ? `${minHeight}px` : minHeight,
      }}
      role="status"
      aria-label={`Loading ${label}`}
      aria-busy="true"
    >
      <div className="id-about-skeleton-inner" aria-hidden="true">
        <div className="id-about-skeleton-topline">
          <span className="id-about-skeleton-block" />

          <span className="id-about-skeleton-block" />
        </div>

        <div className="id-about-skeleton-heading">
          <div className="id-about-skeleton-block" />

          <div className="id-about-skeleton-block" />
        </div>

        <div className="id-about-skeleton-layout">
          <div className="id-about-skeleton-artwork">
            <div className="id-about-skeleton-orbit" />

            <div className="id-about-skeleton-orbit id-about-skeleton-orbit-alt" />

            <div className="id-about-skeleton-core" />
          </div>

          <div className="id-about-skeleton-copy">
            <div className="id-about-skeleton-block" />

            <div className="id-about-skeleton-block" />

            <div className="id-about-skeleton-block" />

            <div className="id-about-skeleton-block" />
          </div>
        </div>
      </div>

      <span className="id-about-visually-hidden">Loading {label}</span>
    </div>
  );
}

export default function DeferredAboutSection({
  children,
  label = "About IDEADOCK",
  minHeight = 650,
  rootMargin = "1000px 0px",
  eager = false,
  anchorId,
  className = "",
}) {
  const containerRef = useRef(null);

  const [shouldLoad, setShouldLoad] = useState(eager);

  useEffect(() => {
    if (shouldLoad) {
      return;
    }

    const element = containerRef.current;

    if (!element) {
      return;
    }

    if (typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const isNearViewport = entries.some((entry) => entry.isIntersecting);

        if (isNearViewport) {
          setShouldLoad(true);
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
  }, [shouldLoad, rootMargin]);

  const placeholder = (
    <AboutSectionSkeleton label={label} minHeight={minHeight} />
  );

  return (
    <div
      ref={containerRef}
      id={anchorId}
      className={["id-about-deferred-section", className]
        .filter(Boolean)
        .join(" ")}
      data-section-loaded={shouldLoad ? "true" : "false"}
    >
      <AboutSectionBoundary label={label}>
        {shouldLoad ? (
          <Suspense fallback={placeholder}>{children}</Suspense>
        ) : (
          placeholder
        )}
      </AboutSectionBoundary>
    </div>
  );
}
