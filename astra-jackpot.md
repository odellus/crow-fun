The visual direction I’d take is **“a working chat application inside a jackpot machine,” rather than a chat application with a casino wallpaper.** The distinction matters: the chrome should look extravagant even when the conversation is entirely plain text.

The references have five particularly strong visual characteristics worth carrying through:

- **Blackberry-purple velvet**, with near-black valleys and luminous magenta folds.
- **Three-tone metallic gold**: dark bronze outlines, saturated gold bodies, and pale champagne highlights.
- **Ruby-red enamel** behind warm incandescent marquee bulbs.
- **Symmetrical heraldic ornamentation**: wings, dragons, scrollwork, and coins.
- **Concentrated motion**: chasing bulbs, glinting lettering, spinning reels, and occasional celebrations.

The implementation below uses those characteristics while keeping the reading surfaces opaque and quiet.

## File structure

```text
src/
├── themes/
│   └── jackpot.css
└── components/
    └── jackpot/
        └── Jackpot.tsx
```

All seven React components live in one module so that `SlotCounter` can reuse `MarqueeFrame` without another import. The only external import is React.

The CSS is divided into three pasteable sections:

1. Theme tokens.
2. Component styling.
3. Shared keyframes and accessibility overrides.

---

# 1. `jackpot.css` — complete theme tokens

**File:** `src/themes/jackpot.css`

```css
/* ============================================================
   JACKPOT
   Purple velvet · antique gold · ruby enamel · champagne light
   ============================================================ */

[data-theme="jackpot"] {
  color-scheme: dark;

  /* Geometry */
  --radius: 0.75rem;

  /* Main reading surfaces */
  --background: #190e27;
  --foreground: #fff4df;

  --card: #291637;
  --card-foreground: #fff4df;

  --popover: #321b42;
  --popover-foreground: #fff4df;

  /* Gold buttons and selected actions */
  --primary: #ffd36a;
  --primary-foreground: #27132e;

  /* Secondary controls */
  --secondary: #432452;
  --secondary-foreground: #fff1d8;

  /* Subdued UI */
  --muted: #352043;
  --muted-foreground: #c8afd9;

  /* Hover and selection */
  --accent: #563066;
  --accent-foreground: #fff0ce;

  /* Semantic colors */
  --destructive: #ff8395;
  --success: #70e5ad;
  --warning: #ffcc69;

  /* Boundaries and focus */
  --border: #795071;
  --input: #895e87;
  --ring: #ffdc83;

  /* Charts */
  --chart-1: #ffd36a;
  --chart-2: #67e1d4;
  --chart-3: #ff8ea6;
  --chart-4: #cfabff;
  --chart-5: #91d3ff;

  /* Sidebar */
  --sidebar: #21102f;
  --sidebar-foreground: #f9e9d8;
  --sidebar-primary: #ffd36a;
  --sidebar-primary-foreground: #27132e;
  --sidebar-accent: #492554;
  --sidebar-accent-foreground: #ffe6a5;
  --sidebar-border: #82536d;
  --sidebar-ring: #ffdc83;

  /* Prism syntax highlighting */
  --code-comment: #baa5cb;
  --code-punctuation: #e1cce9;
  --code-property: #8ee8ef;
  --code-type: #ffda83;
  --code-string: #a0e8ac;
  --code-number: #ffb389;
  --code-operator: #f5c2e7;
  --code-function: #91ccff;
  --code-attr: #8ee8ef;
  --code-keyword: #dcadff;
  --code-inserted: #79e9ae;
  --code-deleted: #ff91a2;

  /* ----------------------------------------------------------
     Jackpot-specific ornamental tokens
     These do not replace application semantic colors.
     ---------------------------------------------------------- */

  --jp-velvet-black: #100819;
  --jp-velvet-deep: #210c30;
  --jp-velvet: #421449;
  --jp-velvet-light: #70235e;
  --jp-velvet-high: #9b386e;

  --jp-gold-shadow: #63300e;
  --jp-gold-dark: #a45a18;
  --jp-gold: #e9ab3d;
  --jp-gold-bright: #ffda73;
  --jp-gold-light: #fff0aa;
  --jp-gold-white: #fff9df;

  --jp-ruby-dark: #570f22;
  --jp-ruby: #982030;
  --jp-ruby-light: #d54a43;

  --jp-bulb-off: #d58b3b;
  --jp-bulb-on: #fff4ba;
  --jp-bulb-hot: #fffdef;

  --jp-teal: #65e8d0;
  --jp-purple: #d28aff;
  --jp-coral: #ff667d;

  --jp-diff-added-background: #14372f;
  --jp-diff-removed-background: #442032;

  --jp-shadow:
    0 10px 30px rgb(8 2 15 / 32%);

  --jp-gold-gradient: linear-gradient(
    180deg,
    #fff7cb 0%,
    #ffdf83 20%,
    #e9a43b 50%,
    #ffc85b 76%,
    #ac5f1b 100%
  );

  --jp-enamel-gradient: linear-gradient(
    180deg,
    #c63c42 0%,
    #941c30 42%,
    #650f22 100%
  );
}
```

## Palette and contrast rationale

The cards deliberately use a lifted, desaturated purple rather than the saturated curtain purple. Saturated purples can make syntax highlighting surprisingly difficult to distinguish.

Approximate WCAG contrast ratios, calculated against the intended opaque surfaces:

| Element | Foreground | Background | Contrast |
|---|---|---|---:|
| Main conversation | `#fff4df` | `#190e27` | 17:1 |
| Card text | `#fff4df` | `#291637` | 15:1 |
| Secondary text | `#c8afd9` | `#291637` | 8.4:1 |
| Primary button | `#27132e` | `#ffd36a` | 12:1 |
| Code comments | `#baa5cb` | `#291637` | 7.4:1 |
| Code strings | `#a0e8ac` | `#291637` | 11:1 |
| Code keywords | `#dcadff` | `#291637` | 9:1 |
| Inserted code | `#79e9ae` | `#291637` | 11:1 |
| Deleted code | `#ff91a2` | `#291637` | 7.8:1 |

The important design choice is that even comments and deleted lines are comfortably above the usual 4.5:1 AA threshold for normal-sized text.

Keep your existing Prism token mapping. These variables are designed to replace the Macchiato values without requiring changes to the code renderer.

---

# React component module

**File:** `src/components/jackpot/Jackpot.tsx`

Start the file with the following imports and shared helpers. Append sections 2–8 to the same file, in order.

```tsx
import * as React from "react";

type JackpotChildrenProps = {
  children: React.ReactNode;
  className?: string;
};

type JackpotDecorationProps = {
  className?: string;
};

type JackpotStyle = React.CSSProperties & {
  [key: `--jp-${string}`]: string | number | undefined;
};

function jpClass(
  ...names: Array<string | false | null | undefined>
): string {
  return names.filter(Boolean).join(" ");
}

function useJackpotId(prefix: string): string {
  const id = React.useId();

  return `${prefix}-${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
}
```

---

# 2. `MarqueeFrame`

The reference headers have two gold outlines surrounding a ruby-red channel filled with warm white bulbs.

This implementation uses four interleaved SVG dashed strokes with round caps. Each stroke represents every fourth bulb. That gives us a four-phase chase without creating hundreds of individual React elements.

It also measures the actual container with `ResizeObserver`, maintaining approximately constant bulb spacing as the sidebar or header resizes.

Append to `Jackpot.tsx`:

```tsx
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
```

### Usage

```tsx
<MarqueeFrame className="w-full">
  <div className="flex items-center justify-between gap-3 px-3 py-2">
    <span>Connected</span>
    <strong>Jackpot Session</strong>
    <button type="button">Settings</button>
  </div>
</MarqueeFrame>
```

The frame reserves its own padding. Its SVG is absolutely positioned and has `pointer-events: none`, so it never intercepts window controls, buttons, or drag interactions.

---

# 3. `WingedBanner`

The wings are constructed from overlapping, individually shaped gold feathers with bronze outlines, a raised shoulder ornament, engraved feather lines, and small four-point stars.

The right wing is a mirrored instance of the same artwork, guaranteeing symmetry.

Append to `Jackpot.tsx`:

```tsx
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
```

### Usage

```tsx
<WingedBanner>
  CROW-CLI
</WingedBanner>
```

For a dynamic session title:

```tsx
<WingedBanner className="min-w-0 flex-1">
  <span title={sessionTitle}>
    {sessionTitle}
  </span>
</WingedBanner>
```

The sparkle effect is implemented with an animated text-clipped gradient, not an overlay that obscures letters. Long titles truncate rather than expanding the layout.

---

# 4. `DragonDivider`

This is original SVG path work: a left-facing horned dragon with a curled whisker, open jaw, double-contour serpentine body, dorsal spines, engraved scrollwork, and a flame-shaped tail.

It uses **only `currentColor`** for its artwork.

Append to `Jackpot.tsx`:

```tsx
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
```

### Usage

```tsx
<DragonDivider />
```

Or control it with Tailwind:

```tsx
<DragonDivider className="mx-auto max-w-xl text-amber-300" />
```

I would place this **between the header and the thread**, or as the centerpiece of an empty conversation state. Avoid inserting it between individual messages; doing so would make long conversations visually exhausting.

---

# 5. `ManekiNeko`

This is a small lucky cat with a white ceramic body, gilded markings, ruby collar, gold bell, oval fortune coin, and a waving paw.

The shoulder is positioned at SVG coordinate `(47, 37)`. Its CSS animation uses the SVG view box as the transform reference, so the pivot remains correct when the component is resized.

Append to `Jackpot.tsx`:

```tsx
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
```

### Agent-working indicator

Render the cat only while the assistant is working:

```tsx
{isRunning && (
  <div
    className="jp-working"
    role="status"
    aria-live="polite"
  >
    <ManekiNeko />

    <span>Agent working</span>
  </div>
)}
```

The SVG is decorative. The adjacent text provides the accessible status, avoiding repeated announcements from animation.

---

# 6. `ConfettiBurst`

The confetti uses 24 deterministic pieces. No `Math.random()` calls occur during rendering, so it is safe for hydration and React Strict Mode.

Each piece gets its own:

- Horizontal trajectory.
- Vertical launch height.
- Final landing position.
- Rotation.
- Shape.
- Duration.
- Start delay.

The parent removes the animation subtree after 1.25 seconds, with a timeout fallback.

Append to `Jackpot.tsx`:

```tsx
type ConfettiBurstProps = {
  className?: string;
  onComplete?: () => void;
};

const JP_CONFETTI_COLORS = [
  "#ffda73",
  "#ff667d",
  "#d28aff",
  "#65e8d0",
  "#fff0aa",
  "#e9ab3d",
] as const;

const JP_CONFETTI_PIECES = Array.from(
  { length: 24 },
  (_, index) => {
    const direction = index % 2 === 0 ? -1 : 1;

    const distance = 24 + ((index * 37) % 150);
    const height = 28 + ((index * 19) % 72);
    const landing = 15 + ((index * 23) % 45);

    const width = 4 + ((index * 3) % 5);

    const circular = index % 4 === 0;

    const heightPx = circular
      ? width
      : 7 + ((index * 7) % 7);

    const rotation =
      direction * (180 + ((index * 113) % 540));

    const delay = (index * 17) % 130;
    const duration = 860 + ((index * 43) % 210);

    return {
      id: index,
      circular,
      style: {
        "--jp-confetti-x": `${direction * distance}px`,
        "--jp-confetti-mid-x": `${
          direction * distance * 0.57
        }px`,
        "--jp-confetti-y": `${-height}px`,
        "--jp-confetti-end-y": `${landing}px`,
        "--jp-confetti-rotate": `${rotation}deg`,
        "--jp-confetti-mid-rotate": `${rotation * 0.47}deg`,
        "--jp-confetti-color":
          JP_CONFETTI_COLORS[
            index % JP_CONFETTI_COLORS.length
          ],
        "--jp-confetti-width": `${width}px`,
        "--jp-confetti-height": `${heightPx}px`,
        "--jp-confetti-delay": `${delay}ms`,
        "--jp-confetti-duration": `${duration}ms`,
      } satisfies JackpotStyle,
    };
  },
);

export function ConfettiBurst({
  className,
  onComplete,
}: ConfettiBurstProps) {
  const [visible, setVisible] = React.useState(true);

  const finished = React.useRef(false);

  const completeRef = React.useRef(onComplete);

  React.useEffect(() => {
    completeRef.current = onComplete;
  }, [onComplete]);

  const finish = React.useCallback(() => {
    if (finished.current) {
      return;
    }

    finished.current = true;

    setVisible(false);

    completeRef.current?.();
  }, []);

  React.useEffect(() => {
    const reducedMotion =
      typeof window.matchMedia === "function"
        ? window.matchMedia(
            "(prefers-reduced-motion: reduce)",
          )
        : null;

    if (reducedMotion?.matches) {
      finish();

      return;
    }

    const handleMotionChange = (
      event: MediaQueryListEvent,
    ) => {
      if (event.matches) {
        finish();
      }
    };

    reducedMotion?.addEventListener?.(
      "change",
      handleMotionChange,
    );

    const timer = window.setTimeout(finish, 1450);

    return () => {
      window.clearTimeout(timer);

      reducedMotion?.removeEventListener?.(
        "change",
        handleMotionChange,
      );
    };
  }, [finish]);

  if (!visible) {
    return null;
  }

  return (
    <div
      className={jpClass("jp-confetti", className)}
      aria-hidden="true"
      onAnimationEnd={(event) => {
        if (
          event.target === event.currentTarget &&
          event.animationName === "jp-confetti-lifetime"
        ) {
          finish();
        }
      }}
    >
      {JP_CONFETTI_PIECES.map((piece) => (
        <span
          key={piece.id}
          className={jpClass(
            "jp-confetti__piece",
            piece.circular &&
              "jp-confetti__piece--circle",
          )}
          style={piece.style}
        />
      ))}
    </div>
  );
}
```

## Triggering once when a turn completes

This helper observes the transition from `isRunning = true` to `isRunning = false`.

It does not produce a burst when the chat initially loads in the idle state.

Append this to `Jackpot.tsx` as well:

```tsx
type JackpotTurnCelebrationProps = {
  isRunning: boolean;
  enabled?: boolean;
  className?: string;
};

export function JackpotTurnCelebration({
  isRunning,
  enabled = true,
  className,
}: JackpotTurnCelebrationProps) {
  const previousRunning = React.useRef(isRunning);

  const [burstId, setBurstId] = React.useState<number | null>(
    null,
  );

  const sequence = React.useRef(0);

  React.useEffect(() => {
    const wasRunning = previousRunning.current;

    previousRunning.current = isRunning;

    if (!enabled || isRunning) {
      setBurstId(null);

      return;
    }

    if (wasRunning && !isRunning) {
      sequence.current += 1;

      setBurstId(sequence.current);
    }
  }, [isRunning, enabled]);

  return (
    <div
      className={jpClass(
        "jp-celebration-rail",
        className,
      )}
      aria-hidden="true"
    >
      {burstId !== null && (
        <ConfettiBurst
          key={burstId}
          onComplete={() => {
            setBurstId((current) =>
              current === burstId ? null : current,
            );
          }}
        />
      )}
    </div>
  );
}
```

### Usage

```tsx
<JackpotTurnCelebration isRunning={isRunning} />
```

The celebration rail is an intentionally separate, clipped decorative region. It prevents confetti from drifting down over the conversation.

If your runtime distinguishes a successful completion from a cancellation or failure, drive the burst from the successful completion event instead. A running-to-idle transition by itself cannot distinguish those cases.

---

# 7. `SlotCounter`

This component displays an integer from `000` through `999` using three physical-looking reels.

Each reel:

- Has a cream-colored enamel strip.
- Contains 11 sequential digits.
- Translates vertically by exactly ten digit heights.
- Ends on the requested digit.
- Has its own stopping duration.
- Remounts its strip when its target digit changes.

The red numerals and cream interior are intentionally different from the surrounding dark interface, matching the reference slot machine.

Append to `Jackpot.tsx`:

```tsx
export type SlotCounterProps = {
  value: number;
  className?: string;
  label?: string;
};

type JackpotReelProps = {
  digit: number;
  index: number;
};

function JackpotReel({
  digit,
  index,
}: JackpotReelProps) {
  const digits = Array.from(
    { length: 11 },
    (_, position) => (digit + position) % 10,
  );

  const style: JackpotStyle = {
    "--jp-reel-duration": `${650 + index * 180}ms`,
  };

  return (
    <div
      className="jp-slot__reel"
      aria-hidden="true"
    >
      <div
        key={digit}
        className="jp-slot__strip"
        style={style}
      >
        {digits.map((number, position) => (
          <span
            key={position}
            className="jp-slot__digit"
          >
            {number}
          </span>
        ))}
      </div>
    </div>
  );
}

export function SlotCounter({
  value,
  className,
  label = "Counter",
}: SlotCounterProps) {
  const normalized = Number.isFinite(value)
    ? Math.max(0, Math.min(999, Math.round(value)))
    : 0;

  const display = String(normalized).padStart(3, "0");

  return (
    <MarqueeFrame
      className={jpClass("jp-slot", className)}
    >
      <div
        className="jp-slot__machine"
        role="img"
        aria-label={`${label}: ${normalized}`}
      >
        {display.split("").map((character, index) => (
          <JackpotReel
            key={index}
            digit={Number(character)}
            index={index}
          />
        ))}
      </div>
    </MarqueeFrame>
  );
}
```

### Static jackpot display

```tsx
<SlotCounter value={777} label="Jackpot" />
```

### Context usage gauge

For a real context gauge, I recommend representing **percentage usage**, rather than pretending the three digits are enough to display a six-digit token count.

For example, 77,700 tokens used out of 100,000 becomes `078`, with the actual token count in the accessible label and adjacent text.

Append this optional wrapper to `Jackpot.tsx`:

```tsx
export type JackpotContextGaugeProps = {
  usedTokens: number;
  maxTokens: number;
  className?: string;
};

export function JackpotContextGauge({
  usedTokens,
  maxTokens,
  className,
}: JackpotContextGaugeProps) {
  const used = Number.isFinite(usedTokens)
    ? Math.max(0, Math.round(usedTokens))
    : 0;

  const capacity = Number.isFinite(maxTokens)
    ? Math.max(0, Math.round(maxTokens))
    : 0;

  const percentage =
    capacity > 0
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round((used / capacity) * 100),
          ),
        )
      : 0;

  const formatter = new Intl.NumberFormat("en-US");

  const description =
    capacity > 0
      ? `${formatter.format(used)} of ${formatter.format(
          capacity,
        )} tokens used`
      : "Context capacity unavailable";

  const level =
    percentage >= 95
      ? "critical"
      : percentage >= 80
        ? "warning"
        : "normal";

  return (
    <div
      className={jpClass("jp-context", className)}
      data-level={level}
      title={description}
    >
      <SlotCounter
        value={percentage}
        label="Context usage percent"
      />

      <div className="jp-context__details">
        <span className="jp-context__label">
          Context
        </span>

        <span className="jp-context__value">
          {capacity > 0
            ? `${percentage}%`
            : "Unknown"}
        </span>
      </div>

      <span className="jp-sr-only">
        {description}
      </span>
    </div>
  );
}
```

Use it in the composer controls:

```tsx
<JackpotContextGauge
  usedTokens={77700}
  maxTokens={100000}
/>
```

For a chat application that streams usage continuously, the percentage mapping also avoids spinning the reels for every individual generated token.

---

# 8. `VelvetBackdrop`

The backdrop has three layers:

1. A deep purple base with procedural curtain folds.
2. Radial lighting and a dark edge vignette.
3. Independently positioned, original SVG gold coin piles.

There are no raster textures or external image requests.

Append to `Jackpot.tsx`:

```tsx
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
```

This completes `Jackpot.tsx`.

---

# Shared component CSS

Append the following to **`src/themes/jackpot.css`**, immediately after the token block from section 1.

Everything is scoped to `[data-theme="jackpot"]` so that simply importing the CSS does not change your other themes.

```css
/* ============================================================
   JACKPOT COMPONENTS
   ============================================================ */

/* ------------------------------------------------------------
   1. Marquee frame
   ------------------------------------------------------------ */

[data-theme="jackpot"] .jp-marquee {
  position: relative;
  isolation: isolate;
  box-sizing: border-box;
  min-width: 0;
  padding: 13px;

  border-radius: 18px;

  background:
    linear-gradient(
      180deg,
      #3c1743 0%,
      #2c1035 58%,
      #220c2b 100%
    );

  box-shadow:
    0 4px 0 #542112,
    0 7px 18px rgb(9 1 13 / 28%),
    0 0 18px rgb(241 158 53 / 9%);
}

[data-theme="jackpot"] .jp-marquee__art {
  position: absolute;
  z-index: 0;
  top: 0;
  left: 0;

  display: block;
  overflow: visible;
  pointer-events: none;
  user-select: none;
}

[data-theme="jackpot"] .jp-marquee__content {
  position: relative;
  z-index: 1;
  min-width: 0;
  min-height: 0;
}

[data-theme="jackpot"] .jp-marquee__bulbs {
  stroke: var(--jp-bulb-on);

  animation-name: jp-bulb-chase;
  animation-duration: 1.4s;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}

/* ------------------------------------------------------------
   2. Winged banner
   ------------------------------------------------------------ */

[data-theme="jackpot"] .jp-banner {
  display: flex;
  align-items: center;
  justify-content: center;

  position: relative;
  min-width: 0;
  max-width: 100%;

  gap: 0;

  color: var(--jp-gold-bright);
}

[data-theme="jackpot"] .jp-banner__wing {
  display: block;

  flex: 0 1 7.5rem;

  width: clamp(2.5rem, 9vw, 7.5rem);
  min-width: 1.75rem;
  height: auto;

  overflow: visible;
  pointer-events: none;

  filter:
    drop-shadow(0 2px 0 #632e14)
    drop-shadow(0 0 5px rgb(255 196 70 / 18%));
}

[data-theme="jackpot"] .jp-banner__plaque {
  position: relative;
  z-index: 1;

  flex: 0 1 auto;
  min-width: 0;

  margin-inline: -0.25rem;
  padding: 0.35rem clamp(0.5rem, 1.6vw, 1.25rem);

  border: 1px solid #efb54d;
  border-radius: 0.65rem;

  background:
    linear-gradient(
      180deg,
      #6c1d3b 0%,
      #431431 48%,
      #2e0f2b 100%
    );

  box-shadow:
    inset 0 0 0 2px #661b31,
    inset 0 0 0 3px rgb(255 218 115 / 38%),
    0 3px 0 #6b3018,
    0 0 12px rgb(255 190 66 / 15%);
}

[data-theme="jackpot"] .jp-banner__title {
  display: block;
  min-width: 0;
  max-width: 100%;

  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;

  font-family:
    "Arial Black",
    "Segoe UI",
    ui-sans-serif,
    system-ui,
    sans-serif;

  font-size: clamp(0.95rem, 1.55vw, 1.55rem);
  font-weight: 900;
  line-height: 1.35;
  letter-spacing: 0.025em;

  color: #ffdc80;

  filter:
    drop-shadow(0 1px 0 #9e4318)
    drop-shadow(0 2px 0 #5c1d1b);
}

@supports (
  (background-clip: text) or
  (-webkit-background-clip: text)
) {
  [data-theme="jackpot"] .jp-banner__title {
    background-image:
      linear-gradient(
        110deg,
        #f8