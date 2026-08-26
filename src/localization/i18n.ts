import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ur from './locales/ur.json';
import { I18nManager } from 'react-native';

const resources = {
  en: { translation: en },
  ur: { translation: ur },
};

// Initialize i18n with Urdu as default (Urdu-first application)
i18n.use(initReactI18next).init({
  resources,
  lng: 'ur',
  fallbackLng: 'ur',
  interpolation: {
    escapeValue: false, // React already escapes values
  },
});

// Ensure I18nManager RTL is initialized for Urdu-first mode
if (!I18nManager.isRTL) {
  I18nManager.allowRTL(true);
  I18nManager.forceRTL(true);
}

// Handle RTL updates
i18n.on('languageChanged', (lng) => {
  const isRTL = lng === 'ur';
  if (I18nManager.isRTL !== isRTL) {
    I18nManager.allowRTL(isRTL);
    I18nManager.forceRTL(isRTL);
  }
});

export default i18n;

