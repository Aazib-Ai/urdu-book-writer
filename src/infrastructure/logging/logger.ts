/**
 * Application logging utility.
 *
 * CRITICAL RULE: NEVER pass or log user manuscript text.
 * Only use for system events, error counts, module loading, and deterministic IDs.
 */

export const Logger = {
  info: (module: string, message: string, context?: Record<string, string | number | boolean>) => {
    if (__DEV__) {
      console.log(`[INFO][${module}] ${message}`, context || '');
    }
  },
  warn: (module: string, message: string, context?: Record<string, string | number | boolean>) => {
    if (__DEV__) {
      console.warn(`[WARN][${module}] ${message}`, context || '');
    }
  },
  error: (
    module: string,
    message: string,
    error?: Error,
    context?: Record<string, string | number | boolean>,
  ) => {
    if (__DEV__) {
      console.error(`[ERROR][${module}] ${message}`, error?.message || '', context || '');
    }
  },
};
