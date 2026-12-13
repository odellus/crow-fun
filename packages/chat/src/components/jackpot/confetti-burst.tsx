import * as React from "react";
import { jpClass, type JackpotStyle } from "./shared";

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
  (_, index): { id: number; circular: boolean; style: JackpotStyle } => {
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
      },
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
