You're right. The screenshot shows a fundamentally different composition from the reference. We built a **watermark behind a chat application**, whereas image3 is a **full-color animated celestial jackpot poster with an interface underneath it**.

I'm changing both the rendering approach and the layout.

**Most importantly, we should use the actual artwork you supplied.** Rather than attempting to approximate another dozen illustrated characters with simplified SVG paths, this implementation uses your `image3.png` as a sprite atlas. Inline SVG clipping paths isolate the individual figures, which are then independently animated over a newly constructed golden sky.

That preserves the actual expressions, costumes, tigers, dragons, and painted colors in your reference. The clipping contours below are hand-authored against the supplied 756 × 1344 reference; they may need minor edge adjustments when rendered against your original file.

## Files

```text
public/
└── jackpot/
    └── image3.png

src/
├── components/
│   └── jackpot/
│       ├── Pantheon.tsx
│       └── shared.ts
├── themes/
│   └── jackpot.css
└── web.tsx
```

**Copy the original, unmodified image3.png to `public/jackpot/image3.png`.** Do not crop it first. The component uses the original poster coordinates.

No additional npm packages, image-processing libraries, canvas, timers, or animation frameworks are required.

---

# A. New layout — artwork above, chat docked below

The new composition:

```text
┌────────────────────────────────────────────────────────────┐
│ ✨ FIREWORKS       WINGED GOLD TITLE          FIREWORKS ✨ │
│                                                            │
│    GOLD DRAGON          GOLD BUDDHA          GOLD DRAGON   │
│                       🪷 PINK LOTUS                        │
│          JESUS                            GOLDEN FIGURE    │
│   LION        SAGES    LAUGHING BUDAI      SAGES    LION   │
│                                                            │
│  BAMBOO       TIGER       🪷 LOTUS       TIGER       CAT   │
│     GOLD TOAD     COINS / INGOTS             GOLD TOAD     │
╞════════════════════════════════════════════════════════════╡
│                ✦ EXISTING CHROME HEADER ✦                 │
├──────────────┬─────────────────────────────────────────────┤
│ Sessions     │ Conversation                                │
│              │ Tool results                                │
│              │ Code blocks                                 │
│              │                                             │
│              │ Composer                         [777]      │
└──────────────┴─────────────────────────────────────────────┘
```

The sidebar also belongs in the bottom dock. This is important: a full-height sidebar would truncate the left dragon, lion, and tiger.

The artwork receives approximately **56% of the available desktop height**. The chat receives the remaining 44%, with a minimum usable height. On mobile, the proportions adapt.

## `web.tsx`

Replace the previous `JackpotWebLayout` implementation with this one. This retains the same four-slot API from the preceding implementation.

```tsx
import type { ReactNode } from "react";
import { Pantheon } from "./components/jackpot/Pantheon";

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
    <div className="jp-stage">
      <div className="jp-stage__hero">
        <Pantheon />
      </div>

      <div
        className="jp-stage__marquee"
        aria-hidden="true"
      />

      <div className="jp-dock">
        <div className="jp-dock__header jp-chrome">
          {header}
        </div>

        <div className="jp-dock__workspace">
          <div className="jp-dock__sidebar jp-sidebar-frame">
            {sidebar}
          </div>

          <main className="jp-dock__main">
            <div className="jp-dock__thread jp-reading-surface">
              {thread}
            </div>

            {composer != null && (
              <div className="jp-dock__composer">
                <div className="jp-composer-surface">
                  {composer}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
```

Remove the following from the Jackpot layout:

- `ScreenBuddha`
- The former `jp-buddha-shell` wrappers
- The full-screen `VelvetBackdrop`
- The oversized standalone `DragonDivider` above the thread

Keep the individual marquee, winged banner, slot counter, and composer components you already have.

## Layout CSS

Append to `jackpot.css`.

```css
/* ============================================================
   JACKPOT V3 — CELESTIAL STAGE AND BOTTOM CHAT DOCK
   ============================================================ */

[data-theme="jackpot"] {
  --jp-stage-height: 56%;
  --jp-dock-min-height: 19rem;

  --jp-stage-purple: #41143e;
  --jp-stage-wine: #6c2046;
  --jp-stage-gold: #ffda71;
  --jp-stage-cream: #fff0bf;
  --jp-stage-pink: #f79bb8;
  --jp-stage-orange: #ffad49;

  /* Undo the previous glass treatment. */
  --jp-thread-glass: #190e27;
  --jp-sidebar-glass: #21102f;
  --jp-header-glass: #301337;
}

[data-theme="jackpot"] .jp-stage {
  position: relative;
  isolation: isolate;

  display: grid;

  grid-template-rows:
    minmax(
      0,
      min(
        var(--jp-stage-height),
        calc(100% - var(--jp-dock-min-height) - 12px)
      )
    )
    12px
    minmax(0, 1fr);

  width: 100%;
  height: 100%;

  min-width: 0;
  min-height: 0;

  overflow: hidden;

  background: #190e27;
  color: var(--foreground);
}

[data-theme="jackpot"] .jp-stage__hero {
  position: relative;
  isolation: isolate;

  min-width: 0;
  min-height: 0;

  overflow: hidden;
  overflow: clip;

  background-color: #8c5961;

  background-image:
    radial-gradient(
      ellipse at 50% 41%,
      #fffbd7 0%,
      #ffedb5 22%,
      #f5c591 44%,
      #be8491 68%,
      #6a3c68 100%
    );
}

[data-theme="jackpot"] .jp-stage__marquee {
  position: relative;
  z-index: 4;

  box-sizing: border-box;

  height: 12px;

  border-top: 2px solid #ffe38d;
  border-bottom: 2px solid #b66b28;

  background-color: #9d1b2e;

  background-image:
    radial-gradient(
      circle at 50% 50%,
      #fffef0 0,
      #fff1a5 2px,
      #ffbd45 3px,
      transparent 4px
    ),
    linear-gradient(
      180deg,
      #de5541,
      #8e152a
    );

  background-size:
    17px 8px,
    100% 100%;

  background-repeat:
    repeat-x,
    no-repeat;

  box-shadow:
    0 -2px 8px rgb(255 186 69 / 50%),
    0 2px 8px rgb(14 2 22 / 45%);

  pointer-events: none;
}

[data-theme="jackpot"] .jp-dock {
  position: relative;
  z-index: 2;

  display: grid;
  grid-template-rows: auto minmax(0, 1fr);

  min-width: 0;
  min-height: 0;

  overflow: hidden;

  background: #190e27;
}

[data-theme="jackpot"] .jp-dock__header {
  position: relative;
  z-index: 3;

  min-width: 0;

  background:
    linear-gradient(
      180deg,
      #511c48 0%,
      #351337 56%,
      #29102f 100%
    );

  border-bottom: 1px solid #a9673c;

  box-shadow:
    inset 0 1px 0 rgb(255 224 149 / 12%),
    0 3px 12px rgb(9 1 16 / 22%);
}

[data-theme="jackpot"] .jp-dock__workspace {
  display: flex;

  min-width: 0;
  min-height: 0;

  overflow: hidden;
}

[data-theme="jackpot"] .jp-dock__sidebar {
  position: relative;

  display: flex;
  flex-direction: column;
  flex: 0 0 auto;

  min-width: 0;
  min-height: 0;

  max-width: min(24rem, 34vw);

  overflow: auto;

  background-color: #21102f;

  background-image:
    linear-gradient(
      90deg,
      rgb(130 42 102 / 9%),
      transparent 25%
    );

  border-right: 1px solid #9b604b;
}

[data-theme="jackpot"] .jp-dock__main {
  display: flex;
  flex-direction: column;
  flex: 1 1 0%;

  min-width: 0;
  min-height: 0;

  overflow: hidden;

  background: #190e27;
}

[data-theme="jackpot"] .jp-dock__thread {
  display: flex;
  flex-direction: column;
  flex: 1 1 0%;

  min-width: 0;
  min-height: 0;

  overflow: auto;
  overscroll-behavior: contain;

  background: #190e27;

  color: #fff4df;

  opacity: 1;

  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}

[data-theme="jackpot"] .jp-dock__thread > * {
  min-width: 0;
  min-height: 0;
}

[data-theme="jackpot"] .jp-dock__composer {
  flex: 0 0 auto;

  min-width: 0;

  padding:
    0.5rem
    clamp(0.625rem, 2vw, 1.5rem)
    max(0.75rem, env(safe-area-inset-bottom));

  background:
    linear-gradient(
      180deg,
      #190e27 0%,
      #24102e 100%
    );

  border-top: 1px solid #59314d;
}

/* No decorative artwork behind conversation content. */

[data-theme="jackpot"] .jp-dock .jp-reading-surface {
  background: #190e27;
  color: #fff4df;
  opacity: 1;
}

[data-theme="jackpot"] .jp-dock .jp-card-surface,
[data-theme="jackpot"] .jp-dock .jp-tool-surface,
[data-theme="jackpot"] .jp-dock .jp-code-surface,
[data-theme="jackpot"] .jp-dock .jp-diff-surface,
[data-theme="jackpot"] .jp-dock .jp-composer-surface {
  background-color: #291637;
  background-image: none;
  opacity: 1;
}

[data-theme="jackpot"] .jp-dock pre {
  background-color: #291637;
  opacity: 1;
}

[data-theme="jackpot"] .jp-dock .jp-diff-inserted {
  background-color: #14372f;
  color: #79e9ae;
}

[data-theme="jackpot"] .jp-dock .jp-diff-deleted {
  background-color: #442032;
  color: #ff91a2;
}

/* Keep the existing header ornament compact in the dock. */

[data-theme="jackpot"] .jp-dock .jp-banner__wing {
  flex-basis: 4.5rem;
  max-height: 3rem;
}

[data-theme="jackpot"] .jp-dock .jp-banner__title {
  font-size: clamp(0.875rem, 1.3vw, 1.2rem);
}

/* Taller displays can dedicate more room to the artwork. */

@media (min-height: 1000px) {
  [data-theme="jackpot"] .jp-stage {
    --jp-stage-height: 58%;
    --jp-dock-min-height: 24rem;
  }
}

@media (max-height: 720px) {
  [data-theme="jackpot"] .jp-stage {
    --jp-stage-height: 48%;
    --jp-dock-min-height: 17rem;
  }
}

@media (max-width: 640px) {
  [data-theme="jackpot"] .jp-stage {
    --jp-stage-height: 43%;
    --jp-dock-min-height: 20rem;
  }

  [data-theme="jackpot"] .jp-dock__sidebar {
    max-width: 36vw;
  }

  [data-theme="jackpot"] .jp-dock__composer {
    padding-inline: 0.5rem;
  }
}

@media (max-height: 480px) {
  [data-theme="jackpot"] .jp-stage {
    --jp-stage-height: 33%;
    --jp-dock-min-height: 12rem;
  }
}
```

---

# B. `Pantheon.tsx` — the complete animated assembly

This uses a different technique from our previous Buddha.

Each character has:

- An independent SVG clipping path.
- An independent floating animation.
- Its own negative phase offset.
- Its own movement period and amplitude.
- The original colors and painted details from the uploaded artwork.

The sky, sunburst, fireworks, cloud banks, falling coins, red envelopes, and side curtains are procedurally constructed SVG.

**File:** `src/components/jackpot/Pantheon.tsx`

```tsx
import * as React from "react";
import { jpClass, useJackpotId } from "./shared";

export type PantheonProps = {
  className?: string;
  artworkSrc?: string;
  showTitle?: boolean;
};

type MotionStyle = React.CSSProperties & {
  [key: `--ph-${string}`]: string | number;
};

type Figure = {
  name: string;
  path: string;
  period: number;
  phase: number;
  lift: number;
  sway: number;
  rotation: number;
  x?: number;
  y?: number;
};

type SceneIds = {
  artwork: string;
  sky: string;
  sunlight: string;
  cloud: string;
  cloudShadow: string;
  coin: string;
  coinEdge: string;
  curtain: string;
  red: string;
  sparkle: string;
};

const FIGURES: Record<string, Figure> = {
  title: {
    name: "title",
    period: 6.8,
    phase: 1.1,
    lift: 4,
    sway: 1,
    rotation: 0.25,
    path: `
      M130 51
      Q154 68 170 79
      Q179 71 201 69
      L553 63
      Q577 63 588 80
      L625 49
      L620 78
      L638 72
      L624 105
      L637 101
      Q621 137 584 147
      L572 140
      Q571 155 549 159
      L203 160
      Q181 163 166 149
      Q134 142 116 111
      L128 115
      L113 82
      L132 92
      Z
    `,
  },

  buddha: {
    name: "buddha",
    period: 5.6,
    phase: 2.3,
    lift: 9,
    sway: 2.5,
    rotation: 0.7,
    path: `
      M372 173
      Q380 169 388 177
      Q395 183 396 194
      L397 208
      Q395 219 392 223
      L403 227
      Q417 230 421 245
      L424 272
      L424 289
      Q440 296 443 310
      Q445 317 438 324
      L450 323
      Q445 340 427 346
      Q404 356 378 354
      Q349 356 327 346
      Q311 340 305 324
      L319 325
      Q310 315 316 302
      Q319 296 331 291
      L330 272
      L332 250
      Q335 230 350 227
      L362 222
      Q357 214 358 202
      L359 191
      Q361 180 372 173
      Z
    `,
  },

  jesus: {
    name: "jesus",
    period: 6.3,
    phase: 0.8,
    lift: 8,
    sway: 4,
    rotation: 1.1,
    path: `
      M230 222
      Q247 218 255 233
      Q260 243 260 254
      Q266 264 261 275
      L275 283
      Q283 290 285 302
      L292 326
      L299 338
      L310 341
      L317 348
      L317 354
      L311 355
      L313 361
      Q305 364 297 359
      L283 353
      L277 347
      L274 379
      L266 393
      L246 414
      L212 420
      L196 407
      L200 375
      L204 348
      L195 348
      Q181 349 176 337
      Q173 323 181 306
      L182 297
      L178 285
      L180 271
      L184 266
      L189 270
      L192 280
      L198 275
      L201 279
      L198 296
      L209 279
      L212 267
      Q206 245 216 232
      Q220 224 230 222
      Z
    `,
  },

  goldenFigure: {
    name: "golden-figure",
    period: 5.9,
    phase: 4.1,
    lift: 9,
    sway: 4.2,
    rotation: 1.2,
    path: `
      M504 209
      Q524 208 532 225
      Q539 238 536 251
      L544 266
      L542 279
      L548 294
      L555 287
      L562 278
      L573 271
      L580 272
      L579 279
      L574 286
      L564 292
      L554 309
      L546 322
      L543 344
      L551 370
      L547 383
      L533 396
      L477 396
      L466 383
      L469 361
      L474 341
      L466 320
      L453 302
      L440 294
      L432 283
      L432 276
      L440 276
      L454 283
      L467 293
      L476 296
      L479 273
      L477 257
      Q473 240 480 226
      Q487 211 504 209
      Z
    `,
  },

  budai: {
    name: "budai",
    period: 4.7,
    phase: 1.7,
    lift: 10,
    sway: 3.7,
    rotation: 1.3,
    path: `
      M376 352
      Q399 350 404 366
      L405 382
      Q411 387 408 397
      L429 403
      L443 411
      L452 405
      L466 397
      L476 394
      L480 400
      L477 408
      L468 416
      L454 420
      L445 427
      L441 447
      L449 461
      Q456 464 457 478
      L451 490
      L468 484
      L461 503
      L471 503
      Q463 520 447 524
      L442 533
      Q422 543 402 540
      Q378 548 350 540
      Q328 543 310 532
      L307 524
      Q293 517 286 503
      L296 504
      L287 485
      L303 490
      Q297 478 305 465
      L316 448
      L312 430
      L297 420
      L284 416
      L276 407
      L276 400
      L282 396
      L291 400
      L305 408
      L315 413
      L332 404
      L348 399
      L349 388
      Q343 383 350 374
      Q353 353 376 352
      Z
    `,
  },

  sageLeft: {
    name: "sage-left",
    period: 7.3,
    phase: 2.6,
    lift: 6,
    sway: 3,
    rotation: 1,
    path: `
      M255 345
      Q266 344 270 356
      L270 366
      L277 372
      L285 381
      L289 397
      L295 410
      L286 420
      L271 425
      L245 425
      L231 417
      L234 401
      L233 386
      L241 373
      L245 362
      Q246 350 255 345
      Z
    `,
  },

  sageCenter: {
    name: "sage-center",
    period: 6.9,
    phase: 5.2,
    lift: 6,
    sway: 2.5,
    rotation: 0.8,
    path: `
      M450 328
      Q461 326 465 338
      L465 351
      L474 354
      L485 359
      L494 363
      L509 370
      L506 378
      L489 380
      L479 376
      L477 394
      L463 400
      L436 396
      L432 386
      L423 383
      L410 376
      L408 368
      L420 366
      L432 365
      L439 355
      L441 342
      Q441 332 450 328
      Z
    `,
  },

  sageRight: {
    name: "sage-right",
    period: 7.7,
    phase: 1.4,
    lift: 7,
    sway: 3.5,
    rotation: 1.1,
    path: `
      M657 282
      Q670 281 675 297
      L675 310
      L680 321
      L694 332
      L698 348
      L695 367
      L688 383
      L650 384
      L633 376
      L626 362
      L621 348
      L619 334
      L625 326
      L633 329
      L640 320
      L644 307
      L645 294
      Q648 283 657 282
      Z
    `,
  },

  lionLeft: {
    name: "lion-left",
    period: 3.9,
    phase: 2.8,
    lift: 11,
    sway: 5,
    rotation: 2.6,
    path: `
      M92 287
      L103 278
      L115 281
      L123 290
      L135 290
      L143 295
      L151 304
      L157 314
      L157 328
      L164 340
      L158 349
      L167 358
      L163 369
      L157 375
      L155 390
      L148 398
      L151 414
      L148 428
      L155 436
      L148 448
      L146 462
      L136 477
      L122 480
      L113 475
      L110 463
      L107 450
      L98 455
      L92 469
      L80 479
      L69 477
      L64 467
      L65 452
      L56 442
      L48 440
      L39 435
      L34 420
      L22 417
      L19 406
      L23 393
      L15 385
      L17 375
      L24 367
      L31 374
      L40 379
      L50 372
      L55 357
      L67 347
      L61 330
      L57 318
      L60 302
      L72 295
      L80 294
      Z
    `,
  },

  lionRight: {
    name: "lion-right",
    period: 4.2,
    phase: 0.4,
    lift: 10,
    sway: 4.5,
    rotation: 2.2,
    path: `
      M561 306
      L572 310
      L579 315
      L590 312
      L603 316
      L611 325
      L615 338
      L611 350
      L615 360
      L622 374
      L626 390
      L624 403
      L628 413
      L621 427
      L624 441
      L618 453
      L611 466
      L600 475
      L587 473
      L582 464
      L583 450
      L573 456
      L569 467
      L556 471
      L545 466
      L541 451
      L545 442
      L541 427
      L544 411
      L536 400
      L526 393
      L520 382
      L522 371
      L527 361
      L524 349
      L522 337
      L527 325
      L539 320
      L550 322
      L554 313
      Z
    `,
  },

  tigerLeft: {
    name: "tiger-left",
    period: 4.9,
    phase: 3.4,
    lift: 6,
    sway: 4,
    rotation: 1.3,
    path: `
      M176 397
      L185 400
      Q197 393 211 398
      L222 396
      L229 403
      L230 416
      Q254 419 272 430
      L292 445
      L299 466
      L294 483
      L284 490
      L282 502
      L271 509
      L258 507
      L245 494
      L229 490
      L219 507
      L208 524
      L193 528
      L183 523
      L181 517
      L170 523
      L161 519
      L160 509
      L170 490
      L174 476
      L179 460
      L170 447
      L168 435
      L171 421
      L171 408
      Z
    `,
  },

  tigerRight: {
    name: "tiger-right",
    period: 5.1,
    phase: 0.2,
    lift: 6.5,
    sway: 3.5,
    rotation: 1.5,
    path: `
      M500 409
      L510 409
      L519 406
      L531 409
      L541 407
      L549 414
      L550 426
      L555 438
      L555 453
      L549 462
      L554 478
      L563 491
      L562 502
      L553 508
      L539 506
      L530 495
      L516 492
      L505 500
      L488 501
      L476 495
      L465 482
      L458 467
      L458 450
      L467 439
      L479 431
      L492 425
      Z
    `,
  },

  cat: {
    name: "cat",
    period: 4.3,
    phase: 2.1,
    lift: 8,
    sway: 3.2,
    rotation: 2,
    path: `
      M620 371
      Q624 365 631 369
      L646 379
      Q665 374 682 379
      L697 367
      Q705 364 709 374
      L709 393
      L705 407
      L711 413
      L708 430
      L711 449
      L712 467
      L719 486
      L718 507
      L711 526
      L703 539
      L691 542
      L673 538
      L656 542
      L638 539
      L623 532
      L617 519
      L614 502
      L611 490
      L612 475
      L618 459
      L613 444
      L615 427
      L619 412
      L617 397
      Z
    `,
  },

  catPaw: {
    name: "cat-paw",
    period: 2.1,
    phase: 0.7,
    lift: 3,
    sway: 2,
    rotation: 7,
    path: `
      M709 404
      Q716 394 727 399
      Q740 403 737 416
      L736 437
      L734 459
      L728 473
      L718 481
      L707 474
      L705 453
      L708 433
      Z
    `,
  },

  toadLeft: {
    name: "toad-left",
    period: 4.5,
    phase: 1.8,
    lift: 6,
    sway: 3,
    rotation: 2,
    x: -14,
    y: -32,
    path: `
      M89 512
      Q101 501 114 507
      Q126 500 136 509
      L143 519
      L153 522
      Q164 529 158 538
      L147 545
      L149 555
      L141 566
      L145 576
      L139 588
      L127 594
      L113 591
      L101 598
      L87 595
      L80 588
      L67 593
      L56 586
      L52 575
      L45 564
      L47 551
      L53 542
      L63 534
      L75 522
      Z
    `,
  },

  toadRight: {
    name: "toad-right",
    period: 4.8,
    phase: 3.7,
    lift: 6,
    sway: 3,
    rotation: 2,
    x: 13,
    y: -32,
    path: `
      M625 508
      Q637 501 650 508
      Q665 501 678 513
      L691 521
      L703 533
      L712 543
      L717 558
      L710 570
      L706 584
      L696 591
      L681 589
      L670 597
      L653 593
      L639 599
      L625 594
      L614 585
      L608 573
      L612 561
      L606 550
      L598 541
      L597 531
      L607 523
      L616 520
      Z
    `,
  },

  bamboo: {
    name: "bamboo",
    period: 6.1,
    phase: 1.2,
    lift: 3,
    sway: 2,
    rotation: 1.8,
    x: -3,
    y: -12,
    path: `
      M3 420
      L18 423
      L22 410
      L32 429
      L42 416
      L46 429
      L60 420
      L57 435
      L72 434
      L62 447
      L47 455
      L58 460
      L56 475
      L46 481
      L49 498
      L53 510
      L63 521
      L65 539
      L60 553
      L43 560
      L26 558
      L13 550
      L10 536
      L15 520
      L21 509
      L20 487
      L11 471
      L13 451
      Z
    `,
  },

  ingotLeft: {
    name: "ingot-left",
    period: 3.8,
    phase: 0.9,
    lift: 5,
    sway: 2,
    rotation: 2.6,
    path: `
      M219 506
      Q230 511 239 511
      Q253 496 266 510
      L286 505
      Q283 528 270 539
      L240 541
      Q226 534 219 506
      Z
    `,
  },

  ingotRight: {
    name: "ingot-right",
    period: 4.1,
    phase: 2.5,
    lift: 5,
    sway: 2,
    rotation: 2.6,
    path: `
      M470 507
      Q479 511 489 511
      Q502 496 516 510
      L536 506
      Q532 528 519 539
      L488 541
      Q475 535 470 507
      Z
    `,
  },
};

const DRAGONS = [
  {
    name: "dragon-left",
    path: `
      M26 270
      Q47 256 70 266
      Q82 260 75 249
      Q48 221 52 198
      L46 194
      L60 187
      L52 178
      L72 178
      L58 161
      L78 164
      L71 146
      L91 156
      L87 139
      L104 153
      L104 139
      L119 155
      L126 143
      L137 165
      L150 175
      L156 188
      L170 194
      L181 192
      L184 201
      L173 209
      L155 208
      L150 216
      L159 222
      L157 235
      L146 246
      L135 241
      L124 228
      L113 221
      Q102 226 114 242
      L133 264
      L143 268
      L147 252
      L159 245
      L169 250
      L175 263
      L166 267
      L162 278
      L152 283
      L145 296
      L131 303
      L117 298
      L101 288
      L84 292
      L65 294
      L48 285
      L26 289
      Z
    `,
    headPath: `
      M45 194
      L59 184
      L51 175
      L72 178
      L57 159
      L78 164
      L70 145
      L91 156
      L86 138
      L104 153
      L103 137
      L119 155
      L126 142
      L138 165
      L151 175
      L156 188
      L170 194
      L182 191
      L185 201
      L173 210
      L155 208
      L150 216
      L159 222
      L157 235
      L146 246
      L135 241
      L124 228
      L113 221
      L92 218
      L67 209
      Z
    `,
    pivotX: 96,
    pivotY: 210,
    phase: 0.8,
    period: 5.1,
    direction: 1,
  },
  {
    name: "dragon-right",
    path: `
      M730 270
      Q709 256 686 266
      Q674 260 681 249
      Q708 221 704 198
      L710 194
      L696 187
      L704 178
      L684 178
      L698 161
      L678 164
      L685 146
      L665 156
      L669 139
      L652 153
      L652 139
      L637 155
      L630 143
      L619 165
      L606 175
      L600 188
      L586 194
      L575 192
      L572 201
      L583 209
      L601 208
      L606 216
      L597 222
      L599 235
      L610 246
      L621 241
      L632 228
      L643 221
      Q654 226 642 242
      L623 264
      L613 268
      L609 252
      L597 245
      L587 250
      L581 263
      L590 267
      L594 278
      L604 283
      L611 296
      L625 303
      L639 298
      L655 288
      L672 292
      L691 294
      L708 285
      L730 289
      Z
    `,
    headPath: `
      M711 194
      L697 184
      L705 175
      L684 178
      L699 159
      L678 164
      L686 145
      L665 156
      L670 138
      L652 153
      L653 137
      L637 155
      L630 142
      L618 165
      L605 175
      L600 188
      L586 194
      L574 191
      L571 201
      L583 210
      L601 208
      L606 216
      L597 222
      L599 235
      L610 246
      L621 241
      L632 228
      L643 221
      L664 218
      L689 209
      Z
    `,
    pivotX: 660,
    pivotY: 210,
    phase: 3.4,
    period: 5.7,
    direction: -1,
  },
] as const;

const CLOUDS = [
  { x: -240, y: 180, s: 1.55, t: 19, p: 6 },
  { x: -45, y: 233, s: 1.15, t: 21, p: 13 },
  { x: 94, y: 298, s: 0.83, t: 16, p: 4 },
  { x: 293, y: 270, s: 0.76, t: 24, p: 16 },
  { x: 452, y: 271, s: 0.92, t: 23, p: 9 },
  { x: 614, y: 218, s: 1.2, t: 20, p: 1 },
  { x: 774, y: 207, s: 1.5, t: 18, p: 11 },
  { x: -263, y: 373, s: 1.8, t: 24, p: 5 },
  { x: -72, y: 420, s: 1.1, t: 20, p: 7 },
  { x: 137, y: 415, s: 0.95, t: 17, p: 12 },
  { x: 353, y: 371, s: 1.03, t: 19, p: 14 },
  { x: 557, y: 446, s: 1.17, t: 23, p: 3 },
  { x: 771, y: 391, s: 1.4, t: 21, p: 15 },
  { x: -280, y: 522, s: 1.9, t: 22, p: 12 },
  { x: 13, y: 523, s: 1.4, t: 26, p: 19 },
  { x: 251, y: 511, s: 1.6, t: 23, p: 2 },
  { x: 526, y: 526, s: 1.5, t: 25, p: 16 },
  { x: 754, y: 534, s: 1.7, t: 18, p: 3 },
];

const FIREWORKS = [
  { x: -150, y: 128, r: 68, t: 4.7, p: 2.3 },
  { x: 49, y: 65, r: 53, t: 3.8, p: 0.6 },
  { x: 198, y: 42, r: 27, t: 4.9, p: 1.7 },
  { x: 553, y: 42, r: 32, t: 4.2, p: 3.1 },
  { x: 691, y: 72, r: 58, t: 4.5, p: 1.2 },
  { x: 895, y: 121, r: 73, t: 5.3, p: 3.9 },
  { x: -90, y: 301, r: 47, t: 4.6, p: 1.8 },
  { x: 846, y: 312, r: 47, t: 4.1, p: 2.7 },
];

const PARTICLE_COLORS = [
  "#ffcf48",
  "#ed4169",
  "#9c5dde",
  "#21bdb9",
  "#ff8753",
  "#fff3ad",
];

function motionStyle(
  period: number,
  phase: number,
  lift: number,
  sway: number,
  rotation: number,
): MotionStyle {
  return {
    "--ph-period": `${period}s`,
    "--ph-phase": `${-phase}s`,
    "--ph-lift": `${lift}px`,
    "--ph-sway": `${sway}px`,
    "--ph-rotate": `${rotation}deg`,
  };
}

function SceneDefinitions({
  ids,
  artworkSrc,
}: {
  ids: SceneIds;
  artworkSrc: string;
}) {
  return (
    <defs>
      <image
        id={ids.artwork}
        href={artworkSrc}
        x="0"
        y="0"
        width="756"
        height="1344"
        preserveAspectRatio="none"
      />

      <radialGradient
        id={ids.sky}
        cx="50%"
        cy="36%"
        r="73%"
      >
        <stop offset="0%" stopColor="#fffbd2" />
        <stop offset="23%" stopColor="#ffedb6" />
        <stop offset="47%" stopColor="#f4bf8c" />
        <stop offset="75%" stopColor="#c78387" />
        <stop offset="100%" stopColor="#68416c" />
      </radialGradient>

      <radialGradient id={ids.sunlight}>
        <stop
          offset="0%"
          stopColor="#fffef0"
          stopOpacity="1"
        />
        <stop
          offset="27%"
          stopColor="#fff0a5"
          stopOpacity="0.87"
        />
        <stop
          offset="63%"
          stopColor="#ffce63"
          stopOpacity="0.32"
        />
        <stop
          offset="100%"
          stopColor="#ffc354"
          stopOpacity="0"
        />
      </radialGradient>

      <linearGradient
        id={ids.cloud}
        x1="0%"
        y1="0%"
        x2="0%"
        y2="100%"
      >
        <stop offset="0%" stopColor="#fffdf1" />
        <stop offset="29%" stopColor="#fff0c5" />
        <stop offset="62%" stopColor="#f2cd9d" />
        <stop offset="100%" stopColor="#d78f85" />
      </linearGradient>

      <radialGradient
        id={ids.cloudShadow}
        cx="44%"
        cy="18%"
        r="79%"
      >
        <stop offset="0%" stopColor="#fff9d9" />
        <stop offset="65%" stopColor="#f0c196" />
        <stop offset="100%" stopColor="#c77d85" />
      </radialGradient>

      <linearGradient
        id={ids.coin}
        x1="0%"
        y1="0%"
        x2="80%"
        y2="100%"
      >
        <stop offset="0%" stopColor="#fff6a9" />
        <stop offset="26%" stopColor="#ffda59" />
        <stop offset="54%" stopColor="#d78b1b" />
        <stop offset="78%" stopColor="#ffce42" />
        <stop offset="100%" stopColor="#b36513" />
      </linearGradient>

      <linearGradient
        id={ids.coinEdge}
        x1="0%"
        y1="0%"
        x2="100%"
        y2="0%"
      >
        <stop offset="0%" stopColor="#8b3d10" />
        <stop offset="25%" stopColor="#ffc947" />
        <stop offset="50%" stopColor="#a95916" />
        <stop offset="78%" stopColor="#ffe172" />
        <stop offset="100%" stopColor="#8d4316" />
      </linearGradient>

      <linearGradient
        id={ids.curtain}
        x1="0%"
        y1="0%"
        x2="100%"
        y2="0%"
      >
        <stop offset="0%" stopColor="#270d33" />
        <stop offset="22%" stopColor="#652050" />
        <stop offset="41%" stopColor="#a43a69" />
        <stop offset="63%" stopColor="#571943" />
        <stop offset="85%" stopColor="#7c285c" />
        <stop offset="100%" stopColor="#2b0c32" />
      </linearGradient>

      <linearGradient
        id={ids.red}
        x1="0%"
        y1="0%"
        x2="100%"
        y2="100%"
      >
        <stop offset="0%" stopColor="#ff6550" />
        <stop offset="55%" stopColor="#d82732" />
        <stop offset="100%" stopColor="#8d1524" />
      </linearGradient>

      <path
        id={ids.sparkle}
        d="
          M0 -10
          Q1 -1 9 0
          Q1 1 0 10
          Q-1 1 -9 0
          Q-1 -1 0 -10
          Z
        "
      />

      {Object.values(FIGURES).map((figure) => (
        <clipPath
          key={figure.name}
          id={`${ids.artwork}-${figure.name}`}
          clipPathUnits="userSpaceOnUse"
        >
          <path d={figure.path} />
        </clipPath>
      ))}

      {DRAGONS.map((dragon) => (
        <React.Fragment key={dragon.name}>
          <clipPath
            id={`${ids.artwork}-${dragon.name}`}
            clipPathUnits="userSpaceOnUse"
          >
            <path d={dragon.path} />
          </clipPath>

          <clipPath
            id={`${ids.artwork}-${dragon.name}-head`}
            clipPathUnits="userSpaceOnUse"
          >
            <path d={dragon.headPath} />
          </clipPath>
        </React.Fragment>
      ))}
    </defs>
  );
}

function ArtworkFigure({
  figure,
  ids,
}: {
  figure: Figure;
  ids: SceneIds;
}) {
  return (
    <g
      transform={`translate(${figure.x ?? 0} ${figure.y ?? 0})`}
      data-figure={figure.name}
    >
      <g
        className={jpClass(
          "ph-float",
          `ph-${figure.name}`,
        )}
        style={motionStyle(
          figure.period,
          figure.phase,
          figure.lift,
          figure.sway,
          figure.rotation,
        )}
      >
        <g
          clipPath={`url(#${ids.artwork}-${figure.name})`}
        >
          <use href={`#${ids.artwork}`} />
        </g>
      </g>
    </g>
  );
}

function Halo({
  ids,
  x,
  y,
  radius,
  phase,
}: {
  ids: SceneIds;
  x: number;
  y: number;
  radius: number;
  phase: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g
        className="ph-halo"
        style={{
          animationDelay: `${-phase}s`,
        }}
      >
        <circle
          r={radius * 1.8}
          fill={`url(#${ids.sunlight})`}
        />

        <circle
          r={radius}
          fill="#fff3a1"
          fillOpacity="0.36"
          stroke="#fff8ce"
          strokeWidth="1.5"
        />

        <circle
          r={radius * 0.92}
          fill="none"
          stroke="#ffdd65"
          strokeWidth="1.2"
        />

        {Array.from({ length: 48 }, (_, index) => {
          const length =
            radius *
            (index % 3 === 0 ? 1.47 : 1.22);

          return (
            <path
              key={index}
              transform={`rotate(${index * 7.5})`}
              d={`
                M-0.8 ${-radius}
                L0 ${-length}
                L0.8 ${-radius}
                Z
              `}
              fill="#fff9c7"
              opacity={index % 3 === 0 ? 0.96 : 0.66}
            />
          );
        })}
      </g>
    </g>
  );
}

function Sunburst({
  ids,
}: {
  ids: SceneIds;
}) {
  return (
    <g transform="translate(378 143)">
      <circle
        r="373"
        fill={`url(#${ids.sunlight})`}
      />

      <g className="ph-sunburst">
        {Array.from({ length: 64 }, (_, index) => {
          const width =
            index % 4 === 0 ? 15 : 6;

          const length =
            index % 4 === 0
              ? 470
              : index % 2 === 0
                ? 360
                : 280;

          return (
            <path
              key={index}
              transform={`rotate(${index * 5.625})`}
              d={`
                M-1 0
                L${-width} ${-length}
                L${width} ${-length}
                L1 0
                Z
              `}
              fill="#fff7ce"
              opacity={
                index % 4 === 0
                  ? 0.42
                  : index % 2 === 0
                    ? 0.25
                    : 0.14
              }
            />
          );
        })}
      </g>

      <circle
        r="123"
        fill={`url(#${ids.sunlight})`}
      />
    </g>
  );
}

function Cloud({
  ids,
}: {
  ids: SceneIds;
}) {
  const lobes = [
    { x: 5, y: 18, r: 28 },
    { x: 37, y: 5, r: 36 },
    { x: 77, y: 0, r: 45 },
    { x: 116, y: 11, r: 36 },
    { x: 148, y: 17, r: 29 },
    { x: 178, y: 27, r: 23 },
  ];

  return (
    <g>
      <path
        d="
          M-25 33
          C-43 5 -13 -18 15 -7
          C19 -34 47 -46 65 -34
          C78 -63 114 -51 122 -27
          C145 -32 164 -11 163 1
          C194 -8 216 24 194 45
          Q165 63 124 54
          Q89 67 53 57
          Q13 69 -25 33
          Z
        "
        fill={`url(#${ids.cloud})`}
        stroke="#fff1be"
        strokeWidth="1.2"
      />

      {lobes.map((lobe, index) => (
        <ellipse
          key={index}
          cx={lobe.x}
          cy={lobe.y}
          rx={lobe.r}
          ry={lobe.r * 0.76}
          fill={`url(#${ids.cloudShadow})`}
          opacity="0.64"
        />
      ))}

      <g
        fill="none"
        stroke="#fff2ca"
        strokeWidth="1.7"
        strokeLinecap="round"
        opacity="0.8"
      >
        <path
          d="
            M-12 13
            Q0 -5 18 1
            Q29 -26 47 -19
            M54 -16
            Q73 -40 94 -28
            Q106 -21 109 -7
          "
        />

        <path
          d="
            M119 -10
            Q144 -8 145 10
            Q161 8 174 22
          "
        />
      </g>
    </g>
  );
}

function CloudBanks({
  ids,
}: {
  ids: SceneIds;
}) {
  return (
    <g className="ph-cloud-bank">
      {CLOUDS.map((cloud, index) => (
        <g
          key={index}
          transform={`
            translate(${cloud.x} ${cloud.y})
            scale(${cloud.s})
          `}
        >
          <g
            className="ph-cloud"
            style={motionStyle(
              cloud.t,
              cloud.p,
              6,
              13 + (index % 4) * 4,
              0,
            )}
          >
            <Cloud ids={ids} />
          </g>
        </g>
      ))}
    </g>
  );
}

function Dragon({
  ids,
  index,
}: {
  ids: SceneIds;
  index: 0 | 1;
}) {
  const dragon = DRAGONS[index];

  const style: MotionStyle = {
    ...motionStyle(
      dragon.period,
      dragon.phase,
      11,
      5,
      1.8,
    ),
    "--ph-dragon-direction": dragon.direction,
    "--ph-dragon-pivot-x": `${dragon.pivotX}px`,
    "--ph-dragon-pivot-y": `${dragon.pivotY}px`,
  };

  return (
    <g
      className="ph-float ph-dragon"
      data-figure={dragon.name}
      style={style}
    >
      <g className="ph-dragon__body">
        <g
          clipPath={`url(#${ids.artwork}-${dragon.name})`}
        >
          <use href={`#${ids.artwork}`} />
        </g>

        <g className="ph-dragon__head">
          <g
            clipPath={`url(#${ids.artwork}-${dragon.name}-head)`}
          >
            <use href={`#${ids.artwork}`} />
          </g>
        </g>

        <g
          transform={
            index === 1
              ? "translate(756 0) scale(-1 1)"
              : undefined
          }
        >
          <g
            className="ph-dragon__whisker"
            fill="none"
            stroke="#a95e17"
            strokeWidth="1.15"
            strokeLinecap="round"
          >
            <path
              d="
                M165 200
                C185 194 178 180 170 172
                C163 164 173 157 179 164
              "
            />

            <path
              d="
                M159 209
                C176 215 184 202 190 210
                Q194 217 185 218
              "
            />
          </g>

          <g
            fill="none"
            stroke="#ffe17d"
            strokeWidth="1.1"
            opacity="0.83"
          >
            <path
              d="
                M65 205
                Q53 230 80 250
                Q103 269 119 281
              "
            />

            <path
              d="
                M74 213
                Q72 232 91 247
              "
            />
          </g>
        </g>
      </g>
    </g>
  );
}

function Firework({
  x,
  y,
  radius,
  period,
  phase,
}: {
  x: number;
  y: number;
  radius: number;
  period: number;
  phase: number;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g
        className="ph-firework"
        style={motionStyle(
          period,
          phase,
          0,
          0,
          0,
        )}
      >
        {Array.from({ length: 32 }, (_, index) => {
          const length =
            radius *
            (0.68 + ((index * 13) % 31) / 100);

          return (
            <g
              key={index}
              transform={`rotate(${index * 11.25})`}
            >
              <path
                d={`
                  M0 -3
                  Q${index % 2 ? 3 : -3}
                    ${-length * 0.55}
                    ${index % 2 ? 5 : -5}
                    ${-length}
                `}
                fill="none"
                stroke={
                  index % 4 === 0
                    ? "#fff9d7"
                    : index % 3 === 0
                      ? "#ffad9a"
                      : "#ffdb77"
                }
                strokeWidth={
                  index % 4 === 0 ? 1.5 : 0.9
                }
                strokeLinecap="round"
              />

              <circle
                cx={index % 2 ? 5 : -5}
                cy={-length}
                r={index % 3 === 0 ? 1.5 : 0.8}
                fill="#fff6c2"
              />
            </g>
          );
        })}

        <circle
          r="5"
          fill="#fffbd0"
          opacity="0.89"
        />
      </g>
    </g>
  );
}

function GoldCoin({
  ids,
}: {
  ids: SceneIds;
}) {
  return (
    <g>
      <ellipse
        cy="2"
        rx="12"
        ry="8"
        fill={`url(#${ids.coinEdge})`}
        stroke="#984b11"
        strokeWidth="0.9"
      />

      <ellipse
        rx="12"
        ry="8"
        fill={`url(#${ids.coin})`}
        stroke="#ffe77d"
        strokeWidth="0.9"
      />

      <ellipse
        rx="9.3"
        ry="5.8"
        fill="none"
        stroke="#a95d15"
        strokeWidth="0.8"
      />

      <path
        d="
          M-4 -2
          H4
          M0 -4
          V4
          M-4 1
          H4
          M-3 3
          H3
        "
        fill="none"
        stroke="#a76218"
        strokeWidth="0.85"
        strokeLinecap="round"
      />

      <path
        d="M-8 -4 Q-1 -8 6 -5"
        fill="none"
        stroke="#fff4a6"
        strokeWidth="1"
      />
    </g>
  );
}

function RedEnvelope({
  ids,
}: {
  ids: SceneIds;
}) {
  return (
    <g>
      <rect
        x="-8"
        y="-13"
        width="16"
        height="26"
        rx="1.5"
        fill={`url(#${ids.red})`}
        stroke="#a52122"
        strokeWidth="0.9"
      />

      <path
        d="M-8 -13 L0 -4 L8 -13"
        fill="#e84732"
        stroke="#ffb74e"
        strokeWidth="0.8"
      />

      <circle
        cy="-4"
        r="2.5"
        fill={`url(#${ids.coin})`}
        stroke="#f9cd59"
        strokeWidth="0.5"
      />

      <path
        d="M-5 9 H5"
        stroke="#ffce5a"
        strokeWidth="0.8"
      />
    </g>
  );
}

function FallingGifts({
  ids,
}: {
  ids: SceneIds;
}) {
  return (
    <g className="ph-gifts">
      {Array.from({ length: 54 }, (_, index) => {
        const x = -235 + ((index * 173) % 1230);
        const period = 7.5 + ((index * 17) % 57) / 10;
        const phase = ((index * 31) % 90) / 10;
        const envelope = index % 7 === 0;
        const coin = index % 4 === 0 && !envelope;

        const scale =
          envelope || coin
            ? 0.75 + ((index * 7) % 5) / 10
            : 0.8 + ((index * 3) % 6) / 10;

        const style: MotionStyle = {
          "--ph-period": `${period}s`,
          "--ph-phase": `${-phase}s`,
          "--ph-drift": `${
            (index % 2 === 0 ? 1 : -1) *
            (16 + ((index * 13) % 36))
          }px`,
          "--ph-spin": `${
            index % 2 === 0 ? 320 : -290
          }deg`,
        };

        return (
          <g
            key={index}
            transform={`translate(${x} 0) scale(${scale})`}
          >
            <g
              className="ph-falling"
              style={style}
            >
              <g className="ph-tumbling">
                {envelope ? (
                  <RedEnvelope ids={ids} />
                ) : coin ? (
                  <GoldCoin ids={ids} />
                ) : (
                  <rect
                    x="-2.3"
                    y="-5"
                    width="4.6"
                    height="10"
                    rx="0.8"
                    fill={
                      PARTICLE_COLORS[
                        index % PARTICLE_COLORS.length
                      ]
                    }
                  />
                )}
              </g>
            </g>
          </g>
        );
      })}
    </g>
  );
}

function CoinBanks({
  ids,
}: {
  ids: SceneIds;
}) {
  const stacks = [
    { x: -146, y: 542, count: 11, scale: 1.3 },
    { x: -105, y: 548, count: 8, scale: 1.4 },
    { x: -63, y: 545, count: 13, scale: 1.2 },
    { x: -24, y: 552, count: 10, scale: 1.3 },
    { x: 8, y: 545, count: 8, scale: 1.1 },
    { x: 42, y: 552, count: 5, scale: 1.2 },
    { x: 88, y: 555, count: 4, scale: 1.25 },
    { x: 136, y: 559, count: 3, scale: 1.1 },
  ];

  return (
    <g className="ph-coin-banks">
      {[false, true].map((mirrored) => (
        <g
          key={String(mirrored)}
          transform={
            mirrored
              ? "translate(756 0) scale(-1 1)"
              : undefined
          }
        >
          {stacks.map((stack, stackIndex) => (
            <g
              key={stackIndex}
              transform={`
                translate(${stack.x} ${stack.y})
                scale(${stack.scale})
              `}
            >
              {Array.from(
                { length: stack.count },
                (_, coinIndex) => (
                  <g
                    key={coinIndex}
                    transform={`
                      translate(0 ${-coinIndex * 3.8})
                    `}
                  >
                    <GoldCoin ids={ids} />
                  </g>
                ),
              )}
            </g>
          ))}

          {Array.from({ length: 13 }, (_, index) => (
            <g
              key={index}
              transform={`
                translate(
                  ${-154 + index * 25}
                  ${543 + ((index * 7) % 17)}
                )
                rotate(${(index * 47) % 90})
                scale(${0.8 + (index % 3) * 0.22})
              `}
            >
              <GoldCoin ids={ids} />
            </g>
          ))}
        </g>
      ))}
    </g>
  );
}

function Stars({
  ids,
}: {
  ids: SceneIds;
}) {
  return (
    <g>
      {Array.from({ length: 52 }, (_, index) => {
        const x = -190 + ((index * 137) % 1120);
        const y = 12 + ((index * 73) % 517);
        const size = 0.25 + (index % 6) * 0.08;

        return (
          <g
            key={index}
            transform={`translate(${x} ${y}) scale(${size})`}
          >
            <use
              href={`#${ids.sparkle}`}
              className="ph-star"
              fill={
                index % 3 === 0
                  ? "#fff9df"
                  : "#ffea94"
              }
              style={{
                animationDuration: `${
                  2.1 + (index % 7) * 0.31
                }s`,
                animationDelay: `${
                  -((index * 13) % 35) / 10
                }s`,
              }}
            />
          </g>
        );
      })}
    </g>
  );
}

function SideCurtains({
  ids,
}: {
  ids: SceneIds;
}) {
  return (
    <g>
      {[false, true].map((mirrored) => (
        <g
          key={String(mirrored)}
          transform={
            mirrored
              ? "translate(756 0) scale(-1 1)"
              : undefined
          }
        >
          <path
            d="
              M-1800 -50
              H-118
              Q-132 100 -179 205
              Q-225 324 -122 571
              H-1800
              Z
            "
            fill={`url(#${ids.curtain})`}
          />

          {Array.from({ length: 10 }, (_, index) => {
            const x = -140 - index * 37;

            return (
              <path
                key={index}
                d={`
                  M${x} -30
                  Q${x - 19} 104 ${x - 63} 242
                  Q${x - 44} 399 ${x + 11} 578
                `}
                fill="none"
                stroke={
                  index % 2 === 0
                    ? "#a94372"
                    : "#351035"
                }
                strokeWidth="17"
                opacity="0.55"
              />
            );
          })}

          <path
            d="
              M-118 -30
              Q-130 109 -179 205
              Q-225 324 -122 571
            "
            fill="none"
            stroke="#e8ad56"
            strokeWidth="4"
          />

          <path
            d="
              M-127 -30
              Q-140 109 -188 205
              Q-234 324 -131 571
            "
            fill="none"
            stroke="#ffe49d"
            strokeWidth="1.5"
          />
        </g>
      ))}
    </g>
  );
}

export function Pantheon({
  className,
  artworkSrc = "/jackpot/image3.png",
  showTitle = true,
}: PantheonProps) {
  const ids: SceneIds = {
    artwork: useJackpotId("ph-artwork"),
    sky: useJackpotId("ph-sky"),
    sunlight: useJackpotId("ph-sunlight"),
    cloud: useJackpotId("ph-cloud"),
    cloudShadow: useJackpotId("ph-cloud-shadow"),
    coin: useJackpotId("ph-coin"),
    coinEdge: useJackpotId("ph-coin-edge"),
    curtain: useJackpotId("ph-curtain"),
    red: useJackpotId("ph-red"),
    sparkle: useJackpotId("ph-sparkle"),
  };

  return (
    <div
      className={jpClass("jp-pantheon", className)}
      aria-hidden="true"
    >
      <svg
        className="jp-pantheon__scene"
        viewBox="0 0 756 570"
        width="756"
        height="570"
        preserveAspectRatio="xMidYMid meet"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <SceneDefinitions
          ids={ids}
          artworkSrc={artworkSrc}
        />

        {/* Painted sky, extending beyond the central poster. */}

        <rect
          x="-1800"
          y="-800"
          width="4356"
          height="2200"
          fill={`url(#${ids.sky})`}
        />

        <SideCurtains ids={ids} />

        <Sunburst ids={ids} />

        {FIREWORKS.map((firework, index) => (
          <Firework
            key={index}
            x={firework.x}
            y={firework.y}
            radius={firework.r}
            period={firework.t}
            phase={firework.p}
          />
        ))}

        <CloudBanks ids={ids} />

        <Stars ids={ids} />

        <FallingGifts ids={ids} />

        {/* Golden dragons, one on either side of the crown. */}

        <Dragon ids={ids} index={0} />

        <Dragon ids={ids} index={1} />

        {/* Radiant painted halos. */}

        <Halo
          ids={ids}
          x={378}
          y={212}
          radius={48}
          phase={0.8}
        />

        <Halo
          ids={ids}
          x={235}
          y={252}
          radius={40}
          phase={2.4}
        />

        <Halo
          ids={ids}
          x={507}
          y={245}
          radius={39}
          phase={1.5}
        />

        {/* Three sages within the clouds. */}

        <ArtworkFigure
          ids={ids}
          figure={FIGURES.sageLeft}
        />

        <ArtworkFigure
          ids={ids}
          figure={FIGURES.sageCenter}
        />

        <ArtworkFigure
          ids={ids}
          figure={FIGURES.sageRight}
        />

        {/* Upper tier. */}

        <ArtworkFigure
          ids={ids}
          figure={FIGURES.jesus}
        />

        <ArtworkFigure
          ids={ids}
          figure={FIGURES.goldenFigure}
        />

        <ArtworkFigure
          ids={ids}
          figure={FIGURES.buddha}
        />

        {/* Lion dancers. */}

        <ArtworkFigure
          ids={ids}
          figure={FIGURES.lionLeft}
        />

        <ArtworkFigure
          ids={ids}
          figure={FIGURES.lionRight}
        />

        {/* Flanking tigers. */}

        <ArtworkFigure
          ids={ids}
          figure={FIGURES.tigerLeft}
        />

        <ArtworkFigure
          ids={ids}
          figure={FIGURES.tigerRight}
        />

        {/* Central laughing Budai and pink lotus. */}

        <ArtworkFigure
          ids={ids}
          figure={FIGURES.budai}
        />

        {/* Lucky cat and independently beckoning paw. */}

        <g
          className="ph-cat-composite"
          style={motionStyle(4.3, 2.1, 8, 3.2, 2)}
        >
          <g
            clipPath={`url(#${ids.artwork}-cat)`}
          >
            <use href={`#${ids.artwork}`} />
          </g>

          <g className="ph-cat-arm">
            <g
              clipPath={`url(#${ids.artwork}-cat-paw)`}
            >
              <use href={`#${ids.artwork}`} />
            </g>
          </g>
        </g>

        {/* Foreground treasure. */}

        <CoinBanks ids={ids} />

        <ArtworkFigure
          ids={ids}
          figure={FIGURES.bamboo}
        />

        <ArtworkFigure
          ids={ids}
          figure={FIGURES.toadLeft}
        />

        <ArtworkFigure
          ids={ids}
          figure={FIGURES.toadRight}
        />

        <ArtworkFigure
          ids={ids}
          figure={FIGURES.ingotLeft}
        />

        <ArtworkFigure
          ids={ids}
          figure={FIGURES.ingotRight}
        />

        {/* Original winged heading from the supplied poster. */}

        {showTitle && (
          <ArtworkFigure
            ids={ids}
            figure={FIGURES.title}
          />
        )}
      </svg>
    </div>
  );
}

export default Pantheon;
```

---

# C. Continuous-motion animation system

This replaces the old periodic movement philosophy entirely.

| Element | Motion | Period |
|---|---|---:|
| Seated Buddha | Floating, gentle lateral sway | 5.6s |
| Jesus | Floating and rocking | 6.3s |
| Golden figure | Floating and rocking | 5.9s |
| Budai | Larger joyful bob | 4.7s |
| Dragons | Floating, body flex, head movement | 5.1–5.7s |
| Lion costumes | Energetic bouncing | 3.9–4.2s |
| Tigers | Independent bobbing | 4.9–5.1s |
| Lucky cat | Floating and waving | 4.3s / 1.7s |
| Sages | Slow cloud-like drifting | 6.9–7.7s |
| Toads | Bouncing | 4.5–4.8s |
| Clouds | Horizontal drifting | 16–26s |
| Confetti | Continuous falling | 7.5–13.1s |
| Fireworks | Bloom and fade | 3.8–5.3s |
| Sunburst | Continuous rotation | 85s |

Negative animation delays mean the entire scene is **already alive on its first rendered frame**. No initial waiting period.

Append this after the layout CSS.

```css
/* ============================================================
   JACKPOT V3 — THE LIVING PANTHEON
   ============================================================ */

[data-theme="jackpot"] .jp-pantheon {
  position: absolute;
  isolation: isolate;

  inset: 0;

  display: grid;
  place-items: center;

  width: 100%;
  height: 100%;

  min-width: 0;
  min-height: 0;

  overflow: hidden;
  overflow: clip;

  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;

  contain: layout paint;

  background:
    radial-gradient(
      ellipse at 50% 33%,
      #fffbd8 0%,
      #ffdea0 43%,
      #a96580 80%,
      #472044 100%
    );
}

[data-theme="jackpot"] .jp-pantheon__scene {
  position: absolute;

  inset: 0;

  display: block;

  width: 100%;
  height: 100%;

  max-width: none;
  max-height: none;

  overflow: visible;

  pointer-events: none;
  user-select: none;

  shape-rendering: geometricPrecision;

  opacity: 1;
}

[data-theme="jackpot"] .jp-pantheon__scene image {
  image-rendering: auto;
}

/* ------------------------------------------------------------
   Independent character movement
   ------------------------------------------------------------ */

[data-theme="jackpot"] .ph-float,
[data-theme="jackpot"] .ph-cat-composite {
  transform-box: fill-box;
  transform-origin: 50% 56%;

  animation-name: ph-float;
  animation-duration: var(--ph-period, 5s);
  animation-delay: var(--ph-phase, 0s);
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  animation-fill-mode: both;
}

/*
 * SVG use elements reference the entire poster. Clipping does
 * not necessarily shrink the geometric transform bounding box.
 * Explicit view-box pivots keep rotations local to each figure.
 */

[data-theme="jackpot"] .ph-buddha {
  transform-box: view-box;
  transform-origin: 378px 268px;
}

[data-theme="jackpot"] .ph-jesus {
  transform-box: view-box;
  transform-origin: 235px 320px;
}

[data-theme="jackpot"] .ph-golden-figure {
  transform-box: view-box;
  transform-origin: 508px 310px;
}

[data-theme="jackpot"] .ph-budai {
  transform-box: view-box;
  transform-origin: 378px 455px;

  animation-name: ph-joyful-float;
}

[data-theme="jackpot"] .ph-title {
  transform-box: view-box;
  transform-origin: 378px 105px;

  animation-name: ph-title-float;
}

[data-theme="jackpot"] .ph-sage-left {
  transform-box: view-box;
  transform-origin: 260px 385px;
}

[data-theme="jackpot"] .ph-sage-center {
  transform-box: view-box;
  transform-origin: 451px 365px;
}

[data-theme="jackpot"] .ph-sage-right {
  transform-box: view-box;
  transform-origin: 661px 331px;
}

[data-theme="jackpot"] .ph-lion-left {
  transform-box: view-box;
  transform-origin: 94px 381px;

  animation-name: ph-lion-dance;
}

[data-theme="jackpot"] .ph-lion-right {
  transform-box: view-box;
  transform-origin: 572px 390px;

  animation-name: ph-lion-dance;
  animation-direction: reverse;
}

[data-theme="jackpot"] .ph-tiger-left {
  transform-box: view-box;
  transform-origin: 232px 459px;
}

[data-theme="jackpot"] .ph-tiger-right {
  transform-box: view-box;
  transform-origin: 514px 459px;

  animation-direction: reverse;
}

[data-theme="jackpot"] .ph-toad-left {
  transform-box: view-box;
  transform-origin: 101px 562px;

  animation-name: ph-toad-hop;
}

[data-theme="jackpot"] .ph-toad-right {
  transform-box: view-box;
  transform-origin: 656px 562px;

  animation-name: ph-toad-hop;
}

[data-theme="jackpot"] .ph-bamboo {
  transform-box: view-box;
  transform-origin: 34px 537px;

  animation-name: ph-bamboo-sway;
}

[data-theme="jackpot"] .ph-ingot-left {
  transform-box: view-box;
  transform-origin: 252px 522px;
}

[data-theme="jackpot"] .ph-ingot-right {
  transform-box: view-box;
  transform-origin: 502px 522px;
}

/* ------------------------------------------------------------
   Dragons
   ------------------------------------------------------------ */

[data-theme="jackpot"] .ph-dragon {
  transform-box: view-box;

  transform-origin:
    var(--ph-dragon-pivot-x)
    var(--ph-dragon-pivot-y);
}

[data-theme="jackpot"] .ph-dragon__body {
  transform-box: view-box;

  transform-origin:
    var(--ph-dragon-pivot-x)
    var(--ph-dragon-pivot-y);

  animation-name: ph-dragon-undulate;
  animation-duration: calc(var(--ph-period) * 0.82);
  animation-delay: var(--ph-phase);
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}

[data-theme="jackpot"] .ph-dragon__head {
  transform-box: view-box;

  transform-origin:
    var(--ph-dragon-pivot-x)
    var(--ph-dragon-pivot-y);

  animation-name: ph-dragon-nod;
  animation-duration: calc(var(--ph-period) * 0.63);
  animation-delay: var(--ph-phase);
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}

[data-theme="jackpot"] .ph-dragon__whisker {
  transform-box: fill-box;
  transform-origin: 0% 60%;

  animation-name: ph-dragon-whisker;
  animation-duration: 2.6s;
  animation-delay: var(--ph-phase);
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}

/* ------------------------------------------------------------
   Lucky cat
   ------------------------------------------------------------ */

[data-theme="jackpot"] .ph-cat-composite {
  transform-box: view-box;
  transform-origin: 668px 455px;
}

[data-theme="jackpot"] .ph-cat-arm {
  transform-box: view-box;
  transform-origin: 711px 466px;

  animation: ph-cat-wave 1.7s ease-in-out -0.5s infinite;
}

/* ------------------------------------------------------------
   Atmospheric movement
   ------------------------------------------------------------ */

[data-theme="jackpot"] .ph-sunburst {
  transform-box: fill-box;
  transform-origin: center;

  animation: ph-sun-turn 85s linear infinite;
}

[data-theme="jackpot"] .ph-halo {
  transform-box: fill-box;
  transform-origin: center;

  animation:
    ph-halo-breathe
    4.8s
    ease-in-out
    infinite;
}

[data-theme="jackpot"] .ph-cloud-bank {
  opacity: 0.96;
}

[data-theme="jackpot"] .ph-cloud {
  transform-box: fill-box;
  transform-origin: center;

  animation-name: ph-cloud-drift;
  animation-duration: var(--ph-period, 20s);
  animation-delay: var(--ph-phase, 0s);
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}

[data-theme="jackpot"] .ph-firework {
  transform-box: fill-box;
  transform-origin: center;

  animation-name: ph-firework-bloom;
  animation-duration: var(--ph-period, 4s);
  animation-delay: var(--ph-phase, 0s);
  animation-timing-function: ease-out;
  animation-iteration-count: infinite;
}

[data-theme="jackpot"] .ph-star {
  transform-box: fill-box;
  transform-origin: center;

  animation-name: ph-star-twinkle;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}

[data-theme="jackpot"] .ph-falling {
  animation-name: ph-fall;
  animation-duration: var(--ph-period, 9s);
  animation-delay: var(--ph-phase, 0s);
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  animation-fill-mode: both;
}

[data-theme="jackpot"] .ph-tumbling {
  transform-box: fill-box;
  transform-origin: center;

  animation-name: ph-tumble;
  animation-duration: calc(var(--ph-period, 9s) * 0.42);
  animation-delay: var(--ph-phase, 0s);
  animation-timing-function: linear;
  animation-iteration-count: infinite;
}

/* ============================================================
   CONTINUOUS KEYFRAMES
   ============================================================ */

/*
 * A closed elliptical path with independent horizontal and
 * vertical phases. No stationary intervals.
 */

@keyframes ph-float {
  0% {
    transform:
      translate(0, 0)
      rotate(0deg);
  }

  25% {
    transform:
      translate(
        var(--ph-sway),
        calc(var(--ph-lift) * -0.64)
      )
      rotate(var(--ph-rotate));
  }

  50% {
    transform:
      translate(
        0,
        calc(var(--ph-lift) * -1)
      )
      rotate(0deg);
  }

  75% {
    transform:
      translate(
        calc(var(--ph-sway) * -1),
        calc(var(--ph-lift) * -0.36)
      )
      rotate(calc(var(--ph-rotate) * -1));
  }

  100% {
    transform:
      translate(0, 0)
      rotate(0deg);
  }
}

/* A more expansive, cheerful movement for Budai. */

@keyframes ph-joyful-float {
  0% {
    transform:
      translate(0, 0)
      rotate(-0.6deg)
      scale(1);
  }

  24% {
    transform:
      translate(
        var(--ph-sway),
        calc(var(--ph-lift) * -0.65)
      )
      rotate(0.8deg)
      scale(1.012, 1.019);
  }

  48% {
    transform:
      translate(
        0,
        calc(var(--ph-lift) * -1)
      )
      rotate(0deg)
      scale(1.018);
  }

  72% {
    transform:
      translate(
        calc(var(--ph-sway) * -1),
        calc(var(--ph-lift) * -0.5)
      )
      rotate(-1.1deg)
      scale(1.009, 1.014);
  }

  100% {
    transform:
      translate(0, 0)
      rotate(-0.6deg)
      scale(1);
  }
}

/* Gold title gently rises and settles. */

@keyframes ph-title-float {
  0%,
  100% {
    transform:
      translateY(0)
      scale(1);
  }

  50% {
    transform:
      translateY(-4px)
      scale(1.012);
  }
}

/* The lion dancers have a second smaller bounce in each cycle. */

@keyframes ph-lion-dance {
  0% {
    transform:
      translate(0, 0)
      rotate(-1.8deg)
      scale(1, 1);
  }

  23% {
    transform:
      translate(
        var(--ph-sway),
        calc(var(--ph-lift) * -1)
      )
      rotate(2.4deg)
      scale(1.018, 1.03);
  }

  49% {
    transform:
      translate(0, -2px)
      rotate(0deg)
      scale(1.01, 0.99);
  }

  73% {
    transform:
      translate(
        calc(var(--ph-sway) * -1),
        calc(var(--ph-lift) * -0.72)
      )
      rotate(-2.3deg)
      scale(1.012, 1.024);
  }

  100% {
    transform:
      translate(0, 0)
      rotate(-1.8deg)
      scale(1, 1);
  }
}

@keyframes ph-toad-hop {
  0%,
  100% {
    transform:
      translateY(0)
      rotate(-0.8deg)
      scale(1.01, 0.99);
  }

  27% {
    transform:
      translate(2px, -4px)
      rotate(1deg)
      scale(1, 1.03);
  }

  52% {
    transform:
      translate(0, -7px)
      rotate(0deg)
      scale(1.012);
  }

  76% {
    transform:
      translate(-2px, -4px)
      rotate(-1deg)
      scale(1.01, 1.02);
  }
}

@keyframes ph-bamboo-sway {
  0%,
  100% {
    transform: rotate(-1.5deg);
  }

  50% {
    transform: rotate(2.1deg);
  }
}

/* ------------------------------------------------------------
   Dragon motion
   ------------------------------------------------------------ */

@keyframes ph-dragon-undulate {
  0%,
  100% {
    transform:
      skewX(-1deg)
      scale(1, 1);
  }

  25% {
    transform:
      skewX(1.9deg)
      scale(1.024, 0.986);
  }

  50% {
    transform:
      skewX(0.4deg)
      scale(0.993, 1.035);
  }

  75% {
    transform:
      skewX(-2deg)
      scale(1.018, 1.012);
  }
}

@keyframes ph-dragon-nod {
  0%,
  100% {
    transform:
      translateY(0)
      rotate(0deg);
  }

  33% {
    transform:
      translateY(-1.8px)
      rotate(
        calc(
          var(--ph-dragon-direction, 1) * -1.6deg
        )
      );
  }

  68% {
    transform:
      translateY(1px)
      rotate(
        calc(
          var(--ph-dragon-direction, 1) * 1.2deg
        )
      );
  }
}

@keyframes ph-dragon-whisker {
  0%,
  100% {
    transform:
      rotate(-5deg)
      scaleX(0.96);
  }

  50% {
    transform:
      rotate(6deg)
      scaleX(1.07);
  }
}

@keyframes ph-cat-wave {
  0%,
  100% {
    transform: rotate(0deg);
  }

  25% {
    transform: rotate(-8deg);
  }

  50% {
    transform: rotate(3deg);
  }

  75% {
    transform: rotate(-6deg);
  }
}

/* ------------------------------------------------------------
   Living sky
   ------------------------------------------------------------ */

@keyframes ph-sun-turn {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

@keyframes ph-halo-breathe {
  0%,
  100% {
    opacity: 0.79;
    transform: scale(0.97);
  }

  50% {
    opacity: 1;
    transform: scale(1.065);
  }
}

@keyframes ph-cloud-drift {
  0%,
  100% {
    transform:
      translate(
        calc(var(--ph-sway) * -1),
        0
      );
  }

  25% {
    transform:
      translate(
        0,
        calc(var(--ph-lift) * -1)
      );
  }

  50% {
    transform:
      translate(var(--ph-sway), 0);
  }

  75% {
    transform:
      translate(
        0,
        var(--ph-lift)
      );
  }
}

@keyframes ph-firework-bloom {
  0% {
    transform:
      scale(0.16)
      rotate(-8deg);

    opacity: 0.04;
  }

  18% {
    transform:
      scale(0.52)
      rotate(-4deg);

    opacity: 0.8;
  }

  44% {
    transform:
      scale(0.96)
      rotate(2deg);

    opacity: 0.97;
  }

  72% {
    transform:
      scale(1.16)
      rotate(5deg);

    opacity: 0.53;
  }

  100% {
    transform:
      scale(1.32)
      rotate(8deg);

    opacity: 0;
  }
}

@keyframes ph-star-twinkle {
  0%,
  100% {
    opacity: 0.38;

    transform:
      scale(0.72)
      rotate(-7deg);
  }

  50% {
    opacity: 1;

    transform:
      scale(1.18)
      rotate(7deg);
  }
}

/*
 * Falling particles travel beyond both scene boundaries.
 * A half-sine-like lateral drift avoids straight conveyor belts.
 */

@keyframes ph-fall {
  0% {
    transform: translate(0, -48px);
    opacity: 0;
  }

  9% {
    opacity: 0.9;
  }

  25% {
    transform:
      translate(
        var(--ph-drift),
        119px
      );
  }

  50% {
    transform:
      translate(0, 310px);
  }

  75% {
    transform:
      translate(
        calc(var(--ph-drift) * -1),
        511px
      );
  }

  90% {
    opacity: 0.86;
  }

  100% {
    transform: translate(0, 790px);
    opacity: 0;
  }
}

@keyframes ph-tumble {
  0% {
    transform:
      rotate(0deg)
      scaleX(1);
  }

  25% {
    transform:
      rotate(calc(var(--ph-spin) * 0.25))
      scaleX(0.38);
  }

  50% {
    transform:
      rotate(calc(var(--ph-spin) * 0.5))
      scaleX(1);
  }

  75% {
    transform:
      rotate(calc(var(--ph-spin) * 0.75))
      scaleX(0.43);
  }

  100% {
    transform:
      rotate(var(--ph-spin))
      scaleX(1);
  }
}

/* ============================================================
   ACCESSIBILITY
   ============================================================ */

@media (prefers-reduced-motion: reduce) {
  [data-theme="jackpot"] .jp-pantheon *,
  [data-theme="jackpot"] .jp-pantheon *::before,
  [data-theme="jackpot"] .jp-pantheon *::after {
    animation: none !important;
    transition: none !important;
  }

  [data-theme="jackpot"] .ph-float,
  [data-theme="jackpot"] .ph-cat-composite,
  [data-theme="jackpot"] .ph-cat-arm,
  [data-theme="jackpot"] .ph-dragon__body,
  [data-theme="jackpot"] .ph-dragon__head,
  [data-theme="jackpot"] .ph-dragon__whisker,
  [data-theme="jackpot"] .ph-cloud,
  [data-theme="jackpot"] .ph-sunburst,
  [data-theme="jackpot"] .ph-halo {
    transform: none;
  }

  [data-theme="jackpot"] .ph-firework {
    transform: scale(0.92);
    opacity: 0.82;
  }

  [data-theme="jackpot"] .ph-star {
    opacity: 0.78;
  }

  /*
   * Hide falling particles rather than leaving all particles
   * stacked at their zero-coordinate starting position.
   */

  [data-theme="jackpot"] .ph-gifts {
    display: none;
  }
}

@media (forced-colors: active) {
  [data-theme="jackpot"] .jp-stage {
    display: flex;
    flex-direction: column;

    background: Canvas;
    color: CanvasText;
  }

  [data-theme="jackpot"] .jp-stage__hero,
  [data-theme="jackpot"] .jp-stage__marquee,
  [data-theme="jackpot"] .jp-pantheon {
    display: none;
  }

  [data-theme="jackpot"] .jp-dock {
    flex: 1 1 auto;
  }

  [data-theme="jackpot"] .jp-dock,
  [data-theme="jackpot"] .jp-dock__header,
  [data-theme="jackpot"] .jp-dock__sidebar,
  [data-theme="jackpot"] .jp-dock__main,
  [data-theme="jackpot"] .jp-dock__thread,
  [data-theme="jackpot"] .jp-dock__composer,
  [data-theme="jackpot"] .jp-dock .jp-reading-surface,
  [data-theme="jackpot"] .jp-dock .jp-tool-surface,
  [data-theme="jackpot"] .jp-dock .jp-card-surface,
  [data-theme="jackpot"] .jp-dock .jp-code-surface,
  [data-theme="jackpot"] .jp-dock .jp-composer-surface,
  [data-theme="jackpot"] .jp-dock pre {
    background: Canvas;
    color: CanvasText;
    box-shadow: none;
  }

  [data-theme="jackpot"] .jp-dock .jp-diff-inserted {
    background: Canvas;
    color: CanvasText;
    border-inline-start: 3px solid CanvasText;
  }

  [data-theme="jackpot"] .jp-dock .jp-diff-deleted {
    background: Canvas;
    color: CanvasText;
    border-inline-start: 3px dashed CanvasText;
  }
}

html:not([data-theme="jackpot"]) .jp-pantheon {
  display: none;
}
```

---

## Important implementation notes

### 1. The source image is essential

The component deliberately references:

```text
/jackpot/image3.png
```

That is how we retain the exact visual identities from the poster rather than producing generic approximations. Open that URL directly in your browser to confirm that the asset is being served.

If you're deploying the application beneath a URL prefix, pass the appropriate path through the component's `artworkSrc` prop.

### 2. This is animated cutout artwork, not skeletal animation

The individual figures float independently. The cat's paw moves separately, and the dragons receive body deformation and separate head movement.

Because the source is a flattened poster rather than layered artwork, hidden anatomy cannot be recovered automatically. The hand-authored masks can also retain small amounts of surrounding artwork, particularly where the original figures overlap. I have not rendered these masks against your local asset, so I would treat contour refinement as the first visual QA pass.

### 3. Keep the hero completely opaque

Do **not** reintroduce any of these on the Pantheon or its containing element:

```css
opacity: 0.15;
filter: brightness(0.5);
backdrop-filter: blur(8px);
background: rgb(25 14 39 / 80%);
```

The poster should have full color and brightness. Its separation from the chat eliminates the readability problem entirely.

### 4. Tuning the art-to-chat ratio

This is now a single CSS variable:

| Desired presentation | `--jp-stage-height` |
|---|---:|
| Balanced application | `48%` |
| Recommended initial implementation | `56%` |
| Stronger poster emphasis | `62%` |
| Full spectacle | `68%` |

I would start at **56%**, with the original winged CROW-CLI title enabled. The resulting visual hierarchy should be unmistakable: **the animated pantheon is the attraction; the chat is the functional console beneath it.**