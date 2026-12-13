I’d use the **seated golden Buddha on a lotus throne** from the references. Its symmetrical silhouette, circular halo, meditative expression, and layered robes translate better to a monumental background than the laughing Budai. The halo also gives us a natural focal point that remains recognizable even when much of the figure is behind chat content.

The composition below uses engraved gold rather than solid luminous gold, so the Buddha reads as an enormous gilded temple relief emerging from the velvet.

# 1. `ScreenBuddha.tsx`

**File:** `src/components/jackpot/ScreenBuddha.tsx`

The animation uses one deterministic **32-second CSS cycle** shared by all moving parts. The first 25.6 seconds are completely stationary. The remaining 6.4 seconds contain a gentle inhalation, a small movement of the meditation hands, a sweep of light through the halo, and a subtle opening of the lotus petals before everything returns to rest. There are no timers, effects, random values, or React state updates.

```tsx
import * as React from "react";
import { jpClass, useJackpotId } from "./shared";

export type ScreenBuddhaProps = {
  className?: string;
};

type BuddhaGradientIds = {
  gold: string;
  brightGold: string;
  bronze: string;
  skin: string;
  robe: string;
  lotus: string;
  halo: string;
  aura: string;
  hair: string;
};

type BuddhaPartProps = {
  ids: BuddhaGradientIds;
};

const HALO_RAYS = Array.from(
  { length: 72 },
  (_, index) => ({
    angle: index * 5,
    length:
      index % 6 === 0
        ? 365
        : index % 3 === 0
          ? 346
          : 327,
    width:
      index % 6 === 0
        ? 5.5
        : index % 3 === 0
          ? 3.3
          : 1.8,
  }),
);

const HALO_ORNAMENTS = Array.from(
  { length: 36 },
  (_, index) => ({
    angle: index * 10,
    large: index % 3 === 0,
  }),
);

const HAIR_CURL_ROWS = [
  { y: 137, count: 5, spacing: 15 },
  { y: 151, count: 7, spacing: 15 },
  { y: 166, count: 9, spacing: 15 },
  { y: 181, count: 11, spacing: 15 },
  { y: 196, count: 13, spacing: 15 },
  { y: 211, count: 13, spacing: 15 },
  { y: 226, count: 13, spacing: 15 },
];

const LOTUS_PETALS = [
  { x: 171, y: 868, angle: -62, scale: 0.83 },
  { x: 235, y: 874, angle: -44, scale: 0.95 },
  { x: 302, y: 879, angle: -28, scale: 1.03 },
  { x: 375, y: 883, angle: -14, scale: 1.08 },
  { x: 450, y: 885, angle: 0, scale: 1.12 },
  { x: 525, y: 883, angle: 14, scale: 1.08 },
  { x: 598, y: 879, angle: 28, scale: 1.03 },
  { x: 665, y: 874, angle: 44, scale: 0.95 },
  { x: 729, y: 868, angle: 62, scale: 0.83 },
];

const BACK_LOTUS_PETALS = [
  { x: 142, y: 847, angle: -71, scale: 0.78 },
  { x: 211, y: 847, angle: -54, scale: 0.92 },
  { x: 280, y: 849, angle: -36, scale: 1.04 },
  { x: 348, y: 854, angle: -22, scale: 1.12 },
  { x: 416, y: 855, angle: -8, scale: 1.17 },
  { x: 484, y: 855, angle: 8, scale: 1.17 },
  { x: 552, y: 854, angle: 22, scale: 1.12 },
  { x: 620, y: 849, angle: 36, scale: 1.04 },
  { x: 689, y: 847, angle: 54, scale: 0.92 },
  { x: 758, y: 847, angle: 71, scale: 0.78 },
];

const HALO_STARS = [
  { x: 162, y: 170, size: 10 },
  { x: 218, y: 92, size: 7 },
  { x: 281, y: 62, size: 12 },
  { x: 349, y: 36, size: 6 },
  { x: 551, y: 36, size: 6 },
  { x: 619, y: 62, size: 12 },
  { x: 682, y: 92, size: 7 },
  { x: 738, y: 170, size: 10 },
  { x: 108, y: 271, size: 7 },
  { x: 792, y: 271, size: 7 },
  { x: 118, y: 406, size: 11 },
  { x: 782, y: 406, size: 11 },
  { x: 155, y: 508, size: 6 },
  { x: 745, y: 508, size: 6 },
  { x: 237, y: 570, size: 9 },
  { x: 663, y: 570, size: 9 },
];

function BuddhaDefinitions({
  ids,
}: BuddhaPartProps) {
  return (
    <defs>
      <linearGradient
        id={ids.gold}
        x1="0%"
        y1="0%"
        x2="85%"
        y2="100%"
      >
        <stop offset="0%" stopColor="#fff1aa" />
        <stop offset="17%" stopColor="#edb653" />
        <stop offset="38%" stopColor="#bd7228" />
        <stop offset="55%" stopColor="#f5c568" />
        <stop offset="78%" stopColor="#bc732c" />
        <stop offset="100%" stopColor="#814119" />
      </linearGradient>

      <linearGradient
        id={ids.brightGold}
        x1="0%"
        y1="0%"
        x2="0%"
        y2="100%"
      >
        <stop offset="0%" stopColor="#fff9ce" />
        <stop offset="25%" stopColor="#ffdf82" />
        <stop offset="53%" stopColor="#d59435" />
        <stop offset="76%" stopColor="#f7cc6e" />
        <stop offset="100%" stopColor="#b46924" />
      </linearGradient>

      <linearGradient
        id={ids.bronze}
        x1="0%"
        y1="0%"
        x2="100%"
        y2="70%"
      >
        <stop offset="0%" stopColor="#512031" />
        <stop offset="27%" stopColor="#904626" />
        <stop offset="51%" stopColor="#b87135" />
        <stop offset="75%" stopColor="#763323" />
        <stop offset="100%" stopColor="#40182b" />
      </linearGradient>

      <radialGradient
        id={ids.skin}
        cx="40%"
        cy="31%"
        r="76%"
      >
        <stop offset="0%" stopColor="#ffe79b" />
        <stop offset="32%" stopColor="#eebc60" />
        <stop offset="63%" stopColor="#c78439" />
        <stop offset="85%" stopColor="#9a5229" />
        <stop offset="100%" stopColor="#6e3223" />
      </radialGradient>

      <linearGradient
        id={ids.robe}
        x1="5%"
        y1="0%"
        x2="90%"
        y2="100%"
      >
        <stop offset="0%" stopColor="#c18739" />
        <stop offset="19%" stopColor="#8c4228" />
        <stop offset="43%" stopColor="#c68034" />
        <stop offset="63%" stopColor="#753126" />
        <stop offset="82%" stopColor="#ae642c" />
        <stop offset="100%" stopColor="#59202c" />
      </linearGradient>

      <linearGradient
        id={ids.lotus}
        x1="10%"
        y1="0%"
        x2="75%"
        y2="100%"
      >
        <stop offset="0%" stopColor="#ffe598" />
        <stop offset="22%" stopColor="#dda04d" />
        <stop offset="49%" stopColor="#aa542e" />
        <stop offset="76%" stopColor="#782837" />
        <stop offset="100%" stopColor="#42172e" />
      </linearGradient>

      <radialGradient
        id={ids.halo}
        cx="50%"
        cy="50%"
        r="50%"
      >
        <stop
          offset="0%"
          stopColor="#ffdf85"
          stopOpacity="0.31"
        />
        <stop
          offset="52%"
          stopColor="#e6a14d"
          stopOpacity="0.19"
        />
        <stop
          offset="78%"
          stopColor="#bd6937"
          stopOpacity="0.10"
        />
        <stop
          offset="100%"
          stopColor="#a34155"
          stopOpacity="0"
        />
      </radialGradient>

      <radialGradient
        id={ids.aura}
        cx="50%"
        cy="45%"
        r="53%"
      >
        <stop
          offset="0%"
          stopColor="#ffc868"
          stopOpacity="0.20"
        />
        <stop
          offset="58%"
          stopColor="#c67349"
          stopOpacity="0.10"
        />
        <stop
          offset="100%"
          stopColor="#a14269"
          stopOpacity="0"
        />
      </radialGradient>

      <linearGradient
        id={ids.hair}
        x1="0%"
        y1="0%"
        x2="100%"
        y2="100%"
      >
        <stop offset="0%" stopColor="#c98b40" />
        <stop offset="32%" stopColor="#8b4928" />
        <stop offset="68%" stopColor="#54212a" />
        <stop offset="100%" stopColor="#321324" />
      </linearGradient>
    </defs>
  );
}

function BuddhaHalo({
  ids,
}: BuddhaPartProps) {
  const gold = `url(#${ids.gold})`;
  const bright = `url(#${ids.brightGold})`;

  return (
    <g className="jp-buddha__halo">
      <circle
        cx="450"
        cy="323"
        r="396"
        fill={`url(#${ids.aura})`}
      />

      <circle
        cx="450"
        cy="323"
        r="321"
        fill={`url(#${ids.halo})`}
      />

      <g
        className="jp-buddha__rays"
        transform="translate(450 323)"
      >
        {HALO_RAYS.map((ray, index) => (
          <g
            key={index}
            transform={`rotate(${ray.angle})`}
          >
            <path
              d={`
                M 0 -231
                Q ${ray.width * 0.45} -253
                  ${ray.width} -276
                L 0 -${ray.length}
                L ${-ray.width} -276
                Q ${-ray.width * 0.45} -253
                  0 -231
                Z
              `}
              fill="currentColor"
              opacity={
                index % 6 === 0
                  ? 0.87
                  : index % 3 === 0
                    ? 0.61
                    : 0.35
              }
            />

            {index % 6 === 0 && (
              <path
                d={`
                  M 0 -290
                  L 0 -${ray.length + 12}
                `}
                stroke="currentColor"
                strokeWidth="1.1"
                opacity="0.75"
              />
            )}
          </g>
        ))}
      </g>

      <g
        fill="none"
        stroke="currentColor"
      >
        <circle
          cx="450"
          cy="323"
          r="294"
          strokeWidth="1"
          opacity="0.36"
        />

        <circle
          cx="450"
          cy="323"
          r="276"
          strokeWidth="1.2"
          opacity="0.64"
        />

        <circle
          cx="450"
          cy="323"
          r="260"
          strokeWidth="2"
          opacity="0.76"
        />

        <circle
          cx="450"
          cy="323"
          r="252"
          strokeWidth="0.9"
          opacity="0.6"
        />

        <circle
          cx="450"
          cy="323"
          r="227"
          strokeWidth="5"
          stroke={gold}
          opacity="0.89"
        />

        <circle
          cx="450"
          cy="323"
          r="218"
          strokeWidth="1.5"
          opacity="0.85"
        />

        <circle
          cx="450"
          cy="323"
          r="211"
          strokeWidth="0.8"
          opacity="0.49"
        />
      </g>

      <g transform="translate(450 323)">
        {HALO_ORNAMENTS.map((ornament, index) => (
          <g
            key={index}
            transform={`rotate(${ornament.angle})`}
          >
            <path
              d="
                M0 -229
                C-11 -236 -9 -246 0 -255
                C9 -246 11 -236 0 -229
                Z
              "
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              opacity="0.79"
            />

            <path
              d="
                M0 -232
                Q-5 -241 0 -248
                Q5 -241 0 -232
                Z
              "
              fill="currentColor"
              opacity="0.40"
            />

            <circle
              cy="-266"
              r={ornament.large ? 4.2 : 2.1}
              fill={bright}
              opacity="0.86"
            />

            {ornament.large && (
              <path
                d="
                  M0 -271
                  L4 -283
                  L0 -291
                  L-4 -283
                  Z
                "
                fill="none"
                stroke="currentColor"
                strokeWidth="1.1"
              />
            )}
          </g>
        ))}
      </g>

      <g
        className="jp-buddha__halo-light"
        fill="none"
        stroke="#fff1a6"
        strokeLinecap="round"
      >
        <circle
          cx="450"
          cy="323"
          r="260"
          strokeWidth="4"
          strokeDasharray="78 331"
        />

        <circle
          cx="450"
          cy="323"
          r="227"
          strokeWidth="3"
          strokeDasharray="35 322"
        />
      </g>

      <g
        className="jp-buddha__stars"
        fill="currentColor"
      >
        {HALO_STARS.map((star, index) => (
          <path
            key={index}
            transform={`
              translate(${star.x} ${star.y})
              scale(${star.size / 10})
            `}
            d="
              M0 -12
              Q1 -2 10 0
              Q1 2 0 12
              Q-1 2 -10 0
              Q-1 -2 0 -12
              Z
            "
          />
        ))}
      </g>
    </g>
  );
}

function BuddhaHead({
  ids,
}: BuddhaPartProps) {
  const skin = `url(#${ids.skin})`;
  const hair = `url(#${ids.hair})`;
  const gold = `url(#${ids.gold})`;
  const bright = `url(#${ids.brightGold})`;

  return (
    <g
      className="jp-buddha__head"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Neck */}
      <path
        d="
          M395 337
          C401 385 386 411 354 426
          Q401 474 450 473
          Q499 474 546 426
          C514 411 499 385 505 337
          Z
        "
        fill={skin}
        stroke={gold}
        strokeWidth="3"
      />

      <g
        fill="none"
        stroke="#80402a"
        strokeWidth="2.4"
        opacity="0.77"
      >
        <path d="M401 386 Q450 407 499 386" />
        <path d="M399 398 Q450 421 501 398" />
        <path d="M393 411 Q450 435 507 411" />
      </g>

      {/* Elongated ears */}
      {[false, true].map((mirrored) => (
        <g
          key={String(mirrored)}
          transform={
            mirrored
              ? "translate(900 0) scale(-1 1)"
              : undefined
          }
        >
          <path
            d="
              M354 242
              C338 222 320 237 324 264
              L332 307
              C334 329 329 349 342 365
              C349 373 361 362 361 347
              L366 269
              Z
            "
            fill={skin}
            stroke={gold}
            strokeWidth="3"
          />

          <path
            d="
              M346 251
              C332 240 331 261 337 279
              Q346 301 343 324
              Q338 349 349 353
              M346 268
              Q341 285 352 296
            "
            fill="none"
            stroke="#844225"
            strokeWidth="2.8"
          />

          <path
            d="
              M340 244
              Q330 252 335 268
              M339 333
              Q337 347 343 355
            "
            fill="none"
            stroke="#ffdc82"
            strokeWidth="1.4"
          />
        </g>
      ))}

      {/* Face */}
      <path
        d="
          M350 217
          C349 168 382 134 450 133
          C518 134 551 168 550 217
          L548 280
          C547 320 524 352 490 374
          Q470 389 450 390
          Q430 389 410 374
          C376 352 353 320 352 280
          Z
        "
        fill={skin}
        stroke={gold}
        strokeWidth="3.6"
      />

      {/* Facial contour highlights */}
      <path
        d="
          M361 246
          Q354 310 399 353
          Q420 374 445 379
        "
        fill="none"
        stroke="#ffdb84"
        strokeWidth="2.4"
        opacity="0.71"
      />

      <path
        d="
          M539 255
          Q543 311 500 353
          Q477 373 457 379
        "
        fill="none"
        stroke="#743124"
        strokeWidth="3.1"
        opacity="0.65"
      />

      {/* Hair silhouette and ushnisha */}
      <path
        d="
          M347 254
          Q335 202 361 165
          Q385 130 417 125
          C400 97 416 70 450 67
          C484 70 500 97 483 125
          Q515 130 539 165
          Q565 202 553 254
          L544 263
          Q541 229 527 222
          Q510 211 494 220
          Q470 229 450 214
          Q430 229 406 220
          Q390 211 373 222
          Q359 229 356 263
          Z
        "
        fill={hair}
        stroke={gold}
        strokeWidth="3.2"
      />

      {/* Crown curls */}
      <g
        fill={hair}
        stroke="#d49a4a"
        strokeWidth="1.6"
      >
        {Array.from({ length: 3 }, (_, row) =>
          Array.from(
            { length: row === 0 ? 3 : 5 },
            (_, index) => {
              const count = row === 0 ? 3 : 5;
              const x =
                450 + (index - (count - 1) / 2) * 13;
              const y = 84 + row * 14;

              return (
                <g
                  key={`${row}-${index}`}
                  transform={`translate(${x} ${y})`}
                >
                  <circle r="7.5" />
                  <path
                    d="
                      M-3 1
                      C-5 -5 4 -6 4 -1
                      C4 3 -2 4 -1 0
                    "
                    fill="none"
                    stroke="#f2c472"
                    strokeWidth="1.15"
                  />
                </g>
              );
            },
          ),
        )}
      </g>

      {/* Main hair curls */}
      {HAIR_CURL_ROWS.map((row, rowIndex) => (
        <g key={rowIndex}>
          {Array.from(
            { length: row.count },
            (_, index) => {
              const offset =
                index - (row.count - 1) / 2;

              const x = 450 + offset * row.spacing;

              const y =
                row.y +
                Math.pow(Math.abs(offset), 1.65) * 0.52;

              return (
                <g
                  key={index}
                  transform={`translate(${x} ${y})`}
                >
                  <circle
                    r="8.5"
                    fill={hair}
                    stroke="#c88b42"
                    strokeWidth="1.4"
                  />

                  <path
                    d="
                      M-4 2
                      C-7 -4 1 -7 4 -3
                      C8 1 1 6 -1 2
                      Q-2 0 1 0
                    "
                    fill="none"
                    stroke="#e6b563"
                    strokeWidth="1.35"
                  />

                  <path
                    d="M-5 -3 Q-2 -7 2 -6"
                    fill="none"
                    stroke="#ffe298"
                    strokeWidth="0.9"
                    opacity="0.8"
                  />
                </g>
              );
            },
          )}
        </g>
      ))}

      {/* Crown flame */}
      <path
        d="
          M450 74
          C431 61 439 49 451 32
          Q451 48 462 54
          Q470 65 450 74
          Z
        "
        fill={bright}
        stroke="#d2963f"
        strokeWidth="1.9"
      />

      <path
        d="
          M450 69
          Q443 62 451 50
          Q461 62 450 69
          Z
        "
        fill="#fff0a7"
      />

      {/* Eyebrows */}
      <g
        fill="none"
        stroke="#713622"
        strokeLinecap="round"
      >
        <path
          d="
            M375 263
            Q397 246 423 257
            Q432 261 437 269
          "
          strokeWidth="4.2"
        />

        <path
          d="
            M525 263
            Q503 246 477 257
            Q468 261 463 269
          "
          strokeWidth="4.2"
        />
      </g>

      {/* Closed meditative eyes */}
      <g fill="none">
        <path
          d="
            M377 277
            Q401 292 428 276
          "
          stroke="#582522"
          strokeWidth="4.1"
        />

        <path
          d="
            M523 277
            Q499 292 472 276
          "
          stroke="#582522"
          strokeWidth="4.1"
        />

        <path
          d="
            M382 282
            Q403 296 424 282
            M518 282
            Q497 296 476 282
          "
          stroke="#ffe095"
          strokeWidth="1.6"
        />

        <path
          d="
            M379 271
            Q403 264 428 273
            M521 271
            Q497 264 472 273
          "
          stroke="#a96032"
          strokeWidth="1.7"
        />
      </g>

      {/* Urna */}
      <circle
        cx="450"
        cy="246"
        r="6.8"
        fill={bright}
        stroke="#9d592a"
        strokeWidth="1.3"
      />

      <circle
        cx="448.5"
        cy="244.5"
        r="2.5"
        fill="#fff8ce"
      />

      {/* Nose */}
      <path
        d="
          M445 272
          Q441 295 434 308
          Q431 315 441 317
          Q450 323 459 317
          Q469 315 466 308
          Q461 301 459 290
        "
        fill="none"
        stroke="#94502c"
        strokeWidth="2.5"
      />

      <path
        d="
          M450 276
          Q446 292 445 308
          Q448 313 454 311
        "
        fill="none"
        stroke="#ffe09b"
        strokeWidth="2.1"
        opacity="0.86"
      />

      <path
        d="
          M436 313 Q440 311 444 314
          M464 313 Q460 311 456 314
        "
        fill="none"
        stroke="#703322"
        strokeWidth="1.8"
      />

      {/* Quiet smile */}
      <path
        d="
          M418 336
          Q430 338 440 333
          Q450 330 460 333
          Q470 338 482 336
          Q468 352 450 352
          Q432 352 418 336
          Z
        "
        fill="#a45d35"
        opacity="0.9"
      />

      <path
        d="
          M419 336
          Q450 347 481 336
        "
        fill="none"
        stroke="#6f3025"
        strokeWidth="2.7"
      />

      <path
        d="
          M431 347
          Q450 355 469 347
        "
        fill="none"
        stroke="#f2bd73"
        strokeWidth="1.8"
      />

      <path
        d="M438 364 Q450 368 462 364"
        fill="none"
        stroke="#eab76f"
        strokeWidth="1.7"
      />
    </g>
  );
}

function BuddhaLotusPetal({
  ids,
}: BuddhaPartProps) {
  return (
    <g
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="
          M0 14
          C-48 1 -55 -41 -36 -73
          Q-10 -112 0 -139
          Q10 -112 36 -73
          C55 -41 48 1 0 14
          Z
        "
        fill={`url(#${ids.lotus})`}
        stroke={`url(#${ids.brightGold})`}
        strokeWidth="3.2"
      />

      <path
        d="
          M0 6
          Q-39 -24 -27 -61
          Q-16 -93 0 -122
          Q16 -93 27 -61
          Q39 -24 0 6
          Z
        "
        fill="none"
        stroke="#ffcf72"
        strokeWidth="1.7"
        opacity="0.84"
      />

      <path
        d="
          M0 6
          Q-5 -48 0 -122
          M0 -18
          Q-24 -43 -22 -67
          M0 -18
          Q24 -43 22 -67
        "
        fill="none"
        stroke="#ffd981"
        strokeWidth="1.5"
        opacity="0.82"
      />

      <path
        d="
          M0 -8
          C-22 -16 -19 -38 -9 -39
          C1 -40 1 -29 -6 -29
          M0 -8
          C22 -16 19 -38 9 -39
          C-1 -40 -1 -29 6 -29
        "
        fill="none"
        stroke="#e6a852"
        strokeWidth="1.5"
      />

      <path
        d="
          M-36 -61
          Q-23 -99 -3 -127
        "
        fill="none"
        stroke="#fff0a3"
        strokeWidth="1.8"
        opacity="0.83"
      />
    </g>
  );
}

function BuddhaThrone({
  ids,
}: BuddhaPartProps) {
  return (
    <g
      className="jp-buddha__throne"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <ellipse
        cx="450"
        cy="943"
        rx="367"
        ry="35"
        fill="#3d1329"
        opacity="0.83"
      />

      <path
        d="
          M149 879
          Q450 925 751 879
          L784 926
          Q450 994 116 926
          Z
        "
        fill={`url(#${ids.bronze})`}
        stroke={`url(#${ids.gold})`}
        strokeWidth="4"
      />

      <ellipse
        cx="450"
        cy="916"
        rx="340"
        ry="43"
        fill={`url(#${ids.bronze})`}
        stroke={`url(#${ids.brightGold})`}
        strokeWidth="4"
      />

      <ellipse
        cx="450"
        cy="908"
        rx="318"
        ry="34"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      />

      <path
        d="
          M117 926
          Q450 1000 783 926
          L783 939
          Q450 1015 117 939
          Z
        "
        fill={`url(#${ids.gold})`}
        stroke="#f9c86c"
        strokeWidth="2"
      />

      {Array.from({ length: 30 }, (_, index) => {
        const t = index / 29;
        const x = 143 + t * 614;
        const y = 924 + 35 * Math.sin(t * Math.PI);

        return (
          <g
            key={index}
            transform={`translate(${x} ${y})`}
          >
            <circle
              r="5.5"
              fill={`url(#${ids.brightGold})`}
              stroke="#8d4822"
              strokeWidth="1"
            />

            <circle
              cx="-1.25"
              cy="-1.5"
              r="1.6"
              fill="#fff0ae"
            />
          </g>
        );
      })}

      <g
        className="jp-buddha__lotus-back"
        opacity="0.88"
      >
        {BACK_LOTUS_PETALS.map((petal, index) => (
          <g
            key={index}
            transform={`
              translate(${petal.x} ${petal.y})
              rotate(${petal.angle})
              scale(${petal.scale})
            `}
          >
            <BuddhaLotusPetal ids={ids} />
          </g>
        ))}
      </g>

      <ellipse
        cx="450"
        cy="806"
        rx="320"
        ry="62"
        fill={`url(#${ids.bronze})`}
        stroke={`url(#${ids.gold})`}
        strokeWidth="4"
      />

      <ellipse
        cx="450"
        cy="802"
        rx="298"
        ry="51"
        fill="none"
        stroke="#edb65c"
        strokeWidth="2"
      />
    </g>
  );
}

function BuddhaLegs({
  ids,
}: BuddhaPartProps) {
  return (
    <g
      className="jp-buddha__legs"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="
          M331 577
          C283 591 247 626 196 650
          C146 673 121 702 128 739
          C137 793 213 826 307 824
          Q450 848 593 824
          C687 826 763 793 772 739
          C779 702 754 673 704 650
          C653 626 617 591 569 577
          Z
        "
        fill={`url(#${ids.robe})`}
        stroke={`url(#${ids.brightGold})`}
        strokeWidth="4"
      />

      <path
        d="
          M175 690
          C230 641 327 644 399 677
          Q460 706 525 748
          Q571 772 634 756
          C696 740 713 712 750 712
          Q766 751 722 779
          C667 819 553 821 450 809
          C339 832 222 811 165 773
          Q134 740 175 690
          Z
        "
        fill={`url(#${ids.bronze})`}
        stroke="#f0b95d"
        strokeWidth="2.8"
      />

      {/* Crossing feet */}
      {[false, true].map((mirrored) => (
        <g
          key={String(mirrored)}
          transform={
            mirrored
              ? "translate(900 0) scale(-1 1)"
              : undefined
          }
        >
          <path
            d="
              M243 672
              C273 652 305 650 336 660
              Q369 669 408 696
              L461 737
              Q448 764 408 757
              L306 727
              C281 716 236 710 229 694
              Q224 682 243 672
              Z
            "
            fill={`url(#${ids.skin})`}
            stroke={`url(#${ids.gold})`}
            strokeWidth="3"
          />

          <g
            fill="none"
            stroke="#995125"
            strokeWidth="1.8"
          >
            <path d="M241 679 Q254 677 263 688" />
            <path d="M235 686 Q251 686 258 696" />
            <path d="M238 694 Q250 696 255 703" />
            <path d="M249 702 Q257 705 260 712" />
          </g>

          <path
            d="
              M256 676
              Q305 660 340 676
              Q379 691 411 719
            "
            fill="none"
            stroke="#f8d183"
            strokeWidth="2.4"
          />
        </g>
      ))}

      {/* Lower robe folds */}
      <g
        fill="none"
        stroke="#efb35b"
        strokeWidth="2.3"
        opacity="0.92"
      >
        <path
          d="
            M149 724
            Q197 785 314 786
            Q412 790 488 770
            Q599 741 687 751
          "
        />

        <path
          d="
            M159 744
            Q221 804 349 801
            Q461 797 535 770
            Q610 750 727 765
          "
        />

        <path
          d="
            M197 774
            Q290 818 444 798
            Q602 778 691 780
          "
        />

        <path
          d="
            M191 675
            Q235 654 268 645
            M709 675
            Q665 654 632 645
          "
        />
      </g>

      <path
        d="
          M392 773
          Q450 750 508 773
          Q450 800 392 773
          Z
        "
        fill={`url(#${ids.gold})`}
        stroke="#ffda85"
        strokeWidth="1.6"
      />

      <path
        d="
          M419 773
          Q450 758 481 773
          Q450 787 419 773
          Z
        "
        fill="none"
        stroke="#8e4724"
        strokeWidth="1.7"
      />
    </g>
  );
}

function BuddhaTorso({
  ids,
}: BuddhaPartProps) {
  return (
    <g
      className="jp-buddha__torso"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Shoulders and chest */}
      <path
        d="
          M389 400
          C365 414 328 420 296 437
          C257 459 247 496 240 546
          Q235 578 254 606
          L311 656
          Q344 678 450 683
          Q556 678 589 656
          L646 606
          Q665 578 660 546
          C653 496 643 459 604 437
          C572 420 535 414 511 400
          Q450 449 389 400
          Z
        "
        fill={`url(#${ids.skin})`}
        stroke={`url(#${ids.gold})`}
        strokeWidth="4"
      />

      {/* Exposed shoulder highlights */}
      <path
        d="
          M391 418
          Q327 426 291 460
          Q270 481 265 526
          M326 453
          Q354 448 382 457
          Q411 467 440 464
          M460 464
          Q490 467 519 457
        "
        fill="none"
        stroke="#f6c875"
        strokeWidth="2.6"
        opacity="0.86"
      />

      <path
        d="
          M402 441
          Q450 461 498 441
          M418 452
          Q450 471 482 452
        "
        fill="none"
        stroke="#a9602e"
        strokeWidth="2"
      />

      {/* Main diagonal robe */}
      <path
        d="
          M512 403
          C550 411 592 425 614 444
          C646 474 653 528 643 565
          L604 654
          Q566 699 450 701
          Q346 690 289 650
          L268 584
          Q358 577 423 527
          C476 488 503 447 512 403
          Z
        "
        fill={`url(#${ids.robe})`}
        stroke={`url(#${ids.brightGold})`}
        strokeWidth="3.5"
      />

      {/* Robe edging */}
      <path
        d="
          M526 414
          C507 477 464 525 414 557
          Q343 600 276 600
          M541 419
          C520 484 473 536 421 569
          Q347 613 282 615
        "
        fill="none"
        stroke="#f2be69"
        strokeWidth="2.6"
      />

      {/* Flowing engraved folds */}
      <g
        fill="none"
        stroke="#e8aa52"
        strokeWidth="2.3"
      >
        <path
          d="
            M567 430
            C558 496 499 563 435 596
            Q376 626 305 630
          "
        />

        <path
          d="
            M585 437
            C581 497 538 563 470 605
            Q411 643 337 651
          "
        />

        <path
          d="
            M602 449
            C610 504 565 570 511 609
            Q452 655 381 669
          "
        />

        <path
          d="
            M616 465
            Q642 540 548 614
            Q492 656 442 681
          "
        />

        <path
          d="
            M632 493
            Q653 560 577 620
            Q542 650 504 671
          "
        />
      </g>

      <g
        fill="none"
        stroke="#6c2a25"
        strokeWidth="3.4"
        opacity="0.65"
      >
        <path
          d="
            M574 435
            Q551 555 429 615
            Q378 636 330 640
          "
        />

        <path
          d="
            M605 457
            Q618 557 502 627
            Q453 659 409 668
          "
        />

        <path
          d="
            M624 488
            Q633 575 534 642
          "
        />
      </g>

      {/* Gilded robe clasp */}
      <g transform="translate(550 451) rotate(28)">
        <path
          d="
            M0 -30
            C-5 -17 -17 -13 -25 -7
            Q-34 0 -24 10
            Q-14 16 0 30
            Q14 16 24 10
            Q34 0 25 -7
            C17 -13 5 -17 0 -30
            Z
          "
          fill={`url(#${ids.gold})`}
          stroke="#ffe095"
          strokeWidth="2.3"
        />

        <path
          d="
            M0 -21
            Q-15 -7 -17 0
            Q-15 7 0 21
            Q15 7 17 0
            Q15 -7 0 -21
            Z
          "
          fill={`url(#${ids.bronze})`}
          stroke="#ffe59b"
          strokeWidth="1.5"
        />

        <circle
          r="7.5"
          fill={`url(#${ids.brightGold})`}
          stroke="#8f4623"
          strokeWidth="1.2"
        />

        <path
          d="
            M0 -15 V-8
            M0 8 V15
            M-12 0 H-8
            M8 0 H12
          "
          stroke="#ffde83"
          strokeWidth="1.4"
        />
      </g>

      {/* Filigree along the diagonal hem */}
      {Array.from({ length: 11 }, (_, index) => {
        const t = index / 10;

        const x =
          522 - 230 * Math.pow(t, 1.35);

        const y =
          429 + 169 * Math.sin(t * Math.PI * 0.5);

        const angle = 20 + t * 55;

        return (
          <g
            key={index}
            transform={`
              translate(${x} ${y})
              rotate(${angle})
            `}
          >
            <path
              d="
                M0 -8
                Q-7 -2 0 5
                Q7 -2 0 -8
                Z
              "
              fill="none"
              stroke="#ffe29a"
              strokeWidth="1.3"
              opacity="0.86"
            />

            <circle
              r="1.7"
              fill="#ffe29a"
            />
          </g>
        );
      })}
    </g>
  );
}

function BuddhaHands({
  ids,
}: BuddhaPartProps) {
  return (
    <g
      className="jp-buddha__hands"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Forearms flowing into the meditation gesture */}
      {[false, true].map((mirrored) => (
        <g
          key={String(mirrored)}
          transform={
            mirrored
              ? "translate(900 0) scale(-1 1)"
              : undefined
          }
        >
          <path
            d="
              M258 526
              C244 541 234 572 241 600
              C248 627 272 652 314 669
              Q347 684 396 679
              L413 642
              Q352 624 325 602
              Q302 578 299 546
              Z
            "
            fill={`url(#${ids.skin})`}
            stroke={`url(#${ids.gold})`}
            strokeWidth="3.5"
          />

          <path
            d="
              M257 550
              Q243 584 269 615
              Q303 651 373 662
            "
            fill="none"
            stroke="#f7ce80"
            strokeWidth="2.8"
          />

          <path
            d="
              M287 555
              Q289 600 325 622
              Q352 640 392 649
            "
            fill="none"
            stroke="#914827"
            strokeWidth="2.2"
          />

          <path
            d="
              M363 639
              Q356 653 352 669
              M373 642
              Q366 657 363 673
            "
            fill="none"
            stroke="#a85d2d"
            strokeWidth="1.8"
          />
        </g>
      ))}

      {/* Lower palm */}
      <path
        d="
          M363 642
          C386 631 411 634 431 644
          Q450 653 473 648
          L510 639
          Q532 635 540 648
          C553 666 527 684 502 687
          Q449 701 397 687
          Q366 680 356 661
          Q351 649 363 642
          Z
        "
        fill={`url(#${ids.skin})`}
        stroke={`url(#${ids.gold})`}
        strokeWidth="3.2"
      />

      <path
        d="
          M372 656
          Q421 682 496 669
          Q522 666 531 655
          M380 667
          Q436 691 507 674
        "
        fill="none"
        stroke="#a45c2e"
        strokeWidth="2"
      />

      {/* Upper palm */}
      <path
        d="
          M374 632
          Q403 612 427 625
          Q440 632 450 630
          Q460 632 473 625
          Q497 612 526 632
          Q540 644 524 655
          C502 669 474 671 450 669
          C426 671 398 669 376 655
          Q360 644 374 632
          Z
        "
        fill={`url(#${ids.skin})`}
        stroke={`url(#${ids.brightGold})`}
        strokeWidth="3"
      />

      {/* Touching thumbs */}
      <path
        d="
          M403 642
          Q416 625 425 609
          Q434 593 445 602
          Q450 606 450 612
          Q450 606 455 602
          Q466 593 475 609
          Q484 625 497 642
          Q474 650 450 644
          Q426 650 403 642
          Z
        "
        fill={`url(#${ids.skin})`}
        stroke="#b16d35"
        strokeWidth="2.4"
      />

      <path
        d="
          M416 634
          Q426 611 439 607
          M484 634
          Q474 611 461 607
          M450 611
          Q445 627 450 640
        "
        fill="none"
        stroke="#f6cc80"
        strokeWidth="2.1"
      />

      <path
        d="
          M384 640
          Q407 653 435 650
          M516 640
          Q493 653 465 650
          M391 649
          Q414 662 446 658
          M509 649
          Q486 662 454 658
        "
        fill="none"
        stroke="#93502c"
        strokeWidth="1.8"
      />
    </g>
  );
}

function BuddhaFrontLotus({
  ids,
}: BuddhaPartProps) {
  return (
    <g className="jp-buddha__lotus-front">
      {LOTUS_PETALS.map((petal, index) => (
        <g
          key={index}
          transform={`
            translate(${petal.x} ${petal.y})
            rotate(${petal.angle})
            scale(${petal.scale})
          `}
        >
          <g
            className={
              index < 4
                ? "jp-buddha__petal-left"
                : index > 4
                  ? "jp-buddha__petal-right"
                  : "jp-buddha__petal-center"
            }
          >
            <BuddhaLotusPetal ids={ids} />
          </g>
        </g>
      ))}

      <path
        d="
          M171 880
          Q450 943 729 880
          Q700 917 450 932
          Q200 917 171 880
          Z
        "
        fill={`url(#${ids.bronze})`}
        stroke={`url(#${ids.gold})`}
        strokeWidth="3"
      />

      <path
        d="
          M201 890
          Q450 947 699 890
        "
        fill="none"
        stroke="#f5cc7a"
        strokeWidth="2"
      />

      <g transform="translate(450 914)">
        <path
          d="
            M-40 0
            Q-16 -4 0 -21
            Q16 -4 40 0
            Q16 4 0 21
            Q-16 4 -40 0
            Z
          "
          fill={`url(#${ids.gold})`}
          stroke="#ffdc86"
          strokeWidth="2.4"
        />

        <circle
          r="9"
          fill={`url(#${ids.bronze})`}
          stroke="#ffe097"
          strokeWidth="1.8"
        />

        <circle
          r="4.5"
          fill="#ffdf83"
        />
      </g>
    </g>
  );
}

export function ScreenBuddha({
  className,
}: ScreenBuddhaProps) {
  const ids: BuddhaGradientIds = {
    gold: useJackpotId("jp-buddha-gold"),
    brightGold: useJackpotId("jp-buddha-bright-gold"),
    bronze: useJackpotId("jp-buddha-bronze"),
    skin: useJackpotId("jp-buddha-skin"),
    robe: useJackpotId("jp-buddha-robe"),
    lotus: useJackpotId("jp-buddha-lotus"),
    halo: useJackpotId("jp-buddha-halo"),
    aura: useJackpotId("jp-buddha-aura"),
    hair: useJackpotId("jp-buddha-hair"),
  };

  return (
    <div
      className={jpClass("jp-buddha", className)}
      aria-hidden="true"
    >
      <svg
        className="jp-buddha__art"
        viewBox="0 0 900 1000"
        width="900"
        height="1000"
        preserveAspectRatio="xMidYMid meet"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <BuddhaDefinitions ids={ids} />

        <BuddhaHalo ids={ids} />

        <BuddhaThrone ids={ids} />

        <BuddhaLegs ids={ids} />

        <g className="jp-buddha__breath">
          <BuddhaTorso ids={ids} />

          <BuddhaHead ids={ids} />

          <BuddhaHands ids={ids} />
        </g>

        <BuddhaFrontLotus ids={ids} />
      </svg>
    </div>
  );
}

export default ScreenBuddha;
```

The SVG incorporates separate foreground and background lotus layers so that the base remains planted while the upper figure moves. The spiral hair curls, elongated ears, urna, engraved robe, meditation gesture, and concentric ornamental halo are all original SVG geometry.

---

# 2. CSS — placement, readability, and periodic movement

Append this entire block to the **end of `src/themes/jackpot.css`**, after the previous accessibility overrides.

## Contrast decision

Use **80% opaque blackberry purple** for the thread reading surface:

`rgb(25 14 39 / 80%)`

Even if the artwork underneath were completely white, normal sRGB alpha compositing gives:

| Channel | Calculation | Result |
|---|---|---:|
| Red | `25 × 0.8 + 255 × 0.2` | 71 |
| Green | `14 × 0.8 + 255 × 0.2` | 62.2 |
| Blue | `39 × 0.8 + 255 × 0.2` | 82.2 |

The conservative rounded-up worst-case background is `#473f53`. Against the existing `#fff4df` foreground, this gives approximately **9.1:1 contrast**, exceeding your 7:1 requirement even before accounting for the Buddha's own opacity.

The actual artwork is considerably darker than pure white. Code, tool cards, composer, and diff surfaces remain opaque.

```css
/* ============================================================
   JACKPOT — MONUMENTAL GOLDEN BUDDHA
   Append after the existing jackpot.css rules.
   ============================================================ */

[data-theme="jackpot"] {
  /* Artwork controls */
  --jp-buddha-color: #eebc62;
  --jp-buddha-opacity: 0.68;
  --jp-buddha-cycle: 32s;

  /* Reading layers */
  --jp-thread-glass: rgb(25 14 39 / 80%);
  --jp-sidebar-glass: rgb(33 16 47 / 90%);
  --jp-header-glass: rgb(37 16 46 / 93%);

  /* Explicit opaque surfaces */
  --jp-solid-reading-card: #291637;
  --jp-solid-code: #291637;
  --jp-solid-composer: #291637;
  --jp-solid-popover: #321b42;
}

/* ------------------------------------------------------------
   Shell stacking contexts

   VelvetBackdrop
     background: existing velvet gradients
     decoration: existing corner coins
     content:
       z-index 0: Buddha
       z-index 1: application layout
   ------------------------------------------------------------ */

[data-theme="jackpot"] .jp-buddha-shell {
  position: relative;
  isolation: isolate;

  display: flex;
  flex-direction: column;

  box-sizing: border-box;

  width: 100%;
  height: 100%;

  min-width: 0;
  min-height: 0;

  overflow: hidden;
  overflow: clip;

  background-color: transparent;
  background-image: none;
}

[data-theme="jackpot"] .jp-buddha-layout {
  position: relative;
  z-index: 1;

  display: flex;
  flex: 1 1 auto;

  box-sizing: border-box;

  width: 100%;
  height: 100%;

  min-width: 0;
  min-height: 0;

  background-color: transparent;
  background-image: none;
}

[data-theme="jackpot"] .jp-buddha-main {
  position: relative;

  display: flex;
  flex: 1 1 0%;
  flex-direction: column;

  box-sizing: border-box;

  min-width: 0;
  min-height: 0;

  background-color: transparent;
  background-image: none;
}

/* ------------------------------------------------------------
   Absolute, noninteractive background figure
   ------------------------------------------------------------ */

[data-theme="jackpot"] .jp-buddha {
  position: absolute;
  z-index: 0;

  inset: 0;

  display: grid;
  place-items: center;

  box-sizing: border-box;

  min-width: 0;
  min-height: 0;

  overflow: hidden;
  overflow: clip;

  color: var(--jp-buddha-color);

  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;

  container-type: size;

  contain: layout paint;
}

/*
 * Fallback sizing for browsers without container query units.
 *
 * The figure is slightly taller than the shorter viewport
 * dimension. Portrait screens use height-driven scaling to
 * avoid shrinking the figure into a small central icon.
 */

[data-theme="jackpot"] .jp-buddha__art {
  position: absolute;

  top: 50%;
  left: 50%;

  display: block;

  width: auto;
  height: min(108vh, 116vw);

  max-width: none;
  max-height: none;

  aspect-ratio: 9 / 10;

  overflow: visible;

  opacity: var(--jp-buddha-opacity);

  transform: translate(-50%, -50%);

  transform-origin: center;

  pointer-events: none;
  user-select: none;

  shape-rendering: geometricPrecision;
}

@media (orientation: portrait) {
  [data-theme="jackpot"] .jp-buddha__art {
    height: max(112vw, 83vh);
  }
}

/*
 * Preferred sizing: use the actual shell rather than the
 * browser viewport. This also works inside a resizable app
 * panel, split window, or embedded chat interface.
 */

@supports (height: 1cqh) {
  [data-theme="jackpot"] .jp-buddha__art {
    height: max(108cqmin, 83cqh);
  }
}

/* ------------------------------------------------------------
   Static artwork appearance
   ------------------------------------------------------------ */

[data-theme="jackpot"] .jp-buddha__halo {
  opacity: 0.92;
}

[data-theme="jackpot"] .jp-buddha__rays {
  opacity: 0.76;

  transform-box: view-box;
}

[data-theme="jackpot"] .jp-buddha__stars {
  opacity: 0.62;
}

[data-theme="jackpot"] .jp-buddha__halo-light {
  opacity: 0.13;

  transform-box: view-box;
  transform-origin: 50% 32.3%;
}

[data-theme="jackpot"] .jp-buddha__breath {
  transform-box: view-box;

  /*
   * SVG coordinate (450, 680).
   * The seated figure remains anchored at the hips.
   */
  transform-origin: 50% 68%;
}

[data-theme="jackpot"] .jp-buddha__head {
  transform-box: view-box;

  /* SVG coordinate (450, 405). */
  transform-origin: 50% 40.5%;
}

[data-theme="jackpot"] .jp-buddha__torso {
  transform-box: view-box;
  transform-origin: 50% 65%;
}

[data-theme="jackpot"] .jp-buddha__hands {
  transform-box: view-box;

  /* SVG coordinate (450, 645). */
  transform-origin: 50% 64.5%;
}

[data-theme="jackpot"] .jp-buddha__legs,
[data-theme="jackpot"] .jp-buddha__throne {
  opacity: 1;
}

[data-theme="jackpot"] .jp-buddha__lotus-back {
  transform-box: view-box;
  transform-origin: 50% 87%;
}

[data-theme="jackpot"] .jp-buddha__lotus-front {
  opacity: 1;
}

[data-theme="jackpot"] .jp-buddha__petal-left,
[data-theme="jackpot"] .jp-buddha__petal-right,
[data-theme="jackpot"] .jp-buddha__petal-center {
  transform-box: fill-box;
  transform-origin: 50% 92%;
}

/* ------------------------------------------------------------
   Synchronized periodic motion

   32 seconds × 80% = 25.60 seconds stillness.
   32 seconds × 20% =  6.40 seconds movement.

   All animation clocks originate at mount and use the same
   duration. Phase differences live inside the keyframes.
   ------------------------------------------------------------ */

[data-theme="jackpot"] .jp-buddha__breath {
  animation:
    jp-buddha-breathe
    var(--jp-buddha-cycle)
    ease-in-out
    infinite;
}

[data-theme="jackpot"] .jp-buddha__head {
  animation:
    jp-buddha-head
    var(--jp-buddha-cycle)
    ease-in-out
    infinite;
}

[data-theme="jackpot"] .jp-buddha__hands {
  animation:
    jp-buddha-mudra
    var(--jp-buddha-cycle)
    ease-in-out
    infinite;
}

[data-theme="jackpot"] .jp-buddha__rays {
  animation:
    jp-buddha-rays
    var(--jp-buddha-cycle)
    ease-in-out
    infinite;
}

[data-theme="jackpot"] .jp-buddha__halo-light {
  animation:
    jp-buddha-halo-sweep
    var(--jp-buddha-cycle)
    ease-in-out
    infinite;
}

[data-theme="jackpot"] .jp-buddha__stars {
  animation:
    jp-buddha-stars
    var(--jp-buddha-cycle)
    ease-in-out
    infinite;
}

[data-theme="jackpot"] .jp-buddha__petal-left {
  animation:
    jp-buddha-lotus-left
    var(--jp-buddha-cycle)
    ease-in-out
    infinite;
}

[data-theme="jackpot"] .jp-buddha__petal-right {
  animation:
    jp-buddha-lotus-right
    var(--jp-buddha-cycle)
    ease-in-out
    infinite;
}

[data-theme="jackpot"] .jp-buddha__petal-center {
  animation:
    jp-buddha-lotus-center
    var(--jp-buddha-cycle)
    ease-in-out
    infinite;
}

/* ------------------------------------------------------------
   Reading-surface treatment

   Only this outer reading surface is translucent.
   Never apply opacity to the reading element itself, because
   doing so would also reduce foreground text opacity.
   ------------------------------------------------------------ */

[data-theme="jackpot"] .jp-reading-surface {
  position: relative;

  min-width: 0;
  min-height: 0;

  background-color: var(--jp-thread-glass);
  background-image: none;

  color: var(--foreground);

  opacity: 1;

  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}

[data-theme="jackpot"]
  .jp-buddha-main
  > .jp-reading-surface {
  display: flex;
  flex: 1 1 0%;
  flex-direction: column;

  min-width: 0;
  min-height: 0;

  overflow: hidden;
}

/*
 * Use this class on otherwise opaque structural wrappers
 * inside the thread. It belongs on layout elements only,
 * never on code cards, tool results, or diff containers.
 */

[data-theme="jackpot"] .jp-thread-transparent {
  background-color: transparent;
  background-image: none;
}

/*
 * Body copy remains fully opaque.
 * These selectors do not modify Prism token colors,
 * inline-code backgrounds, or semantic diff colors.
 */

[data-theme="jackpot"]
  .jp-reading-surface
  .jp-message-body {
  color: var(--foreground);

  opacity: 1;

  text-shadow: none;
}

/* ------------------------------------------------------------
   Sidebar and header
   ------------------------------------------------------------ */

[data-theme="jackpot"] .jp-sidebar-frame {
  position: relative;

  background-color: var(--jp-sidebar-glass);

  background-image:
    linear-gradient(
      90deg,
      rgb(118 39 95 / 7%) 0%,
      transparent 16%,
      transparent 84%,
      rgb(118 39 95 / 6%) 100%
    );

  color: var(--sidebar-foreground);

  border-inline-end: 1px solid #a86b38;

  box-shadow:
    inset -2px 0 0 rgb(255 222 133 / 8%),
    4px 0 15px rgb(8 2 15 / 20%);

  opacity: 1;
}

[data-theme="jackpot"] .jp-chrome {
  background-color: var(--jp-header-glass);

  background-image:
    linear-gradient(
      180deg,
      rgb(100 35 78 / 30%) 0%,
      rgb(49 19 55 / 18%) 52%,
      rgb(37 16 46 / 10%) 100%
    );

  opacity: 1;
}

/* ------------------------------------------------------------
   Fully opaque functional surfaces
   ------------------------------------------------------------ */

[data-theme="jackpot"] .jp-card-surface {
  background-color: var(--jp-solid-reading-card);
  background-image: none;

  color: var(--card-foreground);

  opacity: 1;
}

[data-theme="jackpot"] .jp-tool-surface {
  background-color: var(--jp-solid-reading-card);
  background-image: none;

  color: var(--card-foreground);

  border-color: var(--border);

  opacity: 1;
}

[data-theme="jackpot"] .jp-code-surface {
  background-color: var(--jp-solid-code);
  background-image: none;

  color: var(--card-foreground);

  opacity: 1;
}

/*
 * Standard markdown fenced code blocks also remain opaque,
 * even when no dedicated jp-code-surface class is attached.
 *
 * Do not target pre code span or .token here: Prism must
 * retain its independent syntax colors.
 */

[data-theme="jackpot"] .jp-reading-surface pre {
  background-color: var(--jp-solid-code);

  opacity: 1;
}

[data-theme="jackpot"] .jp-diff-surface {
  background-color: var(--jp-solid-code);
  background-image: none;

  opacity: 1;
}

[data-theme="jackpot"] .jp-diff-inserted,
[data-theme="jackpot"]
  .jp-reading-surface
  pre.jp-diff-inserted {
  background-color: var(--jp-diff-added-background);
  background-image: none;

  color: var(--code-inserted);

  opacity: 1;
}

[data-theme="jackpot"] .jp-diff-deleted,
[data-theme="jackpot"]
  .jp-reading-surface
  pre.jp-diff-deleted {
  background-color: var(--jp-diff-removed-background);
  background-image: none;

  color: var(--code-deleted);

  opacity: 1;
}

[data-theme="jackpot"] .jp-composer-surface {
  position: relative;

  background-color: var(--jp-solid-composer);
  background-image: none;

  color: var(--card-foreground);

  border: 1px solid var(--input);
  border-radius: var(--radius);

  opacity: 1;

  box-shadow:
    inset 0 1px 0 rgb(255 239 181 / 5%),
    0 4px 12px rgb(10 2 16 / 18%);
}

[data-theme="jackpot"]
  .jp-composer-surface:focus-within {
  border-color: var(--ring);

  box-shadow:
    0 0 0 2px rgb(255 220 131 / 19%),
    0 4px 12px rgb(10 2 16 / 18%);
}

[data-theme="jackpot"] .jp-popover-surface {
  background-color: var(--jp-solid-popover);
  background-image: none;

  color: var(--popover-foreground);

  opacity: 1;
}

/* ============================================================
   BUDDHA KEYFRAMES
   ============================================================ */

/*
 * 25.60s — movement begins.
 * 28.48s — inhalation reaches its peak.
 * 31.68s — exhalation finishes.
 */

@keyframes jp-buddha-breathe {
  0%,
  80% {
    transform:
      translateY(0)
      scale(1, 1);
  }

  89% {
    transform:
      translateY(-3px)
      scale(1.009, 1.018);
  }

  92% {
    transform:
      translateY(-2.5px)
      scale(1.008, 1.015);
  }

  99%,
  100% {
    transform:
      translateY(0)
      scale(1, 1);
  }
}

/*
 * The head lifts slightly with the breath.
 * No blinking or expression changes.
 */

@keyframes jp-buddha-head {
  0%,
  81% {
    transform:
      translateY(0)
      rotate(0deg);
  }

  89% {
    transform:
      translateY(-2.5px)
      rotate(-0.45deg);
  }

  94% {
    transform:
      translateY(-1px)
      rotate(-0.15deg);
  }

  99%,
  100% {
    transform:
      translateY(0)
      rotate(0deg);
  }
}

/*
 * Hands lift together in the meditation gesture.
 * The upper arms remain visually joined to the shoulders.
 */

@keyframes jp-buddha-mudra {
  0%,
  82% {
    transform:
      translateY(0)
      scale(1);
  }

  89% {
    transform:
      translateY(-7px)
      scale(1.006);
  }

  92% {
    transform:
      translateY(-7px)
      scale(1.006);
  }

  98%,
  100% {
    transform:
      translateY(0)
      scale(1);
  }
}

/* Halo rays brighten without flashing. */

@keyframes jp-buddha-rays {
  0%,
  80% {
    opacity: 0.76;
  }

  88% {
    opacity: 0.97;
  }

  92% {
    opacity: 0.92;
  }

  100% {
    opacity: 0.76;
  }
}

/*
 * Moving arcs of light inside the fixed halo.
 * Reset rotation while invisible to avoid a visible jump.
 */

@keyframes jp-buddha-halo-sweep {
  0%,
  80% {
    opacity: 0.13;
    transform: rotate(0deg);
  }

  84% {
    opacity: 0.29;
    transform: rotate(8deg);
  }

  90% {
    opacity: 0.68;
    transform: rotate(43deg);
  }

  96% {
    opacity: 0.18;
    transform: rotate(77deg);
  }

  98% {
    opacity: 0;
    transform: rotate(86deg);
  }

  98.1% {
    opacity: 0;
    transform: rotate(0deg);
  }

  100% {
    opacity: 0.13;
    transform: rotate(0deg);
  }
}

/* Restrained stationary stars, not twinkling particles. */

@keyframes jp-buddha-stars {
  0%,
  83% {
    opacity: 0.62;
  }

  90% {
    opacity: 0.88;
  }

  98%,
  100% {
    opacity: 0.62;
  }
}

/* Lotus petals gently unfold and settle. */

@keyframes jp-buddha-lotus-left {
  0%,
  83% {
    transform: rotate(0deg);
  }

  91% {
    transform: rotate(-2.2deg);
  }

  99%,
  100% {
    transform: rotate(0deg);
  }
}

@keyframes jp-buddha-lotus-right {
  0%,
  83% {
    transform: rotate(0deg);
  }

  91% {
    transform: rotate(2.2deg);
  }

  99%,
  100% {
    transform: rotate(0deg);
  }
}

@keyframes jp-buddha-lotus-center {
  0%,
  83% {
    transform: scaleY(1);
  }

  91% {
    transform: scaleY(1.025);
  }

  99%,
  100% {
    transform: scaleY(1);
  }
}

/* ============================================================
   RESPONSIVE ART DIRECTION
   ============================================================ */

/*
 * Wider displays: preserve the complete seated silhouette,
 * allowing a small crop at the outer halo and throne edges.
 */

@media (min-aspect-ratio: 16/9) {
  [data-theme="jackpot"] .jp-buddha__art {
    height: 110vh;
  }
}

@supports (height: 1cqh) {
  @media (min-aspect-ratio: 16/9) {
    [data-theme="jackpot"] .jp-buddha__art {
      height: max(110cqmin, 83cqh);
    }
  }
}

/*
 * Small portrait screens intentionally crop the outermost
 * rays and lotus petals rather than reducing the figure
 * until it resembles an icon.
 */

@media (max-width: 640px) {
  [data-theme="jackpot"] {
    --jp-buddha-opacity: 0.61;
    --jp-thread-glass: rgb(25 14 39 / 82%);
    --jp-sidebar-glass: rgb(33 16 47 / 94%);
  }

  [data-theme="jackpot"] .jp-buddha__art {
    height: max(116vw, 86vh);
  }
}

@supports (height: 1cqh) {
  @media (max-width: 640px) {
    [data-theme="jackpot"] .jp-buddha__art {
      height: max(116cqmin, 86cqh);
    }
  }
}

/* ============================================================
   REDUCED MOTION — FULLY STATIC ARTWORK
   ============================================================ */

@media (prefers-reduced-motion: reduce) {
  [data-theme="jackpot"] .jp-buddha__breath,
  [data-theme="jackpot"] .jp-buddha__head,
  [data-theme="jackpot"] .jp-buddha__hands,
  [data-theme="jackpot"] .jp-buddha__rays,
  [data-theme="jackpot"] .jp-buddha__halo-light,
  [data-theme="jackpot"] .jp-buddha__stars,
  [data-theme="jackpot"] .jp-buddha__petal-left,
  [data-theme="jackpot"] .jp-buddha__petal-right,
  [data-theme="jackpot"] .jp-buddha__petal-center {
    animation: none;
    transition: none;
  }

  [data-theme="jackpot"] .jp-buddha__breath,
  [data-theme="jackpot"] .jp-buddha__head,
  [data-theme="jackpot"] .jp-buddha__hands,
  [data-theme="jackpot"] .jp-buddha__halo-light,
  [data-theme="jackpot"] .jp-buddha__petal-left,
  [data-theme="jackpot"] .jp-buddha__petal-right,
  [data-theme="jackpot"] .jp-buddha__petal-center {
    transform: none;
  }

  [data-theme="jackpot"] .jp-buddha__rays {
    opacity: 0.76;
  }

  [data-theme="jackpot"] .jp-buddha__halo-light {
    opacity: 0.13;
  }

  [data-theme="jackpot"] .jp-buddha__stars {
    opacity: 0.62;
  }
}

/* ============================================================
   HIGH CONTRAST — RESTORE OPAQUE READING AREAS
   ============================================================ */

@media (prefers-contrast: more) {
  [data-theme="jackpot"] {
    --jp-buddha-opacity: 0.38;

    --jp-thread-glass: #190e27;
    --jp-sidebar-glass: #21102f;
    --jp-header-glass: #25102e;
  }

  [data-theme="jackpot"] .jp-reading-surface,
  [data-theme="jackpot"] .jp-sidebar-frame,
  [data-theme="jackpot"] .jp-chrome {
    background-image: none;
  }
}

/* ============================================================
   FORCED COLORS — REMOVE DECORATION ENTIRELY
   ============================================================ */

@media (forced-colors: active) {
  [data-theme="jackpot"] .jp-buddha {
    display: none;
  }

  [data-theme="jackpot"] .jp-buddha-shell,
  [data-theme="jackpot"] .jp-buddha-layout,
  [data-theme="jackpot"] .jp-buddha-main,
  [data-theme="jackpot"] .jp-reading-surface,
  [data-theme="jackpot"] .jp-sidebar-frame,
  [data-theme="jackpot"] .jp-chrome,
  [data-theme="jackpot"] .jp-card-surface,
  [data-theme="jackpot"] .jp-tool-surface,
  [data-theme="jackpot"] .jp-code-surface,
  [data-theme="jackpot"] .jp-reading-surface pre,
  [data-theme="jackpot"] .jp-composer-surface,
  [data-theme="jackpot"] .jp-popover-surface,
  [data-theme="jackpot"] .jp-diff-surface {
    background: Canvas;
    color: CanvasText;

    box-shadow: none;
  }

  [data-theme="jackpot"] .jp-diff-inserted {
    background: Canvas;
    color: CanvasText;

    border-inline-start: 3px solid CanvasText;
  }

  [data-theme="jackpot"] .jp-diff-deleted {
    background: Canvas;
    color: CanvasText;

    border-inline-start: 3px dashed CanvasText;
  }
}

/* Avoid showing an unstyled decorative SVG outside Jackpot. */

html:not([data-theme="jackpot"]) .jp-buddha {
  display: none;
}
```

---

# 3. `web.tsx` integration

Mount the Buddha **once, inside `VelvetBackdrop`, as a sibling of the entire application layout**. Do not mount it in the thread viewport, the message list, or a component keyed by session ID. That keeps the 32-second animation clock running independently of messages, streaming updates, and session changes.

Because I don't have your actual `web.tsx` component signatures, the following is a drop-in layout wrapper using React-node slots. It preserves your existing sidebar, header, thread, and composer implementations and their props rather than assuming new APIs.

Add this alongside your existing `web.tsx` components:

```tsx
import type { ReactNode } from "react";
import { VelvetBackdrop } from "./components/jackpot/Jackpot";
import { ScreenBuddha } from "./components/jackpot/ScreenBuddha";

type JackpotWebLayoutProps = {
  sidebar: ReactNode;
  header: ReactNode;
  thread: ReactNode;
  composer: ReactNode;
};

export function JackpotWebLayout({
  sidebar,
  header,
  thread,
  composer,
}: JackpotWebLayoutProps) {
  return (
    <VelvetBackdrop className="h-full min-h-0 w-full">
      <div className="jp-buddha-shell">
        <ScreenBuddha />

        <div className="jp-buddha-layout">
          <div className="jp-sidebar-frame flex min-h-0 shrink-0">
            {sidebar}
          </div>

          <main className="jp-buddha-main">
            <div className="jp-chrome shrink-0">
              {header}
            </div>

            <div className="jp-reading-surface">
              <div className="jp-thread-transparent flex min-h-0 flex-1 flex-col">
                {thread}
              </div>

              <div className="shrink-0 px-3 pb-3 pt-2 sm:px-4 sm:pb-4">
                <div className="jp-composer-surface">
                  {composer}
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </VelvetBackdrop>
  );
}
```

Pass your existing four rendered elements into the corresponding slots in the Jackpot branch of your theme layout. If your existing thread component already contains its composer, pass `null` for the composer slot and keep the existing composer inside the thread.

**Three important integration details:**

- Remove `bg-background` from structural wrappers *between* `.jp-reading-surface` and the message list, or add `jp-thread-transparent` to those wrappers. An opaque nested viewport will otherwise hide the Buddha again.
- Keep `jp-card-surface`, `jp-tool-surface`, `jp-code-surface`, and the diff classes on their respective functional surfaces. Do not make these transparent.
- Do not apply `opacity` to the sidebar, reading surface, or application layout. Only the SVG itself uses element opacity; reading areas use background-color alpha.

## Final visual tuning

These three custom properties control virtually the entire effect without changing the component:

| Setting | Default | Effect |
|---|---|---|
| `--jp-buddha-opacity` | `0.68` | Prominence of the gilded figure |
| `--jp-buddha-cycle` | `32s` | Time between movement sequences |
| `--jp-thread-glass` | `rgb(25 14 39 / 80%)` | Reading surface darkness |

I'd start with these defaults. The intended result is a monumental golden statue behind the conversation, visible enough to immediately identify the theme, with an occasional movement that makes the entire velvet backdrop feel alive without competing with the user's reading.