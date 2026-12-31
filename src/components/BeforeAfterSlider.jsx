/* eslint-disable react/prop-types */
import { useState, useRef } from "react";

const clamp = (value, min = 0, max = 100) => Math.min(Math.max(value, min), max);

const BeforeAfterSlider = ({ beforeImage, afterImage, label }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const sliderRef = useRef(null);

  const updatePosition = (clientX) => {
    const slider = sliderRef.current;
    if (!slider) return;
    const rect = slider.getBoundingClientRect();
    const newPosition = ((clientX - rect.left) / rect.width) * 100;
    setSliderPosition(clamp(newPosition));
  };

  const handlePointerDown = (event) => {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setIsDragging(true);
    updatePosition(event.clientX);
  };

  const handlePointerMove = (event) => {
    if (isDragging) updatePosition(event.clientX);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleKeyDown = (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setSliderPosition((current) => clamp(current - 5));
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setSliderPosition((current) => clamp(current + 5));
    }
  };

  return (
    <div
      ref={sliderRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerUp}
      className={`relative aspect-[4/3] w-full touch-none select-none overflow-hidden rounded-2xl bg-slate-800 shadow-xl ring-1 ring-white/20 transition-shadow duration-300 ${
        isDragging ? "ring-2 ring-hoverColor" : ""
      }`}
      aria-label={label}
    >
      <img
        src={beforeImage}
        alt={label ? `${label} — before` : "Before"}
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
        draggable="false"
      />
      <img
        src={afterImage}
        alt={label ? `${label} — after` : "After"}
        className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
        style={{
          clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)`,
        }}
        draggable="false"
      />

      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-ink/70 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
        After
      </span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-ink/70 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
        Before
      </span>

      <div
        className="absolute inset-y-0 w-1 -translate-x-1/2 cursor-ew-resize bg-white shadow-[0_0_10px_rgba(0,0,0,0.5)]"
        style={{ left: `${sliderPosition}%` }}
      >
        <div
          role="slider"
          tabIndex={0}
          aria-label="Comparison slider"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(sliderPosition)}
          onKeyDown={handleKeyDown}
          className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full bg-white text-slate-700 shadow-lg outline-none transition-transform duration-200 hover:scale-110 focus-visible:ring-2 focus-visible:ring-hoverColor"
        >
          <svg
            fill="#333"
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M24,12l-5.7-5.7V11c-3.7,0-9,0-12.6,0V6.3L0,12l5.8,5.7V13c3.6,0,8.9,0,12.5,0v4.7L24,12z" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default BeforeAfterSlider;
