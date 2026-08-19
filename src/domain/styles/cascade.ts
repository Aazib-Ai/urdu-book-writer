import { ParagraphStyle, CharacterStyle, StyleSheet, NamedStyle } from './index';

export interface StyleCache {
  resolvedParagraphStyles: Map<string, ParagraphStyle>;
  resolvedCharacterStyles: Map<string, CharacterStyle>;
}

export const APP_FALLBACK_PARAGRAPH_STYLE: ParagraphStyle = {
  fontFamily: 'system-ui',
  fontSize: 16,
  direction: 'rtl',
  alignment: 'right',
  lineSpacing: 1.5,
};

export const APP_FALLBACK_CHARACTER_STYLE: CharacterStyle = {
  textColor: '#000000',
};

export function detectCycle(styleId: string, styleSheet: StyleSheet): boolean {
  const visited = new Set<string>();
  let currentId: string | undefined = styleId;

  while (currentId) {
    if (visited.has(currentId)) {
      return true;
    }
    visited.add(currentId);
    
    const style: NamedStyle | undefined = styleSheet.styles[currentId];
    if (!style) {
      break;
    }
    currentId = style.basedOnId;
  }

  return false;
}

export function resolveParagraphStyle(
  styleId: string | undefined,
  styleSheet: StyleSheet,
  documentDefaults?: ParagraphStyle,
  cache?: StyleCache
): ParagraphStyle {
  if (!styleId) {
    return { ...APP_FALLBACK_PARAGRAPH_STYLE, ...documentDefaults };
  }

  if (cache?.resolvedParagraphStyles.has(styleId)) {
    return cache.resolvedParagraphStyles.get(styleId)!;
  }

  if (detectCycle(styleId, styleSheet)) {
    console.warn(`Cycle detected in style inheritance for style ID: ${styleId}`);
    return { ...APP_FALLBACK_PARAGRAPH_STYLE, ...documentDefaults };
  }

  const inheritanceChain: ParagraphStyle[] = [];
  let currentId: string | undefined = styleId;

  while (currentId) {
    const style: NamedStyle | undefined = styleSheet.styles[currentId];
    if (style && style.type === 'paragraph' && style.paragraphProperties) {
      inheritanceChain.push(style.paragraphProperties);
    }
    currentId = style?.basedOnId;
  }

  // Base fallback -> Document Defaults -> Oldest Parent -> ... -> Target Style
  let resolved: ParagraphStyle = { ...APP_FALLBACK_PARAGRAPH_STYLE, ...documentDefaults };
  
  for (let i = inheritanceChain.length - 1; i >= 0; i--) {
    resolved = { ...resolved, ...inheritanceChain[i] };
  }

  if (cache) {
    cache.resolvedParagraphStyles.set(styleId, resolved);
  }

  return resolved;
}

export function resolveCharacterStyle(
  styleId: string | undefined,
  styleSheet: StyleSheet,
  cache?: StyleCache
): CharacterStyle {
  if (!styleId) {
    return { ...APP_FALLBACK_CHARACTER_STYLE };
  }

  if (cache?.resolvedCharacterStyles.has(styleId)) {
    return cache.resolvedCharacterStyles.get(styleId)!;
  }

  if (detectCycle(styleId, styleSheet)) {
    console.warn(`Cycle detected in style inheritance for style ID: ${styleId}`);
    return { ...APP_FALLBACK_CHARACTER_STYLE };
  }

  const inheritanceChain: CharacterStyle[] = [];
  let currentId: string | undefined = styleId;

  while (currentId) {
    const style: NamedStyle | undefined = styleSheet.styles[currentId];
    if (style && style.characterProperties) {
      inheritanceChain.push(style.characterProperties);
    }
    currentId = style?.basedOnId;
  }

  let resolved: CharacterStyle = { ...APP_FALLBACK_CHARACTER_STYLE };
  
  for (let i = inheritanceChain.length - 1; i >= 0; i--) {
    resolved = { ...resolved, ...inheritanceChain[i] };
  }

  if (cache) {
    cache.resolvedCharacterStyles.set(styleId, resolved);
  }

  return resolved;
}

export function mergeParagraphStyles(
  base: ParagraphStyle,
  overrides?: ParagraphStyle
): ParagraphStyle {
  if (!overrides) return { ...base };
  return { ...base, ...overrides };
}

export function mergeCharacterStyles(
  base: CharacterStyle,
  overrides?: CharacterStyle,
  localAttributes?: CharacterStyle
): CharacterStyle {
  return { ...base, ...overrides, ...localAttributes };
}
