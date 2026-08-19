/**
 * Environment configuration and validation.
 */
export const Config = {
  isDevelopment: __DEV__,
  appName: 'Urdu Book Writer',
  version: '1.0.0',
};

export function validateConfig(): void {
  if (typeof Config.isDevelopment !== 'boolean') {
    throw new Error('Config missing isDevelopment flag.');
  }
}
