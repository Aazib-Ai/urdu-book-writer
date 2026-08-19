import { useTranslation } from 'react-i18next';

export const useRTL = () => {
  const { i18n } = useTranslation();
  return {
    isRTL: i18n.language === 'ur',
    direction: i18n.language === 'ur' ? 'rtl' : 'ltr',
  } as const;
};

// Bidi-safe rendering helpers
export const bidi = {
  // Isolate English file names, numbers, or dimensions within Urdu text
  isolate: (text: string | number) => `\u2068${text}\u2069`,

  // Enforce LTR for mixed numeral/dimension strings like "12 px"
  ltr: (text: string | number) => `\u200E${text}`,

  // Enforce RTL
  rtl: (text: string | number) => `\u200F${text}`,
};
