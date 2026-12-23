import { useState } from "react";

import { ChevronsLeftRight } from "lucide-react";

import "./Gestures.css";

function clamp(value) {
  return Math.max(0, Math.min(100, value));
}

export default function ComparisonSlider({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  initialPosition = 50,
  className = "",
  onChange,
}) {
  const [position, setPosition] = useState(() => clamp(initialPosition));

  function handleChange(event) {
    const value = clamp(Number(event.target.value));

    setPosition(value);

    onChange?.(value);
  }

  return (
    <div
      className={`id-comparison ${className}`}
      style={{
        "--id-comparison-position": `${position}%`,
      }}
    >
      <div className="id-comparison-layer">{after}</div>

      <div
        className="
          id-comparison-layer
          id-comparison-before
        "
      >
        {before}
      </div>

      <div
        className="
          id-comparison-label
          id-comparison-label-before
        "
      >
        {beforeLabel}
      </div>

      <div
        className="
          id-comparison-label
          id-comparison-label-after
        "
      >
        {afterLabel}
      </div>

      <div className="id-comparison-divider" aria-hidden="true">
        <div className="id-comparison-handle">
          <ChevronsLeftRight size={22} strokeWidth={1.7} />
        </div>
      </div>

      <input
        className="id-comparison-range"
        type="range"
        min="0"
        max="100"
        step="1"
        value={position}
        onChange={handleChange}
        aria-label={`Compare ${beforeLabel} and ${afterLabel}`}
        aria-valuetext={
          `${position}% ${beforeLabel}, ` + `${100 - position}% ${afterLabel}`
        }
        data-native-cursor
      />
    </div>
  );
}
