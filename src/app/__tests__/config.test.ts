import { validateConfig, Config } from '../../config';

describe('Config', () => {
  it('validates configuration correctly', () => {
    expect(() => validateConfig()).not.toThrow();
  });

  it('has appName set', () => {
    expect(Config.appName).toBe('Urdu Book Writer');
  });
});
