import * as React from "react";
import { jpClass, useJackpotId, type JackpotDecorationProps } from "./shared";

export function ManekiNeko({
  className,
}: JackpotDecorationProps) {
  const ceramicId = useJackpotId("jp-neko-ceramic");
  const goldId = useJackpotId("jp-neko-gold");

  return (
    <svg
      className={jpClass("jp-neko", className)}
      viewBox="0 0 64 64"
      width="64"
      height="64"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient
          id={ceramicId}
          cx="35%"
          cy="25%"
          r="80%"
        >
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="56%" stopColor="#fff5da" />
          <stop offset="100%" stopColor="#dfb876" />
        </radialGradient>

        <linearGradient
          id={goldId}
          x1="0%"
          y1="0%"
          x2="80%"
          y2="100%"
        >
          <stop offset="0%" stopColor="#fff4ae" />
          <stop offset="35%" stopColor="#ffce58" />
          <stop offset="72%" stopColor="#db8f24" />
          <stop offset="100%" stopColor="#ffdf78" />
        </linearGradient>
      </defs>

      <ellipse
        cx="31"
        cy="60"
        rx="24"
        ry="3"
        fill="#16091e"
        opacity="0.38"
      />

      {/* Tail */}
      <path
        d="
          M16 51
          C3 53 3 40 9 38
          C14 36 17 40 14 43
        "
        stroke="#8c491c"
        strokeWidth="7"
        strokeLinecap="round"
      />

      <path
        d="
          M16 51
          C3 53 3 40 9 38
          C14 36 17 40 14 43
        "
        stroke={`url(#${goldId})`}
        strokeWidth="4.5"
        strokeLinecap="round"
      />

      {/* Body */}
      <path
        d="
          M17 29
          C9 35 9 48 13 55
          C17 61 25 60 31 58
          C38 61 47 60 50 54
          C54 45 51 34 44 29
          Z
        "
        fill={`url(#${ceramicId})`}
        stroke="#8c491c"
        strokeWidth="1.6"
      />

      {/* Feet */}
      <g
        fill={`url(#${ceramicId})`}
        stroke="#9a5727"
        strokeWidth="1.3"
      >
        <ellipse cx="20" cy="56" rx="8" ry="4" />
        <ellipse cx="42" cy="56" rx="8" ry="4" />
      </g>

      <g
        stroke="#a46b39"
        strokeWidth="0.8"
        strokeLinecap="round"
      >
        <path d="M17 55 V58 M21 55 V58" />
        <path d="M40 55 V58 M44 55 V58" />
      </g>

      {/* Raised waving arm */}
      <g className="jp-neko__arm">
        <path
          d="
            M43 40
            Q43 30 48 22
            L49 15
            Q48 9 54 8
            Q61 8 61 15
            L59 26
            Q58 36 51 42
            Z
          "
          fill={`url(#${ceramicId})`}
          stroke="#8c491c"
          strokeWidth="1.6"
        />

        <path
          d="
            M49 20
            Q54 23 60 20
            L59 24
            Q54 27 48 24
            Z
          "
          fill="#de3644"
          stroke="#9f2230"
          strokeWidth="0.8"
        />

        <ellipse
          cx="55"
          cy="14"
          rx="5.6"
          ry="5.7"
          fill={`url(#${ceramicId})`}
          stroke="#96521d"
          strokeWidth="1.3"
        />

        <path
          d="M52 11 V14 M55 10 V13 M58 11 V14"
          stroke="#b26d37"
          strokeWidth="1"
          strokeLinecap="round"
        />

        <ellipse
          cx="55"
          cy="16"
          rx="2.4"
          ry="1.5"
          fill="#f4a0a2"
        />

        <path
          d="M47 32 Q51 29 55 32 Q53 38 48 38 Z"
          fill={`url(#${goldId})`}
        />
      </g>

      {/* Head and ears */}
      <path
        d="
          M13 17
          L12 5
          Q13 2 16 4
          L24 9
          Q31 7 38 9
          L45 4
          Q48 2 49 6
          L48 17
          C53 26 46 34 31 35
          C16 35 8 27 13 17
          Z
        "
        fill={`url(#${ceramicId})`}
        stroke="#8c491c"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />

      <path
        d="M15 8 L16 16 L22 11 Z"
        fill="#ef6570"
      />

      <path
        d="M46 8 L45 16 L40 11 Z"
        fill="#ef6570"
      />

      {/* Forehead marking */}
      <path
        d="
          M24 9
          Q31 7 38 9
          Q36 15 31 15
          Q26 15 24 9
          Z
        "
        fill={`url(#${goldId})`}
      />

      <path
        d="M28 9 Q31 13 34 9"
        stroke="#a85c1b"
        strokeWidth="1"
        strokeLinecap="round"
      />

      {/* Eyes */}
      <g fill="#352019">
        <ellipse cx="22" cy="20" rx="2.8" ry="3.2" />
        <ellipse cx="40" cy="20" rx="2.8" ry="3.2" />
      </g>

      <g fill="#fffcea">
        <circle cx="21" cy="19" r="1" />
        <circle cx="39" cy="19" r="1" />
      </g>

      {/* Nose and smile */}
      <path
        d="M28 23 Q31 21 34 23 L31 26 Z"
        fill="#db4352"
      />

      <path
        d="
          M31 25
          Q30 30 26 27
          M31 25
          Q32 30 36 27
        "
        stroke="#7d3927"
        strokeWidth="1.2"
        strokeLinecap="round"
      />

      {/* Cheeks */}
      <ellipse
        cx="18"
        cy="25"
        rx="3.2"
        ry="1.8"
        fill="#f3a0a0"
        opacity="0.72"
      />

      <ellipse
        cx="44"
        cy="25"
        rx="3.2"
        ry="1.8"
        fill="#f3a0a0"
        opacity="0.72"
      />

      {/* Whiskers */}
      <g
        stroke="#96522c"
        strokeWidth="0.9"
        strokeLinecap="round"
      >
        <path d="M14 22 L21 24 M13 27 L21 26" />
        <path d="M48 22 L41 24 M49 27 L41 26" />
      </g>

      {/* Ruby collar */}
      <path
        d="
          M16 30
          Q30 36 46 30
          L45 35
          Q31 40 17 35
          Z
        "
        fill="#cf243c"
        stroke="#8f1828"
        strokeWidth="1.1"
      />

      {/* Bell */}
      <circle
        cx="31"
        cy="36"
        r="4"
        fill={`url(#${goldId})`}
        stroke="#94501d"
        strokeWidth="1"
      />

      <path
        d="M28 35 H34 M31 37 V39"
        stroke="#92511d"
        strokeWidth="0.8"
      />

      {/* Fortune coin */}
      <g transform="rotate(12 32 49)">
        <ellipse
          cx="32"
          cy="49"
          rx="10"
          ry="12"
          fill={`url(#${goldId})`}
          stroke="#92501b"
          strokeWidth="1.5"
        />

        <ellipse
          cx="32"
          cy="49"
          rx="7.6"
          ry="9.6"
          stroke="#fff0a3"
          strokeWidth="1"
        />

        {/* Engraved fortune seal */}
        <g
          stroke="#783d14"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M28 43 H36 M29 46 H35" />
          <path d="M32 42 V55 M27 49 H37" />
          <path d="M28 52 H36 M27 55 H37" />
          <path d="M29 49 L27 52 M35 49 L37 52" />
        </g>
      </g>

      {/* Resting paw */}
      <path
        d="
          M17 36
          Q11 40 15 47
          Q21 53 26 48
          Q29 45 25 42
          L20 40
          Z
        "
        fill={`url(#${ceramicId})`}
        stroke="#92501b"
        strokeWidth="1.4"
      />

      <path
        d="M20 45 L23 43 M22 48 L25 46"
        stroke="#b96e38"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </svg>
  );
}
