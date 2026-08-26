import { PagePresetId } from '../page-presets';
import { PageBorderStyle } from './page-borders';
import { PageNumberStyle, PageNumberDecoration } from '../../utils/numerals';

export type PaperThemeId = 'white' | 'ivory' | 'parchment' | 'dark';

export interface PaperTheme {
  id: PaperThemeId;
  nameUrdu: string;
  nameEn: string;
  backgroundColor: string;
  textColor: string;
  borderColor: string;
  accentColor: string;
  screenBackground: string;
}

export const PAPER_THEMES: PaperTheme[] = [
  {
    id: 'white',
    nameUrdu: 'معیاری سفید',
    nameEn: 'Standard White',
    backgroundColor: '#FFFFFF',
    textColor: '#111111',
    borderColor: '#222222',
    accentColor: '#1A535C',
    screenBackground: '#F0F2F5',
  },
  {
    id: 'ivory',
    nameUrdu: 'کتابی چموئس / کریم',
    nameEn: 'Scholarly Ivory (Chamois)',
    backgroundColor: '#FAF6EB',
    textColor: '#1E1B18',
    borderColor: '#5C4033',
    accentColor: '#8C2D19',
    screenBackground: '#E8E3D5',
  },
  {
    id: 'parchment',
    nameUrdu: 'قدیم زردی مائل',
    nameEn: 'Antique Parchment',
    backgroundColor: '#F4EEDD',
    textColor: '#2C2218',
    borderColor: '#704214',
    accentColor: '#964B00',
    screenBackground: '#DDD6C1',
  },
  {
    id: 'dark',
    nameUrdu: 'نائٹ ریڈنگ',
    nameEn: 'Night Reading',
    backgroundColor: '#1E1E1E',
    textColor: '#EAEAEA',
    borderColor: '#555555',
    accentColor: '#4ECDC4',
    screenBackground: '#121212',
  },
];

export type PageNumberPosition =
  | 'bottom-center'
  | 'bottom-outer'
  | 'bottom-inner'
  | 'top-center'
  | 'top-outer';

export interface BorderColorOption {
  id: string;
  nameUrdu: string;
  color: string;
}

export const BORDER_COLOR_OPTIONS: BorderColorOption[] = [
  { id: 'black', nameUrdu: 'سیاہ (Black)', color: '#1A1A1A' },
  { id: 'gold', nameUrdu: 'سنہری اوکر (Gold)', color: '#B8860B' },
  { id: 'navy', nameUrdu: 'گہرا نیلا (Navy)', color: '#1B365D' },
  { id: 'crimson', nameUrdu: 'شاہی سرخ (Crimson)', color: '#8B0000' },
  { id: 'forest', nameUrdu: 'زمردی سبز (Emerald)', color: '#1B4D3E' },
];

export interface PageAppearanceConfig {
  pageSizePresetId: PagePresetId;
  borderStyle: PageBorderStyle;
  borderColor: string;
  paperTheme: PaperThemeId;
  fontFamily: string;
  fontSizeScale: number; // e.g. 1.0 (multiplier)
  lineSpacing: number; // e.g. 1.8 (line height multiplier)
  pageNumberStyle: PageNumberStyle;
  pageNumberPosition: PageNumberPosition;
  pageNumberDecoration: PageNumberDecoration;
  showPageNumberOnFirstPage: boolean;
  startPageNumber: number;
}

export const DEFAULT_PAGE_APPEARANCE: PageAppearanceConfig = {
  pageSizePresetId: 'demy-8vo',
  borderStyle: 'islamic-arabesque',
  borderColor: '#1A1A1A',
  paperTheme: 'ivory',
  fontFamily: 'Noto Nastaliq Urdu',
  fontSizeScale: 1.0,
  lineSpacing: 1.8,
  pageNumberStyle: 'urdu',
  pageNumberPosition: 'bottom-center',
  pageNumberDecoration: 'parentheses',
  showPageNumberOnFirstPage: false,
  startPageNumber: 1,
};

export function getPaperTheme(id: PaperThemeId): PaperTheme {
  return PAPER_THEMES.find((p) => p.id === id) || PAPER_THEMES[0]!;
}
