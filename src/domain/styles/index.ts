export type StyleType = 'paragraph' | 'character';

export interface ParagraphStyle {
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  fontStyle?: string;
  textColor?: string;
  backgroundColor?: string;
  alignment?: 'right' | 'left' | 'center' | 'justified';
  lineSpacing?: number;
  spaceBefore?: number;
  spaceAfter?: number;
  firstLineIndent?: number;
  direction?: 'rtl' | 'ltr';
  keepWithNext?: boolean;
  keepTogether?: boolean;
}

export interface CharacterStyle {
  fontFamily?: string;
  fontSize?: number;
  fontWeight?: string;
  fontStyle?: string;
  textColor?: string;
  backgroundColor?: string;
  letterSpacing?: number;
  scriptHint?: string;
  underline?: boolean;
}

export interface NamedStyle {
  id: string;
  name: string;
  type: StyleType;
  basedOnId?: string;
  paragraphProperties?: ParagraphStyle;
  characterProperties?: CharacterStyle;
  isDefault?: boolean;
}

export interface StyleSheet {
  id: string;
  styles: Record<string, NamedStyle>;
}
