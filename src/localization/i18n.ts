import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';
import en from './locales/en.json';
import ur from './locales/ur.json';
import { I18nManager } from 'react-native';

const resources = {
  en: { translation: en },
  ur: { translation: ur },
};

const defaultLocale = getLocales()[0]?.languageCode === 'en' ? 'en' : 'ur';

i18n.use(initReactI18next).init({
  resources,
  lng: defaultLocale || 'ur',
  fallbackLng: 'ur',
  interpolation: {
    escapeValue: false, // React already escapes values
  },
});

// Handle RTL updates
i18n.on('languageChanged', (lng) => {
  const isRTL = lng === 'ur';
  if (I18nManager.isRTL !== isRTL) {
    I18nManager.allowRTL(isRTL);
    I18nManager.forceRTL(isRTL);
  }
});

export default i18n;
