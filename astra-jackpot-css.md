```css
d16c 0%,
        #ffe8a1 12%,
        #f3b842 24%,
        #ffdb73 36%,
        #fff1ba 43%,
        #fffef0 48%,
        #ffffff 50%,
        #fff9da 52%,
        #ffe491 57%,
        #eeb13c 68%,
        #ffdc7c 80%,
        #fff0ae 92%,
        #f8d16c 100%
      );

    background-size: 250% 100%;
    background-position: 100% 50%;
    background-repeat: no-repeat;

    -webkit-background-clip: text;
    background-clip: text;

    -webkit-text-fill-color: transparent;
    color: transparent;

    animation: jp-glitter 5.5s ease-in-out infinite;
  }
}

[data-theme="jackpot"] .jp-banner__title > span {
  color: inherit;
  -webkit-text-fill-color: inherit;
}

[data-theme="jackpot"] .jp-banner__wing--right {
  position: relative;
  z-index: 0;
}

/* ------------------------------------------------------------
   3. Gold-filigree dragon divider
   ------------------------------------------------------------ */

[data-theme="jackpot"] .jp-dragon {
  display: block;

  width: 100%;
  max-width: 37.5rem;
  height: auto;

  margin-inline: auto;

  overflow: visible;

  color: var(--jp-gold-bright);

  pointer-events: none;
  user-select: none;

  filter:
    drop-shadow(0 1px 0 #7c3a13)
    drop-shadow(0 2px 0 rgb(41 12 29 / 65%))
    drop-shadow(0 0 5px rgb(255 201 81 / 17%));

  shape-rendering: geometricPrecision;
}

/* Allow Tailwind text-color utilities to control the artwork. */

[data-theme="jackpot"] .jp-dragon[class*="text-"] {
  color: inherit;
}

[data-theme="jackpot"] .jp-dragon path,
[data-theme="jackpot"] .jp-dragon circle {
  pointer-events: none;
}

/* ------------------------------------------------------------
   4. Maneki-neko working indicator
   ------------------------------------------------------------ */

[data-theme="jackpot"] .jp-neko {
  display: block;
  flex: 0 0 auto;

  width: var(--jp-neko-size, 4rem);
  height: var(--jp-neko-size, 4rem);
  max-width: 100%;

  overflow: visible;

  pointer-events: none;
  user-select: none;

  filter:
    drop-shadow(0 2px 1px rgb(15 3 18 / 45%))
    drop-shadow(0 0 5px rgb(255 204 97 / 16%));

  shape-rendering: geometricPrecision;
}

[data-theme="jackpot"] .jp-neko__arm {
  transform-box: view-box;
  transform-origin: 73.4375% 57.8125%;

  animation-name: jp-neko-wave;
  animation-duration: 1.55s;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}

[data-theme="jackpot"] .jp-working {
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;

  min-width: 0;
  gap: 0.625rem;

  padding: 0.3rem 0.75rem 0.3rem 0.4rem;

  border: 1px solid rgb(255 211 106 / 38%);
  border-radius: 999px;

  background:
    linear-gradient(
      180deg,
      #462047 0%,
      #301635 100%
    );

  box-shadow:
    inset 0 1px 0 rgb(255 235 173 / 8%),
    0 2px 5px rgb(13 3 20 / 18%);

  color: var(--jp-gold-light);

  font-size: 0.8125rem;
  font-weight: 600;
  line-height: 1.4;

  vertical-align: middle;
}

[data-theme="jackpot"] .jp-working .jp-neko {
  --jp-neko-size: 2.625rem;
}

[data-theme="jackpot"] .jp-working > span {
  min-width: 0;

  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ------------------------------------------------------------
   5. Confetti burst and celebration rail
   ------------------------------------------------------------ */

[data-theme="jackpot"] .jp-celebration-rail {
  position: relative;
  isolation: isolate;

  display: block;

  width: 100%;
  height: var(--jp-celebration-height, 5.5rem);
  min-width: 0;

  overflow: hidden;
  overflow: clip;

  pointer-events: none;
  user-select: none;

  contain: paint;
}

[data-theme="jackpot"] .jp-confetti {
  position: absolute;
  z-index: 1;

  inset: 0;

  display: block;

  overflow: hidden;
  overflow: clip;

  pointer-events: none;
  user-select: none;

  animation-name: jp-confetti-lifetime;
  animation-duration: 1250ms;
  animation-timing-function: linear;
  animation-iteration-count: 1;
  animation-fill-mode: both;
}

[data-theme="jackpot"] .jp-confetti__piece {
  position: absolute;

  top: 72%;
  left: 50%;

  display: block;

  width: var(--jp-confetti-width, 6px);
  height: var(--jp-confetti-height, 9px);

  margin-top: calc(
    var(--jp-confetti-height, 9px) / -2
  );

  margin-left: calc(
    var(--jp-confetti-width, 6px) / -2
  );

  border-radius: 1px;

  background-color: var(
    --jp-confetti-color,
    var(--jp-gold-bright)
  );

  background-image:
    linear-gradient(
      135deg,
      rgb(255 255 255 / 42%) 0%,
      transparent 42%,
      rgb(62 16 53 / 15%) 100%
    );

  box-shadow:
    0 0 3px rgb(255 219 126 / 18%);

  opacity: 0;

  transform-origin: 50% 50%;

  pointer-events: none;
  user-select: none;

  animation-name: jp-confetti-fall;
  animation-duration: var(
    --jp-confetti-duration,
    1000ms
  );
  animation-delay: var(--jp-confetti-delay, 0ms);
  animation-timing-function: linear;
  animation-iteration-count: 1;
  animation-fill-mode: both;
}

[data-theme="jackpot"] .jp-confetti__piece--circle {
  border-radius: 50%;

  background-image:
    radial-gradient(
      circle at 30% 25%,
      rgb(255 255 255 / 58%) 0%,
      transparent 55%
    );
}

/* ------------------------------------------------------------
   6. Three-reel jackpot slot counter
   ------------------------------------------------------------ */

[data-theme="jackpot"] .jp-slot {
  --jp-reel-height: 2rem;
  --jp-reel-width: 1.55rem;
  --jp-reel-font-size: 1.65rem;

  display: inline-block;

  flex: 0 0 auto;

  width: max-content;
  max-width: 100%;

  padding: 12px;

  border-radius: 16px;

  vertical-align: middle;

  background:
    linear-gradient(
      180deg,
      #702030 0%,
      #390f28 58%,
      #230d24 100%
    );

  box-shadow:
    0 3px 0 #5b260f,
    0 5px 12px rgb(11 1 17 / 30%),
    0 0 12px rgb(255 187 58 / 12%);
}

[data-theme="jackpot"] .jp-slot__machine {
  display: flex;
  align-items: center;
  justify-content: center;

  box-sizing: border-box;

  gap: 3px;

  padding: 3px;

  border: 1px solid #f4c365;
  border-radius: 6px;

  background:
    linear-gradient(
      180deg,
      #ad671f 0%,
      #6c3115 24%,
      #412016 50%,
      #8f4c1e 78%,
      #d69234 100%
    );

  box-shadow:
    inset 0 1px 3px rgb(31 7 10 / 65%),
    0 1px 0 rgb(255 236 157 / 55%);

  direction: ltr;

  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum" 1;

  user-select: none;
}

[data-theme="jackpot"] .jp-slot__reel {
  position: relative;
  isolation: isolate;

  box-sizing: border-box;

  flex: 0 0 var(--jp-reel-width);

  width: var(--jp-reel-width);
  height: var(--jp-reel-height);

  overflow: hidden;

  border-radius: 3px;

  background:
    linear-gradient(
      180deg,
      #a48c6e 0%,
      #e1ccaa 12%,
      #fff2d7 26%,
      #fffcef 48%,
      #fff9e7 65%,
      #eedabd 83%,
      #ac9070 100%
    );

  box-shadow:
    inset 0 1px 2px rgb(65 33 14 / 56%),
    inset 0 -1px 2px rgb(80 34 13 / 45%),
    0 0 0 1px #562715;

  contain: paint;
}

[data-theme="jackpot"] .jp-slot__reel::before,
[data-theme="jackpot"] .jp-slot__reel::after {
  content: "";

  position: absolute;
  z-index: 2;

  inset-inline: 0;

  display: block;

  height: 22%;

  pointer-events: none;
}

[data-theme="jackpot"] .jp-slot__reel::before {
  top: 0;

  background:
    linear-gradient(
      180deg,
      rgb(55 23 11 / 28%) 0%,
      rgb(87 40 11 / 10%) 45%,
      transparent 100%
    );
}

[data-theme="jackpot"] .jp-slot__reel::after {
  bottom: 0;

  background:
    linear-gradient(
      0deg,
      rgb(55 23 11 / 27%) 0%,
      rgb(87 40 11 / 8%) 45%,
      transparent 100%
    );
}

[data-theme="jackpot"] .jp-slot__strip {
  position: relative;
  z-index: 1;

  display: flex;
  flex-direction: column;
  align-items: stretch;

  width: 100%;

  /*
   * Eleven digits occupy eleven reel heights.
   * The final transform moves exactly ten reel heights,
   * exposing the last digit without fractional drift.
   */

  height: calc(var(--jp-reel-height) * 11);

  transform:
    translate3d(
      0,
      calc(var(--jp-reel-height) * -10),
      0
    );

  animation-name: jp-reel-spin;
  animation-duration: var(--jp-reel-duration, 850ms);
  animation-timing-function: cubic-bezier(
    0.16,
    0.72,
    0.23,
    1
  );
  animation-iteration-count: 1;
  animation-fill-mode: both;
}

[data-theme="jackpot"] .jp-slot__digit {
  display: flex;
  align-items: center;
  justify-content: center;

  box-sizing: border-box;

  flex: 0 0 var(--jp-reel-height);

  width: 100%;
  height: var(--jp-reel-height);

  padding: 0;
  margin: 0;

  color: #bf1728;

  font-family:
    "Arial Black",
    "Arial Bold",
    "Segoe UI",
    ui-sans-serif,
    system-ui,
    sans-serif;

  font-size: var(--jp-reel-font-size);
  font-weight: 900;
  line-height: 1;

  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum" 1;

  letter-spacing: -0.055em;
  text-align: center;

  text-shadow:
    0 1px 0 #fff4bb,
    0 2px 0 rgb(106 23 17 / 25%);

  -webkit-text-stroke: 0.55px #71161c;

  white-space: nowrap;
}

/* ------------------------------------------------------------
   Context gauge wrapper
   ------------------------------------------------------------ */

[data-theme="jackpot"] .jp-context {
  display: inline-flex;
  align-items: center;
  justify-content: flex-start;

  min-width: 0;

  gap: 0.625rem;

  color: var(--foreground);

  vertical-align: middle;
}

[data-theme="jackpot"] .jp-context .jp-slot {
  --jp-reel-height: 1.625rem;
  --jp-reel-width: 1.3rem;
  --jp-reel-font-size: 1.3rem;
}

[data-theme="jackpot"] .jp-context__details {
  display: flex;
  flex-direction: column;
  justify-content: center;

  min-width: 0;

  gap: 0.125rem;
}

[data-theme="jackpot"] .jp-context__label {
  color: var(--muted-foreground);

  font-size: 0.6875rem;
  font-weight: 600;
  line-height: 1.2;

  letter-spacing: 0.045em;
  text-transform: uppercase;

  white-space: nowrap;
}

[data-theme="jackpot"] .jp-context__value {
  color: var(--jp-gold-bright);

  font-size: 0.875rem;
  font-weight: 750;
  line-height: 1.3;

  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum" 1;

  white-space: nowrap;
}

[data-theme="jackpot"]
  .jp-context[data-level="normal"]
  .jp-context__value {
  color: var(--jp-gold-bright);
}

[data-theme="jackpot"]
  .jp-context[data-level="warning"]
  .jp-context__value {
  color: var(--warning);
}

[data-theme="jackpot"]
  .jp-context[data-level="critical"]
  .jp-context__value {
  color: var(--destructive);
}

[data-theme="jackpot"]
  .jp-context[data-level="critical"]
  .jp-slot {
  box-shadow:
    0 3px 0 #5b260f,
    0 5px 12px rgb(11 1 17 / 30%),
    0 0 12px rgb(255 102 125 / 26%);
}

[data-theme="jackpot"] .jp-sr-only {
  position: absolute;

  width: 1px;
  height: 1px;

  padding: 0;
  margin: -1px;

  overflow: hidden;

  border: 0;

  clip: rect(0, 0, 0, 0);
  clip-path: inset(50%);

  white-space: nowrap;
}

/* ------------------------------------------------------------
   7. Purple velvet backdrop
   ------------------------------------------------------------ */

[data-theme="jackpot"] .jp-velvet {
  position: relative;
  isolation: isolate;

  box-sizing: border-box;

  width: 100%;
  height: 100%;

  min-width: 0;
  min-height: 0;

  color: var(--foreground);

  background-color: var(--jp-velvet-black);

  /*
   * Layer order, front to back:
   *   edge vignette
   *   central reading-area attenuation
   *   overhead stage lighting
   *   secondary narrow fabric folds
   *   primary velvet folds
   *   dark fabric base
   */

  background-image:
    radial-gradient(
      ellipse at 50% 42%,
      transparent 32%,
      rgb(15 4 23 / 12%) 62%,
      rgb(11 2 17 / 48%) 100%
    ),
    linear-gradient(
      90deg,
      transparent 0%,
      rgb(19 8 29 / 18%) 8%,
      rgb(22 10 34 / 75%) 24%,
      rgb(25 14 39 / 92%) 42%,
      rgb(25 14 39 / 92%) 58%,
      rgb(22 10 34 / 75%) 76%,
      rgb(19 8 29 / 18%) 92%,
      transparent 100%
    ),
    radial-gradient(
      ellipse 100% 60% at 50% -8%,
      rgb(218 103 156 / 19%) 0%,
      rgb(121 40 103 / 11%) 45%,
      transparent 85%
    ),
    repeating-linear-gradient(
      93deg,
      transparent 0px,
      rgb(255 150 202 / 2%) 3px,
      transparent 7px,
      rgb(6 1 15 / 5%) 11px,
      transparent 16px,
      rgb(255 170 214 / 3%) 21px,
      transparent 28px
    ),
    repeating-linear-gradient(
      90deg,
      #210c30 0px,
      #2d0e39 8px,
      #461449 18px,
      #652055 29px,
      #78265f 36px,
      #682052 43px,
      #4d1649 54px,
      #30103b 69px,
      #1e0a2d 79px,
      #170922 87px,
      #210c30 96px
    ),
    linear-gradient(
      180deg,
      #32113b 0%,
      #210c30 46%,
      #160a23 100%
    );

  background-repeat: no-repeat;

  background-size:
    100% 100%,
    100% 100%,
    100% 100%,
    100% 100%,
    100% 100%,
    100% 100%;

  background-position: center;
}

[data-theme="jackpot"] .jp-velvet__decoration {
  position: absolute;
  z-index: 0;

  inset: 0;

  overflow: hidden;
  overflow: clip;

  pointer-events: none;
  user-select: none;

  contain: paint;
}

[data-theme="jackpot"] .jp-velvet__content {
  position: relative;
  z-index: 1;

  box-sizing: border-box;

  width: 100%;
  height: 100%;

  min-width: 0;
  min-height: 0;
}

/* Fine gold piping along the outer curtain edges. */

[data-theme="jackpot"] .jp-velvet__decoration::before,
[data-theme="jackpot"] .jp-velvet__decoration::after {
  content: "";

  position: absolute;

  top: 0;
  bottom: 0;

  width: 3px;

  background:
    linear-gradient(
      180deg,
      transparent 0%,
      rgb(255 221 134 / 24%) 8%,
      rgb(255 184 72 / 10%) 35%,
      rgb(255 221 134 / 16%) 72%,
      transparent 100%
    );

  pointer-events: none;
}

[data-theme="jackpot"] .jp-velvet__decoration::before {
  left: 0;
}

[data-theme="jackpot"] .jp-velvet__decoration::after {
  right: 0;
}

/* ------------------------------------------------------------
   8. Gold coin corner accents
   ------------------------------------------------------------ */

[data-theme="jackpot"] .jp-coins {
  position: absolute;

  bottom: 0;

  display: block;

  width: clamp(5rem, 12vw, 11rem);
  height: auto;

  overflow: visible;

  opacity: 0.28;

  pointer-events: none;
  user-select: none;

  filter:
    drop-shadow(0 2px 3px rgb(12 2 18 / 40%))
    saturate(0.88);

  shape-rendering: geometricPrecision;
}

[data-theme="jackpot"] .jp-coins--left {
  left: 0;
}

[data-theme="jackpot"] .jp-coins--right {
  right: 0;
}

/* ------------------------------------------------------------
   Optional chrome-only utility classes
   ------------------------------------------------------------ */

[data-theme="jackpot"] .jp-chrome {
  position: relative;
  isolation: isolate;

  background:
    linear-gradient(
      180deg,
      #411844 0%,
      #311337 52%,
      #25102e 100%
    );

  border-bottom: 1px solid #bd8038;

  box-shadow:
    inset 0 1px 0 rgb(255 235 160 / 12%),
    0 3px 0 rgb(85 32 31 / 55%),
    0 6px 18px rgb(8 2 15 / 22%);
}

[data-theme="jackpot"] .jp-sidebar-frame {
  position: relative;
  isolation: isolate;

  background-color: var(--sidebar);

  background-image:
    linear-gradient(
      90deg,
      rgb(118 39 95 / 11%) 0%,
      transparent 12%,
      transparent 88%,
      rgb(118 39 95 / 8%) 100%
    );

  border-inline-end: 1px solid #a86b38;

  box-shadow:
    inset -2px 0 0 rgb(255 222 133 / 8%),
    4px 0 15px rgb(8 2 15 / 20%);
}

[data-theme="jackpot"] .jp-gold-rule {
  display: block;

  width: 100%;
  height: 1px;

  flex: 0 0 auto;

  border: 0;

  background:
    linear-gradient(
      90deg,
      transparent 0%,
      #a15b25 12%,
      #edba58 34%,
      #fff0a8 50%,
      #edba58 66%,
      #a15b25 88%,
      transparent 100%
    );

  box-shadow:
    0 1px 0 rgb(69 22 24 / 65%);

  pointer-events: none;
}

[data-theme="jackpot"] .jp-gold-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;

  box-sizing: border-box;

  min-height: 2.25rem;

  gap: 0.4rem;
  padding: 0.5rem 0.875rem;

  border: 1px solid #ffdf83;
  border-radius: var(--radius);

  background:
    linear-gradient(
      180deg,
      #fff0a5 0%,
      #ffdc77 18%,
      #f4b744 52%,
      #ffc956 82%,
      #e9a435 100%
    );

  box-shadow:
    inset 0 1px 0 #fff8ce,
    inset 0 -2px 0 rgb(147 76 17 / 28%),
    0 3px 0 #85421b,
    0 4px 8px rgb(17 3 20 / 25%);

  color: #32172b;

  font-weight: 750;
  line-height: 1.3;

  text-decoration: none;
  white-space: nowrap;

  cursor: pointer;

  transition:
    filter 150ms ease,
    transform 150ms ease,
    box-shadow 150ms ease;
}

[data-theme="jackpot"] .jp-gold-button:hover:not(:disabled) {
  filter: brightness(1.07);

  transform: translateY(-1px);

  box-shadow:
    inset 0 1px 0 #fff8ce,
    inset 0 -2px 0 rgb(147 76 17 / 28%),
    0 4px 0 #85421b,
    0 6px 12px rgb(17 3 20 / 28%);
}

[data-theme="jackpot"] .jp-gold-button:active:not(:disabled) {
  transform: translateY(2px);

  box-shadow:
    inset 0 2px 3px rgb(147 76 17 / 22%),
    0 1px 0 #85421b;
}

[data-theme="jackpot"] .jp-gold-button:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: 4px;
}

[data-theme="jackpot"] .jp-gold-button:disabled {
  opacity: 0.58;

  cursor: not-allowed;
  filter: saturate(0.55);
}

/* ------------------------------------------------------------
   Opaque reading surfaces

   Apply these utility classes to the thread viewport, message
   cards, composer, and diff lines as appropriate. No decorative
   pseudo-elements or animated gradients are applied to them.
   ------------------------------------------------------------ */

[data-theme="jackpot"] .jp-reading-surface {
  min-width: 0;
  min-height: 0;

  background-color: var(--background);
  background-image: none;

  color: var(--foreground);
}

[data-theme="jackpot"] .jp-card-surface {
  background-color: var(--card);
  background-image: none;

  color: var(--card-foreground);

  border-color: var(--border);
}

[data-theme="jackpot"] .jp-code-surface {
  background-color: #291637;
  background-image: none;

  color: var(--card-foreground);

  font-variant-ligatures: none;
}

[data-theme="jackpot"] .jp-diff-inserted {
  background-color: var(--jp-diff-added-background);
  background-image: none;

  color: var(--code-inserted);
}

[data-theme="jackpot"] .jp-diff-deleted {
  background-color: var(--jp-diff-removed-background);
  background-image: none;

  color: var(--code-deleted);
}

[data-theme="jackpot"] .jp-composer-surface {
  background-color: var(--card);
  background-image: none;

  color: var(--card-foreground);

  border: 1px solid var(--input);
  border-radius: var(--radius);

  box-shadow:
    inset 0 1px 0 rgb(255 239 181 / 5%),
    0 4px 12px rgb(10 2 16 / 18%);
}

[data-theme="jackpot"] .jp-composer-surface:focus-within {
  border-color: var(--ring);

  box-shadow:
    0 0 0 2px rgb(255 220 131 / 19%),
    0 4px 12px rgb(10 2 16 / 18%);
}

/* ============================================================
   SHARED KEYFRAMES
   ============================================================ */

/* ------------------------------------------------------------
   Four-phase incandescent marquee chase

   The four SVG bulb groups receive staggered negative delays.
   Every group retains a warm, visible resting state.
   ------------------------------------------------------------ */

@keyframes jp-bulb-chase {
  0%,
  100% {
    stroke: var(--jp-bulb-hot, #fffdef);
    opacity: 1;
  }

  12% {
    stroke: var(--jp-bulb-hot, #fffdef);
    opacity: 1;
  }

  25% {
    stroke: var(--jp-bulb-on, #fff4ba);
    opacity: 1;
  }

  42% {
    stroke: #f6bb64;
    opacity: 0.9;
  }

  58%,
  72% {
    stroke: var(--jp-bulb-off, #d58b3b);
    opacity: 0.78;
  }

  86% {
    stroke: #f8c874;
    opacity: 0.92;
  }

  95% {
    stroke: var(--jp-bulb-on, #fff4ba);
    opacity: 1;
  }
}

/* ------------------------------------------------------------
   Metallic lettering glitter

   The highlight crosses once per cycle, with a long rest
   between passes to avoid incessant distracting movement.
   ------------------------------------------------------------ */

@keyframes jp-glitter {
  0%,
  22% {
    background-position: 100% 50%;
  }

  48%,
  100% {
    background-position: 0% 50%;
  }
}

/* ------------------------------------------------------------
   Maneki-neko beckoning paw
   ------------------------------------------------------------ */

@keyframes jp-neko-wave {
  0%,
  100% {
    transform: rotate(0deg);
  }

  18% {
    transform: rotate(-13deg);
  }

  36% {
    transform: rotate(5deg);
  }

  54% {
    transform: rotate(-11deg);
  }

  72% {
    transform: rotate(4deg);
  }

  88% {
    transform: rotate(-2deg);
  }
}

/* ------------------------------------------------------------
   Confetti lifetime

   This animation is intentionally separate from the individual
   pieces. Its animationend event is consumed by ConfettiBurst.
   ------------------------------------------------------------ */

@keyframes jp-confetti-lifetime {
  0% {
    opacity: 1;
  }

  92% {
    opacity: 1;
  }

  100% {
    opacity: 0;
  }
}

/* ------------------------------------------------------------
   Confetti particle trajectory

   Individual CSS custom properties supply the horizontal
   displacement, launch height, landing position, and rotation.
   ------------------------------------------------------------ */

@keyframes jp-confetti-fall {
  0% {
    opacity: 0;

    transform:
      translate3d(0, 0, 0)
      rotate(0deg)
      scale(0.45);

    animation-timing-function: cubic-bezier(
      0.15,
      0.7,
      0.35,
      1
    );
  }

  8% {
    opacity: 1;
  }

  38% {
    opacity: 1;

    transform:
      translate3d(
        var(--jp-confetti-mid-x, 40px),
        var(--jp-confetti-y, -65px),
        0
      )
      rotate(var(--jp-confetti-mid-rotate, 150deg))
      scale(1);

    animation-timing-function: cubic-bezier(
      0.42,
      0,
      0.75,
      0.42
    );
  }

  78% {
    opacity: 0.95;
  }

  100% {
    opacity: 0;

    transform:
      translate3d(
        var(--jp-confetti-x, 85px),
        var(--jp-confetti-end-y, 36px),
        0
      )
      rotate(var(--jp-confetti-rotate, 360deg))
      scale(0.72);
  }
}

/* ------------------------------------------------------------
   Slot-machine reel spin

   Each strip contains eleven digits, with the first and last
   digits identical. Ten exact digit-height translations make
   the final value deterministic at every supported reel size.
   ------------------------------------------------------------ */

@keyframes jp-reel-spin {
  0% {
    transform: translate3d(0, 0, 0);

    animation-timing-function: cubic-bezier(
      0.22,
      0.02,
      0.48,
      1
    );
  }

  72% {
    transform:
      translate3d(
        0,
        calc(var(--jp-reel-height) * -9),
        0
      );

    animation-timing-function: cubic-bezier(
      0.18,
      0.65,
      0.34,
      1
    );
  }

  91% {
    transform:
      translate3d(
        0,
        calc(var(--jp-reel-height) * -10.035),
        0
      );

    animation-timing-function: ease-out;
  }

  100% {
    transform:
      translate3d(
        0,
        calc(var(--jp-reel-height) * -10),
        0
      );
  }
}

/* ============================================================
   RESPONSIVE CHROME
   ============================================================ */

@media (max-width: 768px) {
  [data-theme="jackpot"] .jp-banner__wing {
    flex-basis: 4rem;

    width: clamp(2rem, 8vw, 4rem);
    min-width: 1.5rem;
  }

  [data-theme="jackpot"] .jp-banner__plaque {
    padding-block: 0.3rem;
    padding-inline: 0.65rem;
  }

  [data-theme="jackpot"] .jp-banner__title {
    font-size: clamp(0.875rem, 2.9vw, 1.15rem);

    letter-spacing: 0.015em;
  }

  [data-theme="jackpot"] .jp-dragon {
    max-width: 30rem;
  }

  [data-theme="jackpot"] .jp-working .jp-neko {
    --jp-neko-size: 2.25rem;
  }

  [data-theme="jackpot"] .jp-celebration-rail {
    --jp-celebration-height: 4.5rem;
  }

  [data-theme="jackpot"] .jp-coins {
    width: clamp(4.5rem, 13vw, 7rem);
    opacity: 0.2;
  }

  [data-theme="jackpot"] .jp-context {
    gap: 0.4rem;
  }

  [data-theme="jackpot"] .jp-context .jp-slot {
    --jp-reel-height: 1.4rem;
    --jp-reel-width: 1.1rem;
    --jp-reel-font-size: 1.15rem;
  }
}

@media (max-width: 480px) {
  [data-theme="jackpot"] .jp-banner__wing {
    flex-basis: 2.5rem;

    width: 2.5rem;
    min-width: 1.125rem;
  }

  [data-theme="jackpot"] .jp-banner__plaque {
    margin-inline: -0.125rem;
    padding-inline: 0.5rem;
  }

  [data-theme="jackpot"] .jp-banner__title {
    font-size: 0.875rem;
  }

  [data-theme="jackpot"] .jp-working {
    gap: 0.4rem;

    padding-inline: 0.35rem 0.625rem;

    font-size: 0.75rem;
  }

  [data-theme="jackpot"] .jp-working .jp-neko {
    --jp-neko-size: 2rem;
  }

  [data-theme="jackpot"] .jp-coins {
    width: 4.5rem;
    opacity: 0.15;
  }

  [data-theme="jackpot"] .jp-slot__machine {
    gap: 2px;

    padding: 2px;
  }

  [data-theme="jackpot"] .jp-context__label {
    font-size: 0.625rem;
  }

  [data-theme="jackpot"] .jp-context__value {
    font-size: 0.8125rem;
  }
}

/* ============================================================
   ACCESSIBILITY: REDUCED MOTION

   Preserve the full decorative identity without motion.
   Reels must retain their final translated position.
   Confetti is entirely suppressed.
   ============================================================ */

@media (prefers-reduced-motion: reduce) {
  [data-theme="jackpot"] .jp-marquee__bulbs {
    animation: none;

    stroke: var(--jp-bulb-on);
    opacity: 1;
  }

  [data-theme="jackpot"] .jp-banner__title {
    animation: none;

    background-position: 50% 50%;
  }

  [data-theme="jackpot"] .jp-neko__arm {
    animation: none;

    transform: rotate(0deg);
  }

  [data-theme="jackpot"] .jp-confetti,
  [data-theme="jackpot"] .jp-confetti__piece {
    display: none;

    animation: none;

    opacity: 0;
  }

  [data-theme="jackpot"] .jp-slot__strip {
    animation: none;

    transform:
      translate3d(
        0,
        calc(var(--jp-reel-height) * -10),
        0
      );
  }

  [data-theme="jackpot"] .jp-gold-button {
    transition: none;
  }

  [data-theme="jackpot"]
    .jp-gold-button:hover:not(:disabled),
  [data-theme="jackpot"]
    .jp-gold-button:active:not(:disabled) {
    transform: none;
  }
}

/* ============================================================
   ACCESSIBILITY: HIGHER CONTRAST
   ============================================================ */

@media (prefers-contrast: more) {
  [data-theme="jackpot"] {
    --foreground: #fffaf0;
    --card-foreground: #fffaf0;
    --popover-foreground: #fffaf0;

    --muted-foreground: #e0cdec;

    --border: #a67da2;
    --input: #b38eb5;

    --code-comment: #d3bfe0;
    --code-punctuation: #f4e8fa;
  }

  [data-theme="jackpot"] .jp-banner__title {
    animation: none;

    background-image: none;

    color: #fff0ae;

    -webkit-text-fill-color: #fff0ae;

    filter: none;
  }

  [data-theme="jackpot"] .jp-marquee__bulbs {
    animation: none;

    stroke: #fff4ba;
    opacity: 1;
  }

  [data-theme="jackpot"] .jp-dragon {
    filter: none;
  }

  [data-theme="jackpot"] .jp-coins {
    opacity: 0.12;
  }

  [data-theme="jackpot"] .jp-slot__digit {
    color: #961020;

    -webkit-text-stroke: 0;

    text-shadow: none;
  }

  [data-theme="jackpot"] .jp-gold-button:focus-visible {
    outline-width: 3px;
  }
}

/* ============================================================
   ACCESSIBILITY: SYSTEM FORCED COLORS

   Prevent transparent gradient lettering and decorative SVG
   treatments from obscuring functional information.
   ============================================================ */

@media (forced-colors: active) {
  [data-theme="jackpot"] .jp-marquee {
    border: 2px solid CanvasText;

    background: Canvas;

    box-shadow: none;
  }

  [data-theme="jackpot"] .jp-marquee__art,
  [data-theme="jackpot"] .jp-banner__wing,
  [data-theme="jackpot"] .jp-velvet__decoration,
  [data-theme="jackpot"] .jp-confetti,
  [data-theme="jackpot"] .jp-coins {
    display: none;
  }

  [data-theme="jackpot"] .jp-banner__plaque {
    border: 1px solid CanvasText;

    background: Canvas;

    box-shadow: none;
  }

  [data-theme="jackpot"] .jp-banner__title {
    animation: none;

    background: none;

    color: CanvasText;

    -webkit-text-fill-color: CanvasText;

    filter: none;
  }

  [data-theme="jackpot"] .jp-dragon {
    color: CanvasText;

    filter: none;
  }

  [data-theme="jackpot"] .jp-neko {
    filter: none;
  }

  [data-theme="jackpot"] .jp-neko__arm {
    animation: none;

    transform: none;
  }

  [data-theme="jackpot"] .jp-working,
  [data-theme="jackpot"] .jp-slot__machine,
  [data-theme="jackpot"] .jp-slot__reel {
    border-color: CanvasText;

    background: Canvas;

    color: CanvasText;

    box-shadow: none;
  }

  [data-theme="jackpot"] .jp-slot__reel::before,
  [data-theme="jackpot"] .jp-slot__reel::after {
    display: none;
  }

  [data-theme="jackpot"] .jp-slot__strip {
    animation: none;

    transform:
      translate3d(
        0,
        calc(var(--jp-reel-height) * -10),
        0
      );
  }

  [data-theme="jackpot"] .jp-slot__digit {
    color: CanvasText;

    -webkit-text-stroke: 0;

    text-shadow: none;
  }

  [data-theme="jackpot"] .jp-context__label,
  [data-theme="jackpot"] .jp-context__value,
  [data-theme="jackpot"]
    .jp-context[data-level]
    .jp-context__value {
    color: CanvasText;
  }

  [data-theme="jackpot"] .jp-velvet,
  [data-theme="jackpot"] .jp-chrome,
  [data-theme="jackpot"] .jp-sidebar-frame,
  [data-theme="jackpot"] .jp-reading-surface,
  [data-theme="jackpot"] .jp-card-surface,
  [data-theme="jackpot"] .jp-code-surface,
  [data-theme="jackpot"] .jp-composer-surface {
    background: Canvas;

    color: CanvasText;

    box-shadow: none;
  }

  [data-theme="jackpot"] .jp-gold-rule {
    background: CanvasText;

    box-shadow: none;
  }

  [data-theme="jackpot"] .jp-gold-button {
    border: 1px solid ButtonText;

    background: ButtonFace;

    color: ButtonText;

    box-shadow: none;

    transition: none;
  }

  [data-theme="jackpot"] .jp-gold-button:focus-visible {
    outline: 2px solid Highlight;
    outline-offset: 3px;
  }

  [data-theme="jackpot"] .jp-diff-inserted {
    border-inline-start: 3px solid CanvasText;
    border-inline-start-style: solid;

    background: Canvas;

    color: CanvasText;
  }

  [data-theme="jackpot"] .jp-diff-deleted {
    border-inline-start: 3px solid CanvasText;
    border-inline-start-style: dashed;

    background: Canvas;

    color: CanvasText;
  }
}
```