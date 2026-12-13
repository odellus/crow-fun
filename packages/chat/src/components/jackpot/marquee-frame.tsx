import * as React from "react";
import { jpClass, useJackpotId, type JackpotChildrenProps } from "./shared";

export function MarqueeFrame({
  children,
  className,
}: JackpotChildrenProps) {
  const frameRef = React.useRef<HTMLDivElement>(null);

  const [size, setSize] = React.useState({
    width: 0,
    height: 0,
  });

  const goldId = useJackpotId("jp-frame-gold");
  const rubyId = useJackpotId("jp-frame-ruby");

  React.useEffect(() => {
    const element = frameRef.current;

    if (!element) {
      return;
    }

    const measure = () => {
      const width = element.offsetWidth;
      const height = element.offsetHeight;

      setSize((previous) => {
        if (
          previous.width === width &&
          previous.height === height
        ) {
          return previous;
        }

        return { width, height };
      });
    };

    measure();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(measure);

      observer.observe(element);

      return () => {
        observer.disconnect();
      };
    }

    window.addEventListener("resize", measure);

    return () => {
      window.removeEventListener("resize", measure);
    };
  }, []);

  const inset = 6;

  const width = Math.max(0, size.width - inset * 2);
  const height = Math.max(0, size.height - inset * 2);

  const radius = Math.min(12, width / 2, height / 2);

  const perimeter =
    2 * (width + height - 4 * radius) +
    2 * Math.PI * radius;

  const bulbCount = Math.max(
    8,
    Math.round(perimeter / 11 / 4) * 4,
  );

  const hasGeometry = width > 0 && height > 0;

  return (
    <div
      ref={frameRef}
      className={jpClass("jp-marquee", className)}
    >
      {hasGeometry && (
        <svg
          className="jp-marquee__art"
          width={size.width}
          height={size.height}
          viewBox={`0 0 ${size.width} ${size.height}`}
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <defs>
            <linearGradient
              id={goldId}
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#fff5bd" />
              <stop offset="24%" stopColor="#e4a23a" />
              <stop offset="51%" stopColor="#fff0a4" />
              <stop offset="78%" stopColor="#c47a27" />
              <stop offset="100%" stopColor="#ffe38c" />
            </linearGradient>

            <linearGradient
              id={rubyId}
              x1="0%"
              y1="0%"
              x2="0%"
              y2="100%"
            >
              <stop offset="0%" stopColor="#d14943" />
              <stop offset="45%" stopColor="#9c2131" />
              <stop offset="100%" stopColor="#681326" />
            </linearGradient>
          </defs>

          <rect
            x={inset}
            y={inset}
            width={width}
            height={height}
            rx={radius}
            stroke="#53220e"
            strokeWidth="12"
          />

          <rect
            x={inset}
            y={inset}
            width={width}
            height={height}
            rx={radius}
            stroke={`url(#${goldId})`}
            strokeWidth="10.5"
          />

          <rect
            x={inset}
            y={inset}
            width={width}
            height={height}
            rx={radius}
            stroke={`url(#${rubyId})`}
            strokeWidth="7.5"
          />

          <rect
            x={inset}
            y={inset}
            width={width}
            height={height}
            rx={radius}
            pathLength={bulbCount}
            stroke="#6d2815"
            strokeWidth="5.5"
            strokeLinecap="round"
            strokeDasharray="0 1"
          />

          {Array.from({ length: 4 }, (_, phase) => (
            <rect
              key={phase}
              className="jp-marquee__bulbs"
              x={inset}
              y={inset}
              width={width}
              height={height}
              rx={radius}
              pathLength={bulbCount}
              strokeWidth="3.8"
              strokeLinecap="round"
              strokeDasharray="0 4"
              strokeDashoffset={-phase}
              style={{
                animationDelay: `${phase * -0.35}s`,
              }}
            />
          ))}
        </svg>
      )}

      <div className="jp-marquee__content">
        {children}
      </div>
    </div>
  );
}
