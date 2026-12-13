import * as React from "react";
import { jpClass, useJackpotId, type JackpotChildrenProps } from "./shared";

type JackpotWingProps = {
  mirrored?: boolean;
};

function JackpotWing({
  mirrored = false,
}: JackpotWingProps) {
  const featherId = useJackpotId("jp-wing-feather");
  const shoulderId = useJackpotId("jp-wing-shoulder");

  const feathers = [
    {
      shape:
        "M122 31 C94 27 54 27 5 3 C13 23 42 36 83 41 L116 43 Z",
      engraving:
        "M113 36 C78 34 42 26 15 12",
    },
    {
      shape:
        "M119 37 C87 40 48 34 13 20 C22 40 55 49 88 49 L119 46 Z",
      engraving:
        "M109 42 C78 45 45 38 25 29",
    },
    {
      shape:
        "M119 43 C88 50 57 48 25 37 C38 55 65 61 93 56 L119 50 Z",
      engraving:
        "M110 48 C82 56 58 53 37 45",
    },
    {
      shape:
        "M121 48 C97 59 70 62 42 54 C55 70 82 70 103 61 L122 54 Z",
      engraving:
        "M112 53 C92 64 70 65 55 60",
    },
    {
      shape:
        "M123 52 C108 65 90 69 65 67 C79 79 104 75 124 60 Z",
      engraving:
        "M116 58 C99 69 88 71 77 70",
    },
  ];

  return (
    <svg
      className={jpClass(
        "jp-banner__wing",
        mirrored && "jp-banner__wing--right",
      )}
      viewBox="0 0 132 80"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient
          id={featherId}
          x1="0%"
          y1="0%"
          x2="0%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#fff8ce" />
          <stop offset="25%" stopColor="#ffdb7c" />
          <stop offset="58%" stopColor="#d49331" />
          <stop offset="82%" stopColor="#ffdf82" />
          <stop offset="100%" stopColor="#a75819" />
        </linearGradient>

        <radialGradient
          id={shoulderId}
          cx="35%"
          cy="25%"
          r="80%"
        >
          <stop offset="0%" stopColor="#fffad5" />
          <stop offset="48%" stopColor="#f7c457" />
          <stop offset="100%" stopColor="#a55316" />
        </radialGradient>
      </defs>

      <g
        transform={
          mirrored
            ? "translate(132 0) scale(-1 1)"
            : undefined
        }
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        {feathers.map((feather, index) => (
          <g key={index}>
            <path
              d={feather.shape}
              fill={`url(#${featherId})`}
              stroke="#703313"
              strokeWidth="2.8"
            />

            <path
              d={feather.shape}
              stroke="#ffe89b"
              strokeWidth="1.1"
            />

            <path
              d={feather.engraving}
              stroke="#9a511c"
              strokeWidth="1.5"
            />
          </g>
        ))}

        <path
          d="
            M127 29
            C113 22 98 23 94 32
            C89 43 100 51 110 45
            C117 40 111 34 106 37
            C104 38 104 41 107 41
            M126 50
            C111 44 100 50 102 58
            C104 65 114 65 118 59
          "
          stroke="#6c3010"
          strokeWidth="5"
        />

        <path
          d="
            M127 29
            C113 22 98 23 94 32
            C89 43 100 51 110 45
            C117 40 111 34 106 37
            C104 38 104 41 107 41
            M126 50
            C111 44 100 50 102 58
            C104 65 114 65 118 59
          "
          stroke="#ffdf85"
          strokeWidth="2.5"
        />

        <ellipse
          cx="122"
          cy="43"
          rx="8"
          ry="16"
          fill={`url(#${shoulderId})`}
          stroke="#784015"
          strokeWidth="2"
        />

        <path
          d="M122 31 L128 43 L122 55 L116 43 Z"
          fill="#a71e32"
          stroke="#ffed9f"
          strokeWidth="1.6"
        />

        <path
          d="
            M73 5
            L75 11
            L81 13
            L75 15
            L73 21
            L71 15
            L65 13
            L71 11
            Z
          "
          fill="#fff2a6"
          stroke="#d69630"
          strokeWidth="0.6"
        />
      </g>
    </svg>
  );
}

export function WingedBanner({
  children,
  className,
}: JackpotChildrenProps) {
  return (
    <div className={jpClass("jp-banner", className)}>
      <JackpotWing />

      <div className="jp-banner__plaque">
        <div className="jp-banner__title">
          {children}
        </div>
      </div>

      <JackpotWing mirrored />
    </div>
  );
}
