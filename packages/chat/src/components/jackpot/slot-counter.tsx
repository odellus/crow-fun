import * as React from "react";
import { jpClass, type JackpotStyle } from "./shared";
import { MarqueeFrame } from "./marquee-frame";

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
