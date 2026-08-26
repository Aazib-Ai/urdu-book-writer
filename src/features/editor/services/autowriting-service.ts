export interface ScholarlyTemplate {
  id: string;
  title: string;
  category: string;
  content: string;
}

export const SCHOLARLY_TEMPLATES: ScholarlyTemplate[] = [
  {
    id: 'fatwa-base',
    title: 'Fatwa Query & Answer',
    category: 'Fatwa',
    content: 'الجواب وبالله التوفيق:\n\n...\n\nوالله تعالى أعلم بالصواب.',
  },
  {
    id: 'quranic-ayah',
    title: 'Quranic Ayah with Translation',
    category: 'Quran',
    content: 'قال الله تعالى: ﴿...﴾\nترجمہ: ...',
  },
  {
    id: 'hadith-takhreej',
    title: 'Hadith with Takhreej',
    category: 'Hadith',
    content: 'عن ... رضي الله عنه قال: قال رسول الله صلى الله عليه وسلم: "..."\n(رواه ... في ...، رقم: ...)',
  },
  {
    id: 'poetry-couplet',
    title: 'Poetry Couplet',
    category: 'Poetry',
    content: '...\n...\n',
  },
  {
    id: 'preface',
    title: 'Preface / Muqaddima',
    category: 'Book Structure',
    content: 'بسم الله الرحمن الرحيم\nنحمده ونصلي على رسوله الكريم\nأما بعد!\n...',
  },
  {
    id: 'conclusion',
    title: 'Conclusion / Khatima',
    category: 'Book Structure',
    content: 'خاتمہ\n...\nوصلى الله تعالى على خير خلقه محمد وآله وصحبه أجمعين.',
  }
];

export function getContinuations(contextText: string): string[] {
  const normalized = contextText.trim();
  if (normalized.endsWith('قال رسول الله')) {
    return ['صلى الله عليه وسلم'];
  }
  if (normalized.endsWith('بسم الله')) {
    return ['الرحمن الرحيم'];
  }
  if (normalized.endsWith('الحمد')) {
    return ['لله', 'لله رب العالمين'];
  }
  if (normalized.endsWith('رضي الله')) {
    return ['عنه', 'عنها', 'عنهم'];
  }
  if (normalized.endsWith('والله تعالى')) {
    return ['أعلم', 'أعلم بالصواب'];
  }
  if (normalized.endsWith('أما')) {
    return ['بعد', 'بعد!'];
  }
  return [];
}

export function elevateToFormalUrdu(text: string): string {
  let formalText = text;
  
  const replacements: Record<string, string> = {
    'بات یہ ہے کہ': 'امرِ واقعہ یہ ہے کہ',
    'میں نے کہا': 'راقم الحروف نے عرض کیا',
    'میرا خیال ہے': 'راقم کی ناقص رائے میں',
    'اچھا ہے': 'مستحسن ہے',
    'برا ہے': 'مذموم ہے',
    'بہت زیادہ': 'کثیر المقدار',
    'تھوڑا سا': 'قلیل',
    'بعد میں': 'ما بعد',
    'پہلے': 'ما قبل',
    'نہیں ہے': 'مفقود ہے',
  };

  for (const [informal, formal] of Object.entries(replacements)) {
    const regex = new RegExp(informal, 'g');
    formalText = formalText.replace(regex, formal);
  }

  return formalText;
}

export function getScholarlyTemplates(): ScholarlyTemplate[] {
  return SCHOLARLY_TEMPLATES;
}

export function formatAsAyahOrHadith(arabicText: string, urduTranslation?: string, reference?: string): string {
  let output = `﴿${arabicText}﴾`;
  if (urduTranslation) {
    output += `\nترجمہ: ${urduTranslation}`;
  }
  if (reference) {
    output += `\n(${reference})`;
  }
  return output;
}

export const AutoWritingService = {
  getContinuations,
  elevateToFormalUrdu,
  getScholarlyTemplates,
  formatAsAyahOrHadith,
};

