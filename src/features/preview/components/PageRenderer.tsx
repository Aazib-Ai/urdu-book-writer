import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import {
  PageScene,
  PageElement,
} from '../../../domain/pagination/page-scene';
import { PageBorderRenderer } from './PageBorderRenderer';
import { PageBorderStyle } from '../../../domain/pagination/page-borders';
import {
  formatPageNumber,
  PageNumberStyle,
  PageNumberDecoration,
} from '../../../utils/numerals';
import {
  PaperThemeId,
  getPaperTheme,
} from '../../../domain/pagination/page-appearance';

export interface PageRendererProps {
  page: PageScene;
  scale: number;
  showGuides?: boolean;
  borderStyle?: PageBorderStyle;
  borderColor?: string;
  paperTheme?: PaperThemeId;
  pageNumberStyle?: PageNumberStyle;
  pageNumberDecoration?: PageNumberDecoration;
  diacriticColor?: string;
  enableDiacriticColor?: boolean;
}

const ARABIC_DIACRITICS_REGEX = /([\u064B-\u065F\u0670\u06D6-\u06ED])/;

export function renderUrduTextWithDiacritics(
  text: string,
  baseColor: string,
  diacriticColor: string = '#DC2626',
  enableDiacriticColor: boolean = false,
) {
  if (!enableDiacriticColor || !ARABIC_DIACRITICS_REGEX.test(text)) {
    return text;
  }

  const parts = text.split(/([\u064B-\u065F\u0670\u06D6-\u06ED])/g);
  return parts.map((part, i) => {
    if (/^[\u064B-\u065F\u0670\u06D6-\u06ED]$/.test(part)) {
      return (
        <Text key={i} style={{ color: diacriticColor, fontWeight: '700' }}>
          {part}
        </Text>
      );
    }
    return part;
  });
}

export const PageRenderer: React.FC<PageRendererProps> = ({
  page,
  scale,
  showGuides = false,
  borderStyle = 'islamic-arabesque',
  borderColor = '#1A1A1A',
  paperTheme = 'ivory',
  pageNumberStyle = 'urdu',
  pageNumberDecoration = 'parentheses',
  diacriticColor = '#DC2626',
  enableDiacriticColor = false,
}) => {
  const scaledValue = (val: number) => val * scale;

  const resolvedBorderStyle = page.borderStyle || borderStyle;
  const resolvedBorderColor = page.borderColor || borderColor;
  const resolvedThemeId = (page.paperTheme as PaperThemeId) || paperTheme || 'ivory';
  const theme = getPaperTheme(resolvedThemeId);

  const renderElement = (el: PageElement, index: number) => {
    switch (el.type) {
      case 'TextRun':
        const isRtl = el.direction !== 'ltr';
        const textAlign: 'auto' | 'left' | 'right' | 'center' | 'justify' =
          el.alignment === 'justified'
            ? 'justify'
            : (el.alignment as 'left' | 'right' | 'center' | undefined) ||
              (isRtl ? 'right' : 'left');
        // Span contentArea.width if el.width is undefined
        const textWidth = el.width ? scaledValue(el.width) : scaledValue(page.contentArea.width);
        const textColor = el.color || theme.textColor;

        return (
          <Text
            key={index}
            style={{
              position: 'absolute',
              left: scaledValue(el.x),
              top: scaledValue(el.y),
              width: textWidth,
              fontFamily: el.fontFamily || 'Noto Nastaliq Urdu',
              fontSize: scaledValue(el.fontSize),
              lineHeight: scaledValue(el.fontSize * 1.8),
              color: textColor,
              writingDirection: isRtl ? 'rtl' : 'ltr',
              textAlign: textAlign,
              includeFontPadding: true, // Prevents clipping of ascenders/descenders in Nastaliq
            }}
          >
            {renderUrduTextWithDiacritics(
              el.text,
              textColor,
              diacriticColor,
              enableDiacriticColor,
            )}
          </Text>
        );
      case 'Line':
        return (
          <View
            key={index}
            style={{
              position: 'absolute',
              left: scaledValue(Math.min(el.x1, el.x2)),
              top: scaledValue(Math.min(el.y1, el.y2)),
              width: scaledValue(Math.max(el.x2 - el.x1, el.thickness)),
              height: scaledValue(Math.max(el.y2 - el.y1, el.thickness)),
              backgroundColor: el.color || resolvedBorderColor || theme.borderColor,
            }}
          />
        );
      case 'Image':
        return (
          <View
            key={index}
            style={{
              position: 'absolute',
              left: scaledValue(el.x),
              top: scaledValue(el.y),
              width: scaledValue(el.width),
              height: scaledValue(el.height),
              backgroundColor: resolvedThemeId === 'dark' ? '#333333' : '#E0E0E0',
              borderRadius: 4,
              borderWidth: 1,
              borderColor: resolvedBorderColor || theme.borderColor,
            }}
          />
        );
      case 'HeaderFooter':
        return (
          <Text
            key={index}
            style={{
              position: 'absolute',
              left: scaledValue(el.x),
              top: scaledValue(el.y),
              width: scaledValue(el.width),
              height: scaledValue(el.height),
              fontFamily: el.fontFamily || 'Noto Nastaliq Urdu',
              fontSize: el.fontSize ? scaledValue(el.fontSize) : scaledValue(11),
              color: el.color || theme.textColor,
              textAlign: 'center',
              writingDirection: 'rtl',
            }}
          >
            {el.content}
          </Text>
        );
      case 'PageNumber':
        const styleToUse = el.numberStyle || pageNumberStyle;
        const decorToUse = el.decoration || pageNumberDecoration;
        const formattedNumber = formatPageNumber(el.number, styleToUse, decorToUse);
        const numWidth = el.width ? scaledValue(el.width) : scaledValue(80);

        return (
          <Text
            key={index}
            style={{
              position: 'absolute',
              left: scaledValue(el.x),
              top: scaledValue(el.y),
              width: numWidth,
              fontFamily: el.fontFamily || 'Noto Nastaliq Urdu',
              fontSize: el.fontSize ? scaledValue(el.fontSize) : scaledValue(12),
              color: el.color || resolvedBorderColor || theme.textColor,
              textAlign: 'center',
              writingDirection: 'rtl',
              fontWeight: '500',
            }}
          >
            {formattedNumber}
          </Text>
        );
      default:
        return null;
    }
  };

  return (
    <View
      style={[
        styles.pageContainer,
        {
          width: scaledValue(page.trimBox.width),
          height: scaledValue(page.trimBox.height),
          backgroundColor: theme.backgroundColor,
          borderColor: resolvedBorderColor || theme.borderColor,
        },
      ]}
    >
      {resolvedBorderStyle !== 'none' && (
        <PageBorderRenderer
          style={resolvedBorderStyle}
          trimBox={page.trimBox}
          scale={scale}
          color={resolvedBorderColor || theme.borderColor}
        />
      )}

      {page.elements.map(renderElement)}

      {showGuides && (
        <>
          <View
            style={[
              styles.guide,
              styles.trimBoxGuide,
              {
                left: 0,
                top: 0,
                width: scaledValue(page.trimBox.width),
                height: scaledValue(page.trimBox.height),
              },
            ]}
          />
          <View
            style={[
              styles.guide,
              styles.contentAreaGuide,
              {
                left: scaledValue(page.contentArea.x),
                top: scaledValue(page.contentArea.y),
                width: scaledValue(page.contentArea.width),
                height: scaledValue(page.contentArea.height),
              },
            ]}
          />
          <View
            style={[
              styles.guide,
              styles.bleedBoxGuide,
              {
                left: scaledValue(page.bleedBox.x - page.trimBox.x),
                top: scaledValue(page.bleedBox.y - page.trimBox.y),
                width: scaledValue(page.bleedBox.width),
                height: scaledValue(page.bleedBox.height),
              },
            ]}
          />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  pageContainer: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 5,
    margin: 12,
    overflow: 'hidden',
    borderRadius: 2,
    borderWidth: 0.5,
  },
  guide: {
    position: 'absolute',
    borderWidth: 1,
  },
  trimBoxGuide: {
    borderColor: '#10B981', // Green for trim box
    borderStyle: 'dashed',
  },
  contentAreaGuide: {
    borderColor: '#3B82F6', // Blue for content area
    borderStyle: 'dashed',
  },
  bleedBoxGuide: {
    borderColor: '#EF4444', // Red for bleed box
    borderStyle: 'dashed',
  },
});

