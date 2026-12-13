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
