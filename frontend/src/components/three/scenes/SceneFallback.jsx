import { useId } from "react";

import "./Scene.css";

export default function SceneFallback({
  loading = false,
  dark = false,
  poster,
  label = "IDEADOCK spatial system",
  className = "",
}) {
  const gradientId = `id-scene-${useId().replace(/:/g, "")}`;

  return (
    <div
      className={[
        "id-scene-fallback",
        dark ? "id-scene-fallback-dark" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      role={loading ? "status" : undefined}
      aria-label={loading ? "Loading 3D experience" : label}
    >
      {poster ? (
        <img
          className="id-scene-poster"
          src={poster}
          alt={loading ? "" : label}
          draggable={false}
        />
      ) : (
        <svg
          className="id-scene-fallback-art"
          viewBox="0 0 340 240"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />

              <stop offset="50%" stopColor="#93c5fd" />

              <stop offset="100%" stopColor="#2563eb" />
            </linearGradient>
          </defs>

          <ellipse
            cx="170"
            cy="205"
            rx="85"
            ry="13"
            fill="#2563eb"
            opacity="0.12"
          />

          {[2, 1, 0].map((index) => (
            <g key={index} transform={`translate(170 ${65 + index * 45})`}>
              <path
                d="M0 -32 L72 0 L0 32 L-72 0Z"
                fill={`url(#${gradientId})`}
                stroke="#93c5fd"
              />

              <path d="M-72 0 L0 32 V44 L-72 12Z" fill="#93c5fd" />

              <path d="M72 0 L0 32 V44 L72 12Z" fill="#2563eb" />

              <path
                d="M0 -20 L44 0 L0 20 L-44 0Z"
                fill="none"
                stroke="#ffffff"
                strokeOpacity="0.7"
              />
            </g>
          ))}
        </svg>
      )}

      {loading && (
        <div className="id-scene-loading">
          <span className="id-scene-loading-track" aria-hidden="true" />

          <span>Preparing spatial experience</span>
        </div>
      )}
    </div>
  );
}
