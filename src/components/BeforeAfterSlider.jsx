/* eslint-disable react/prop-types */
import { useState, useRef } from "react";

const BeforeAfterSlider = ({ beforeImage, afterImage }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const sliderRef = useRef(null);

  const handleMouseMove = (event) => {
    if (isDragging) {
      const slider = sliderRef.current;
      const rect = slider.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const width = slider.offsetWidth;
      const newSliderPosition = (x / width) * 100;
      setSliderPosition(newSliderPosition);
    }
  };

  const handleMouseDown = () => {
    setIsDragging(true);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div
      ref={sliderRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseUp}
      onMouseUp={handleMouseUp}
      className="relative h-60 w-[400px] overflow-hidden unselectable"
    >
      <img
        src={beforeImage}
        alt="Before"
        className="absolute w-full h-full object-cover unselectable pointer-events-none bg-none"
        style={{
          userSelect: "none",
        }}
      />
      <img
        src={afterImage}
        className="absolute top-0 left-0 w-full h-full bg-no-repeat bg-cover unselectable pointer-events-none bg-none"
        style={{
          clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)`,
          userSelect: "none",
        }}
      />
      <div
        onMouseDown={handleMouseDown}
        className="absolute top-0 bg-black h-full cursor-pointer w-1"
        style={{ left: `${sliderPosition}%` }}
      >
        <div
          className="bg-white cursor-pointer absolute top-1/2 rounded-full flex items-center justify-center w-[35px] h-[35px] -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${sliderPosition}%`,
          }}
        >
          <svg
            fill="#333"
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
          >
            <path d="M24,12l-5.7-5.7V11c-3.7,0-9,0-12.6,0V6.3L0,12l5.8,5.7V13c3.6,0,8.9,0,12.5,0v4.7L24,12z" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default BeforeAfterSlider;
