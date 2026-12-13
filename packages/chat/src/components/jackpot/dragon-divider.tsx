import * as React from "react";
import { jpClass, type JackpotDecorationProps } from "./shared";

export function DragonDivider({
  className,
}: JackpotDecorationProps) {
  return (
    <svg
      className={jpClass("jp-dragon", className)}
      viewBox="0 0 600 80"
      width="600"
      height="80"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {/* Left heraldic finial */}
      <g strokeWidth="1.5">
        <path d="M4 41 H48" />
        <path d="M17 36 H43" />
        <path d="M17 46 H43" />

        <path
          d="M9 35 L15 41 L9 47 L3 41 Z"
          fill="currentColor"
          stroke="none"
        />

        <path
          d="
            M46 41
            C36 39 33 30 41 29
            C47 28 50 34 45 36
            M46 41
            C36 43 33 52 41 53
            C47 54 50 48 45 46
          "
        />
      </g>

      {/* Upper contour of the dragon's body */}
      <path
        d="
          M112 28
          C132 21 143 29 147 42
          C152 58 167 62 183 52
          C202 39 208 15 232 13
          C257 10 269 29 281 43
          C297 62 313 63 330 48
          C348 32 361 15 384 18
          C405 20 416 39 431 47
          C452 59 470 48 484 34
          C500 18 516 17 532 28
          C543 35 549 37 558 32
        "
        strokeWidth="2.8"
      />

      {/* Lower contour */}
      <path
        d="
          M111 41
          C124 38 130 42 134 53
          C142 75 166 78 187 65
          C208 52 216 28 233 27
          C249 25 260 44 273 57
          C292 76 319 76 339 57
          C357 39 368 29 382 31
          C399 33 408 50 425 58
          C448 69 472 60 489 42
          C504 27 514 26 528 34
          C539 41 552 43 565 35
        "
        strokeWidth="2.2"
      />

      {/* Fine inner ridge */}
      <path
        d="
          M119 32
          C136 28 141 41 145 50
          C154 69 173 69 189 56
          C207 42 212 20 233 19
          C255 17 263 36 278 50
          C296 70 318 69 335 52
          C351 37 364 22 383 24
          C401 26 412 44 428 52
          C452 65 473 51 486 38
          C503 21 515 23 530 31
        "
        strokeWidth="0.95"
      />

      {/* Dorsal flame spines */}
      <g strokeWidth="1.5">
        <path d="M145 39 Q150 29 157 30 Q151 36 153 48" />
        <path d="M160 57 Q164 46 173 45 Q167 51 170 57" />
        <path d="M181 53 Q182 43 194 37 Q187 46 190 47" />

        <path d="M202 32 Q202 19 212 16 L210 24" />
        <path d="M218 17 Q222 6 232 5 L228 13" />
        <path d="M239 13 Q249 3 256 7 L250 16" />
        <path d="M259 21 Q271 13 277 19 L269 29" />
        <path d="M276 37 Q289 30 295 36 L283 45" />

        <path d="M299 57 Q305 45 316 44 L311 57" />
        <path d="M327 50 Q331 36 342 34 L336 43" />
        <path d="M349 31 Q352 17 363 15 L359 24" />
        <path d="M369 21 Q376 8 385 10 L380 18" />
        <path d="M391 20 Q402 12 410 18 L404 25" />
        <path d="M413 32 Q425 25 431 31 L422 41" />

        <path d="M441 51 Q450 40 458 43 L452 52" />
        <path d="M468 46 Q469 33 480 29 L477 40" />
        <path d="M489 30 Q493 17 503 15 L501 23" />
        <path d="M511 21 Q521 12 529 18 L523 23" />
      </g>

      {/* Engraved body scrollwork */}
      <g strokeWidth="1.3">
        <path
          d="
            M143 53
            C139 43 131 45 135 53
            C139 61 150 64 155 59
            C158 55 154 52 151 55
          "
        />

        <path
          d="
            M169 69
            C181 70 188 58 181 56
            C176 54 171 60 176 62
          "
        />

        <path
          d="
            M200 49
            C211 44 216 33 210 31
            C205 29 201 36 205 38
          "
        />

        <path
          d="
            M223 26
            C222 18 236 13 240 19
            C243 24 235 26 233 22
          "
        />

        <path
          d="
            M252 26
            C260 23 268 33 264 38
            C260 43 255 37 259 34
          "
        />

        <path
          d="
            M277 53
            C279 64 291 69 295 62
            C298 57 291 54 288 59
          "
        />

        <path
          d="
            M308 68
            C319 71 331 60 325 56
            C320 52 315 59 320 61
          "
        />

        <path
          d="
            M341 49
            C348 49 358 37 353 34
            C348 31 344 38 348 40
          "
        />

        <path
          d="
            M371 31
            C366 24 381 18 386 24
            C390 29 382 32 380 27
          "
        />

        <path
          d="
            M399 31
            C407 29 417 41 412 45
            C408 49 403 44 406 40
          "
        />

        <path
          d="
            M429 57
            C433 64 447 64 448 58
            C449 53 441 52 440 56
          "
        />

        <path
          d="
            M460 59
            C471 58 482 46 476 43
            C472 41 467 47 471 49
          "
        />

        <path
          d="
            M493 38
            C498 30 507 25 510 29
            C513 33 507 35 505 32
          "
        />
      </g>

      {/* Head silhouette */}
      <path
        d="
          M117 30
          C112 22 100 19 89 22
          L80 17
          L81 24
          C72 22 65 26 61 31
          L51 32
          C46 33 45 38 50 40
          L66 41
          L74 39
          L83 43
          L73 49
          L60 48
          C57 51 61 55 67 55
          L83 54
          L93 49
          L105 51
          L100 44
          L113 41
        "
        strokeWidth="2.5"
      />

      {/* Horns and mane */}
      <g strokeWidth="1.8">
        <path
          d="
            M88 23
            Q87 15 95 8
            Q94 15 100 16
            L110 5
            Q109 14 103 21
          "
        />

        <path
          d="
            M101 23
            Q117 18 122 8
            Q126 16 114 26
            L128 22
            L119 32
          "
        />

        <path
          d="
            M107 43
            L120 48
            L113 49
            L120 57
            L105 52
            Q108 61 97 64
            Q103 56 95 49
          "
        />

        <path
          d="
            M83 43
            Q92 37 97 40
            Q101 43 97 46
            Q93 48 91 44
          "
        />
      </g>

      {/* Face, eye, teeth, nostril */}
      <g strokeWidth="1.4">
        <path
          d="
            M69 31
            Q77 26 87 31
            Q81 36 73 33
            Z
          "
        />

        <circle
          cx="79"
          cy="31"
          r="1.9"
          fill="currentColor"
          stroke="none"
        />

        <path d="M68 28 Q77 23 87 28" />
        <path d="M54 35 Q58 32 60 36" />

        <path
          d="M64 41 L67 46 L70 41 M76 40 L79 45 L82 42"
          fill="currentColor"
        />

        <path d="M65 48 L69 45 L72 49" />

        <path
          d="
            M92 29
            C102 25 112 31 107 36
            C103 39 98 34 102 32
          "
        />
      </g>

      {/* Whiskers */}
      <g strokeWidth="1.15">
        <path
          d="
            M56 37
            C40 35 37 20 52 18
            C67 16 65 5 54 8
            C47 10 52 15 56 12
          "
        />

        <path
          d="
            M69 54
            C56 60 51 66 43 61
            C36 57 31 61 34 65
            C37 69 43 66 40 64
          "
        />

        <path
          d="
            M86 52
            C82 64 69 60 66 69
            C63 77 78 78 77 70
            C76 66 71 67 72 70
          "
        />
      </g>

      {/* Front claws */}
      <g strokeWidth="1.65">
        <path
          d="
            M153 65
            Q148 71 137 66
            L129 62
            L122 63
            M131 63 L126 58
            M132 65 L126 69
          "
        />

        <path
          d="
            M210 47
            Q220 53 220 61
            L228 66
            M220 61 L216 68
            M220 61 L229 59
          "
        />
      </g>

      {/* Flame tail */}
      <g strokeWidth="1.8">
        <path
          d="
            M552 34
            Q568 26 571 14
            Q577 23 569 31
            Q583 24 590 12
            Q590 28 574 36
            Q585 36 595 30
            Q589 43 570 43
            L557 38
          "
        />

        <path
          d="
            M561 36
            Q574 31 582 25
            M568 40
            Q578 40 585 36
          "
        />

        <path
          d="
            M546 40
            Q561 46 573 54
            Q559 54 550 48
            Q542 45 539 39
          "
        />
      </g>

      {/* Lower ornamental rule */}
      <g strokeWidth="1">
        <path d="M236 73 H271 M339 73 H405" />

        <path
          d="M231 69 L235 73 L231 77 L227 73 Z"
          fill="currentColor"
          stroke="none"
        />

        <path
          d="M410 69 L414 73 L410 77 L406 73 Z"
          fill="currentColor"
          stroke="none"
        />
      </g>
    </svg>
  );
}
