import {
  useEffect,
  useState,
} from "react";

import "./RouteLoading.css";

export default function RouteLoading({
  label = "Loading page",
  delay = 180,
}) {
  const [visible, setVisible] =
    useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setVisible(true);
    }, Math.max(0, delay));

    return () => {
      window.clearTimeout(timeout);
    };
  }, [delay]);

  return (
    <div
      className="id-route-loading"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <span className="id-route-sr-only">
        {label}
      </span>

      {visible && (
        <div
          className="id-route-loading-content"
          aria-hidden="true"
        >
          <div className="id-route-loading-symbol">
            <span className="id-route-loading-ring ring-one" />
            <span className="id-route-loading-ring ring-two" />
            <span className="id-route-loading-ring ring-three" />

            <span className="id-route-loading-core" />
          </div>

          <span className="id-route-loading-brand">
            IDEADOCK<span>.</span>
          </span>

          <span className="id-route-loading-label">
            {label}
          </span>

          <div className="id-route-loading-track">
            <span />
          </div>
        </div>
      )}
    </div>
  );
}
