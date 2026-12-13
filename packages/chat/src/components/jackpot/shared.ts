import * as React from "react";

export type JackpotChildrenProps = {
  children: React.ReactNode;
  className?: string;
};

export type JackpotDecorationProps = {
  className?: string;
};

export type JackpotStyle = React.CSSProperties & {
  [key: `--jp-${string}`]: string | number | undefined;
};

export function jpClass(
  ...names: Array<string | false | null | undefined>
): string {
  return names.filter(Boolean).join(" ");
}

export function useJackpotId(prefix: string): string {
  const id = React.useId();

  return `${prefix}-${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;
}
