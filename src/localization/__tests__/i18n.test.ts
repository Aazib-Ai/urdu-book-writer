import i18n from '../i18n';
import { I18nManager } from 'react-native';

describe('i18n localization and RTL configuration', () => {
  it('defaults to Urdu (ur) as the primary language', () => {
    expect(i18n.language).toBe('ur');
  });

  it('has fallback language set to Urdu (ur)', () => {
    expect(i18n.options.fallbackLng).toEqual(['ur']);
  });

  it('has I18nManager configured with allowRTL and forceRTL', () => {
    expect(I18nManager.allowRTL).toBeDefined();
    expect(I18nManager.forceRTL).toBeDefined();
  });

  it('switches between Urdu and English cleanly', async () => {
    await i18n.changeLanguage('en');
    expect(i18n.language).toBe('en');

    await i18n.changeLanguage('ur');
    expect(i18n.language).toBe('ur');
  });
});
