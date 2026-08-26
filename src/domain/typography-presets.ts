import { StyleSheet } from './styles';

export type TypographyThemeId = 'classic-nastaliq' | 'scholarly-naskh' | 'modern-nastaliq';

export interface TypographyThemePreset {
  id: TypographyThemeId;
  nameKey: string;
  descriptionKey: string;
  sampleText: string;
  fontFamily: string;
  styleSheet: StyleSheet;
}

export const TYPOGRAPHY_THEME_PRESETS: TypographyThemePreset[] = [
  {
    id: 'classic-nastaliq',
    nameKey: 'presets.typography.classicNastaliq.name',
    descriptionKey: 'presets.typography.classicNastaliq.description',
    sampleText: 'علم و ادب کی روایات اور کلاسیکی کتابت',
    fontFamily: 'Noto Nastaliq Urdu',
    styleSheet: {
      id: 'style-classic-nastaliq',
      styles: {
        body: {
          id: 'body',
          name: 'Body',
          type: 'paragraph',
          paragraphProperties: {
            fontFamily: 'Noto Nastaliq Urdu',
            fontSize: 16,
            alignment: 'justified',
            lineSpacing: 1.8,
            direction: 'rtl',
            spaceAfter: 8,
          },
        },
        heading1: {
          id: 'heading1',
          name: 'Heading 1',
          type: 'paragraph',
          paragraphProperties: {
            fontFamily: 'Noto Nastaliq Urdu',
            fontSize: 24,
            fontWeight: 'bold',
            alignment: 'center',
            lineSpacing: 1.5,
            direction: 'rtl',
            spaceBefore: 16,
            spaceAfter: 12,
          },
        },
        heading2: {
          id: 'heading2',
          name: 'Heading 2',
          type: 'paragraph',
          paragraphProperties: {
            fontFamily: 'Noto Nastaliq Urdu',
            fontSize: 20,
            fontWeight: 'bold',
            alignment: 'right',
            lineSpacing: 1.5,
            direction: 'rtl',
            spaceBefore: 12,
            spaceAfter: 8,
          },
        },
        caption: {
          id: 'caption',
          name: 'Caption',
          type: 'paragraph',
          paragraphProperties: {
            fontFamily: 'Noto Nastaliq Urdu',
            fontSize: 12,
            alignment: 'center',
            lineSpacing: 1.4,
            direction: 'rtl',
          },
        },
      },
    },
  },
  {
    id: 'scholarly-naskh',
    nameKey: 'presets.typography.scholarlyNaskh.name',
    descriptionKey: 'presets.typography.scholarlyNaskh.description',
    sampleText: 'تحقیق و تدوین اور عربی و اردو نصوص',
    fontFamily: 'Amiri',
    styleSheet: {
      id: 'style-scholarly-naskh',
      styles: {
        body: {
          id: 'body',
          name: 'Body',
          type: 'paragraph',
          paragraphProperties: {
            fontFamily: 'Amiri',
            fontSize: 16,
            alignment: 'justified',
            lineSpacing: 1.6,
            direction: 'rtl',
            spaceAfter: 8,
          },
        },
        heading1: {
          id: 'heading1',
          name: 'Heading 1',
          type: 'paragraph',
          paragraphProperties: {
            fontFamily: 'Amiri',
            fontSize: 24,
            fontWeight: 'bold',
            alignment: 'center',
            lineSpacing: 1.4,
            direction: 'rtl',
            spaceBefore: 16,
            spaceAfter: 12,
          },
        },
        heading2: {
          id: 'heading2',
          name: 'Heading 2',
          type: 'paragraph',
          paragraphProperties: {
            fontFamily: 'Amiri',
            fontSize: 20,
            fontWeight: 'bold',
            alignment: 'right',
            lineSpacing: 1.4,
            direction: 'rtl',
            spaceBefore: 12,
            spaceAfter: 8,
          },
        },
        caption: {
          id: 'caption',
          name: 'Caption',
          type: 'paragraph',
          paragraphProperties: {
            fontFamily: 'Amiri',
            fontSize: 12,
            alignment: 'center',
            lineSpacing: 1.3,
            direction: 'rtl',
          },
        },
      },
    },
  },
  {
    id: 'modern-nastaliq',
    nameKey: 'presets.typography.modernNastaliq.name',
    descriptionKey: 'presets.typography.modernNastaliq.description',
    sampleText: 'جدید اشاعت اور صاف ستھری طباعت',
    fontFamily: 'Mehr Nastaliq Web',
    styleSheet: {
      id: 'style-modern-nastaliq',
      styles: {
        body: {
          id: 'body',
          name: 'Body',
          type: 'paragraph',
          paragraphProperties: {
            fontFamily: 'Mehr Nastaliq Web',
            fontSize: 15,
            alignment: 'justified',
            lineSpacing: 1.7,
            direction: 'rtl',
            spaceAfter: 8,
          },
        },
        heading1: {
          id: 'heading1',
          name: 'Heading 1',
          type: 'paragraph',
          paragraphProperties: {
            fontFamily: 'Mehr Nastaliq Web',
            fontSize: 22,
            fontWeight: 'bold',
            alignment: 'center',
            lineSpacing: 1.5,
            direction: 'rtl',
            spaceBefore: 16,
            spaceAfter: 12,
          },
        },
        heading2: {
          id: 'heading2',
          name: 'Heading 2',
          type: 'paragraph',
          paragraphProperties: {
            fontFamily: 'Mehr Nastaliq Web',
            fontSize: 18,
            fontWeight: 'bold',
            alignment: 'right',
            lineSpacing: 1.5,
            direction: 'rtl',
            spaceBefore: 12,
            spaceAfter: 8,
          },
        },
        caption: {
          id: 'caption',
          name: 'Caption',
          type: 'paragraph',
          paragraphProperties: {
            fontFamily: 'Mehr Nastaliq Web',
            fontSize: 12,
            alignment: 'center',
            lineSpacing: 1.4,
            direction: 'rtl',
          },
        },
      },
    },
  },
];

export function getTypographyThemeById(id: TypographyThemeId): TypographyThemePreset {
  const preset = TYPOGRAPHY_THEME_PRESETS.find((p) => p.id === id);
  if (!preset) {
    return TYPOGRAPHY_THEME_PRESETS[0]!;
  }
  return preset;
}
