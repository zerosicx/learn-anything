/*
  The single sanctioned sink for console output.

  Every other file is banned from calling `console.*` (ESLint `no-console`); this
  module is the only place the ban is lifted (via a `files:` override in
  eslint.config.mjs). Each message is tagged with the "??" filter marker so the
  noise is trivial to hide in dev tools (filter out "??").
*/

const MARKER = "??";

type LogLevel = "debug" | "info" | "warn" | "error";

function emit(level: LogLevel, message: string, ...args: unknown[]): void {
  console[level](`${MARKER} ${message}`, ...args);
}

export const logger = {
  debug: (message: string, ...args: unknown[]): void =>
    emit("debug", message, ...args),
  info: (message: string, ...args: unknown[]): void =>
    emit("info", message, ...args),
  warn: (message: string, ...args: unknown[]): void =>
    emit("warn", message, ...args),
  error: (message: string, ...args: unknown[]): void =>
    emit("error", message, ...args),
};
