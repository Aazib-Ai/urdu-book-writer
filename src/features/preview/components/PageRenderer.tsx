import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PageScene, PageElement, TextRunElement, LineElement, ImageElement, HeaderFooterElement, PageNumberElement } from '../../../domain/pagination/page-scene';

export interface PageRendererProps {
  page: PageScene;
  scale: number;
  showGuides?: boolean;
}

export const PageRenderer: React.FC<PageRendererProps> = ({ page, scale, showGuides = false }) => {
  const scaledValue = (val: number) => val * scale;
  
  const renderElement = (el: PageElement, index: number) => {
    switch (el.type) {
      case 'TextRun':
        return (
          <Text
            key={index}
            style={{
              position: 'absolute',
              left: scaledValue(el.x),
              top: scaledValue(el.y),
              fontFamily: el.fontFamily,
              fontSize: scaledValue(el.fontSize),
              color: el.color || '#000',
              direction: el.direction === 'rtl' ? 'rtl' : 'ltr',
            }}
          >
            {el.text}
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
              backgroundColor: el.color || '#000',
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
              backgroundColor: '#e0e0e0', // Placeholder for image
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
              fontFamily: el.fontFamily,
              fontSize: el.fontSize ? scaledValue(el.fontSize) : scaledValue(12),
              color: el.color || '#000',
            }}
          >
            {el.content}
          </Text>
        );
      case 'PageNumber':
        return (
          <Text
            key={index}
            style={{
              position: 'absolute',
              left: scaledValue(el.x),
              top: scaledValue(el.y),
              fontFamily: el.fontFamily,
              fontSize: el.fontSize ? scaledValue(el.fontSize) : scaledValue(12),
              color: el.color || '#000',
            }}
          >
            {el.format === 'eastern-arabic' 
              ? el.number.toLocaleString('ar-EG') 
              : el.number.toString()}
          </Text>
        );
      default:
        return null;
    }
  };

  return (
    <View style={[
      styles.pageContainer,
      {
        width: scaledValue(page.trimBox.width),
        height: scaledValue(page.trimBox.height),
      }
    ]}>
      {page.elements.map(renderElement)}
      
      {showGuides && (
        <>
          <View
            style={[
              styles.guide,
              styles.contentAreaGuide,
              {
                left: scaledValue(page.contentArea.x),
                top: scaledValue(page.contentArea.y),
                width: scaledValue(page.contentArea.width),
                height: scaledValue(page.contentArea.height),
              }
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
              }
            ]}
          />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  pageContainer: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    margin: 16,
    overflow: 'hidden',
  },
  guide: {
    position: 'absolute',
    borderWidth: 1,
  },
  contentAreaGuide: {
    borderColor: 'blue',
    borderStyle: 'dashed',
  },
  bleedBoxGuide: {
    borderColor: 'red',
  },
});
