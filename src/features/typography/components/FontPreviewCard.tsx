import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FontMetadata } from '../../../domain/fonts';

interface FontPreviewCardProps {
  font: FontMetadata;
  onPress?: () => void;
}

export const FontPreviewCard: React.FC<FontPreviewCardProps> = ({ font, onPress }) => {
  // The requirement states to show:
  // - font name
  // - sample Urdu text (بسم اللہ الرحمن الرحیم)
  // - script badge
  return (
    <View style={styles.card} onTouchEnd={onPress}>
      <View style={styles.header}>
        <Text style={styles.fontName}>{font.name}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{font.scriptSupport}</Text>
        </View>
      </View>

      <View style={styles.previewContainer}>
        {/* 
                  Note: The actual font family application would require the font 
                  to be loaded in RN. We assume the style will apply it if available.
                  The requirement strictly forbids visual-order text reversal here.
                */}
        <Text style={[styles.sampleText, { fontFamily: font.name }]}>بسم اللہ الرحمن الرحیم</Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.metaText}>{font.source === 'bundled' ? 'Bundled' : 'Custom'}</Text>
        {font.source === 'imported' && (
          <Text style={styles.metaText}>{(font.fileSize / 1024 / 1024).toFixed(2)} MB</Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    minHeight: 48, // Minimum touch target 48dp
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  fontName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333333',
  },
  badge: {
    backgroundColor: '#E0E0E0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 12,
    color: '#666666',
    textTransform: 'uppercase',
  },
  previewContainer: {
    paddingVertical: 16,
    alignItems: 'center',
    backgroundColor: '#F9F9F9',
    borderRadius: 4,
  },
  sampleText: {
    fontSize: 24,
    color: '#000000',
    textAlign: 'right',
    // Must rely on OS level HarfBuzz shaping, no manual reversal
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  metaText: {
    fontSize: 12,
    color: '#999999',
  },
});
