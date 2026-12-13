import * as React from "react";
import { jpClass, useJackpotId, type JackpotChildrenProps } from "./shared";

type JackpotCoinPileProps = {
  mirrored?: boolean;
};

function JackpotCoinPile({
  mirrored = false,
}: JackpotCoinPileProps) {
  const faceId = useJackpotId("jp-coin-face");
  const edgeId = useJackpotId("jp-coin-edge");

  const stacks = [
    { x: 23, y: 91, count: 7, radius: 19 },
    { x: 57, y: 103, count: 5, radius: 20 },
    { x: 89, y: 110, count: 3, radius: 18 },
    { x: 13, y: 111, count: 4, radius: 17 },
  ];

  return (
    <svg
      className={jpClass(
        "jp-coins",
        mirrored
          ? "jp-coins--right"
          : "jp-coins--left",
      )}
      viewBox="0 0 160 120"
      width="160"
      height="120"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient
          id={faceId}
          cx="35%"
          cy="25%"
          r="90%"
        >
          <stop offset="0%" stopColor="#fff4ae" />
          <stop offset="34%" stopColor="#ffda67" />
          <stop offset="73%" stopColor="#d58c26" />
          <stop offset="100%" stopColor="#a15a16" />
        </radialGradient>

        <linearGradient
          id={edgeId}
          x1="0%"
          y1="0%"
          x2="100%"
          y2="0%"
        >
          <stop offset="0%" stopColor="#8c4513" />
          <stop offset="19%" stopColor="#ffc953" />
          <stop offset="38%" stopColor="#aa5b18" />
          <stop offset="65%" stopColor="#ffdf72" />
          <stop offset="100%" stopColor="#8a4410" />
        </linearGradient>
      </defs>

      <g
        transform={
          mirrored
            ? "translate(160 0) scale(-1 1)"
            : undefined
        }
      >
        {stacks.map((stack, stackIndex) => (
          <g key={stackIndex}>
            {Array.from(
              { length: stack.count },
              (_, coinIndex) => {
                const y = stack.y - coinIndex * 4.5;

                return (
                  <g key={coinIndex}>
                    <ellipse
                      cx={stack.x}
                      cy={y + 3}
                      rx={stack.radius}
                      ry="6.4"
                      fill={`url(#${edgeId})`}
                      stroke="#844013"
                      strokeWidth="1"
                    />

                    <ellipse
                      cx={stack.x}
                      cy={y}
                      rx={stack.radius}
                      ry="6.4"
                      fill={`url(#${faceId})`}
                      stroke="#ecac3b"
                      strokeWidth="1.1"
                    />

                    <ellipse
                      cx={stack.x}
                      cy={y}
                      rx={stack.radius - 3}
                      ry="4.3"
                      stroke="#ffe999"
                      strokeWidth="0.7"
                    />
                  </g>
                );
              },
            )}
          </g>
        ))}

        {/* Large tilted commemorative coin */}
        <g transform="translate(44 88) rotate(-24)">
          <ellipse
            cx="0"
            cy="3"
            rx="21"
            ry="18"
            fill={`url(#${edgeId})`}
            stroke="#8c4612"
            strokeWidth="1.5"
          />

          <ellipse
            rx="21"
            ry="18"
            fill={`url(#${faceId})`}
            stroke="#ffe396"
            strokeWidth="1.5"
          />

          <ellipse
            rx="17"
            ry="14"
            stroke="#a85e1a"
            strokeWidth="1.2"
          />

          <ellipse
            rx="14.8"
            ry="12"
            stroke="#fff1ae"
            strokeWidth="0.8"
          />

          {Array.from({ length: 16 }, (_, index) => {
            const angle =
              (index / 16) * Math.PI * 2;

            return (
              <circle
                key={index}
                cx={Math.cos(angle) * 18.6}
                cy={Math.sin(angle) * 15.8}
                r="0.7"
                fill="#fff0a3"
              />
            );
          })}

          <path
            d="
              M0 -10
              L3 -4
              L10 -3
              L5 2
              L6 9
              L0 5
              L-6 9
              L-5 2
              L-10 -3
              L-3 -4
              Z
            "
            fill="#e5a138"
            stroke="#a55c17"
            strokeWidth="1.3"
          />

          <path
            d="M0 -8 L2 -3 L7 -2"
            stroke="#fff2ac"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>

        {/* Loose coins */}
        <g transform="translate(115 107) rotate(-13)">
          <ellipse
            cy="3"
            rx="21"
            ry="7"
            fill={`url(#${edgeId})`}
          />

          <ellipse
            rx="21"
            ry="7"
            fill={`url(#${faceId})`}
            stroke="#ffdf7d"
            strokeWidth="1"
          />

          <ellipse
            rx="16"
            ry="4.4"
            stroke="#a9631b"
            strokeWidth="0.9"
          />
        </g>

        <g transform="translate(139 115) rotate(9)">
          <ellipse
            cy="2"
            rx="16"
            ry="5"
            fill={`url(#${edgeId})`}
          />

          <ellipse
            rx="16"
            ry="5"
            fill={`url(#${faceId})`}
            stroke="#ffdf78"
            strokeWidth="0.9"
          />
        </g>

        {/* Static glints */}
        <g fill="#fff2b4">
          <path
            d="
              M42 51
              L44 58
              L51 60
              L44 62
              L42 69
              L40 62
              L33 60
              L40 58
              Z
            "
          />

          <path
            d="
              M88 67
              L89.5 72
              L95 73.5
              L89.5 75
              L88 80
              L86.5 75
              L81 73.5
              L86.5 72
              Z
            "
          />
        </g>
      </g>
    </svg>
  );
}

export function VelvetBackdrop({
  children,
  className,
}: JackpotChildrenProps) {
  return (
    <div
      className={jpClass("jp-velvet", className)}
    >
      <div
        className="jp-velvet__decoration"
        aria-hidden="true"
      >
        <JackpotCoinPile />
        <JackpotCoinPile mirrored />
      </div>

      <div className="jp-velvet__content">
        {children}
      </div>
    </div>
  );
}
