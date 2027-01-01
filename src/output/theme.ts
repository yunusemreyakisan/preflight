import chalk from "chalk";

import type { HumanOutputMode } from "../types";

export type Tone = "ok" | "warn" | "fail" | "skip";
export type TextStyle = Tone | "brand" | "muted" | "strong";

const DEFAULT_WIDTH = 80;
const MAX_WIDTH = 100;
const MIN_WIDTH = 40;

// Only palette colors are used so output follows the user's light or dark theme.
const STYLES: Record<TextStyle, (value: string) => string> = {
  ok: (value) => chalk.green(value),
  warn: (value) => chalk.yellow(value),
  fail: (value) => chalk.red(value),
  skip: (value) => chalk.dim(value),
  brand: (value) => chalk.cyan.bold(value),
  muted: (value) => chalk.dim(value),
  strong: (value) => chalk.bold(value)
};

const SYMBOLS: Record<HumanOutputMode, Record<Tone, string>> = {
  branded: { ok: "✓", warn: "▲", fail: "✕", skip: "–" },
  plain: { ok: "OK", warn: "WARN", fail: "FAIL", skip: "SKIP" }
};

export interface Theme {
  mode: HumanOutputMode;
  width: number;
  style: (variant: TextStyle, value: string) => string;
  symbol: (tone: Tone) => string;
}

export interface ThemeOptions {
  plain?: boolean;
  outputMode?: HumanOutputMode;
  columns?: number;
}

function resolveMode(options: ThemeOptions): HumanOutputMode {
  if (options.outputMode) {
    return options.outputMode;
  }

  return options.plain || process.env.NO_COLOR || !process.stdout.isTTY
    ? "plain"
    : "branded";
}

export function createTheme(options: ThemeOptions = {}): Theme {
  const mode = resolveMode(options);
  const columns = options.columns || process.stdout.columns || DEFAULT_WIDTH;
  const style: Theme["style"] = (variant, value) =>
    mode === "plain" ? value : STYLES[variant](value);

  return {
    mode,
    width: Math.max(MIN_WIDTH, Math.min(columns, MAX_WIDTH)),
    style,
    symbol: (tone) => style(tone, SYMBOLS[mode][tone])
  };
}

/**
 * Wraps prose to the terminal width. Plain output keeps one line per item so it
 * stays easy to grep. Style is applied per line, after measuring.
 */
export function wrapText(
  text: string,
  indent: number,
  theme: Theme,
  variant?: TextStyle
): string[] {
  const prefix = " ".repeat(indent);
  const limit = theme.mode === "plain" ? Infinity : theme.width - indent;
  const lines: string[] = [];

  text.split("\n").forEach((paragraph) => {
    let current = "";

    paragraph.split(" ").forEach((word) => {
      if (current && current.length + word.length + 1 > limit) {
        lines.push(current);
        current = word;
      } else {
        current = current ? `${current} ${word}` : word;
      }
    });

    lines.push(current);
  });

  return lines.map((line) => `${prefix}${variant ? theme.style(variant, line) : line}`);
}
