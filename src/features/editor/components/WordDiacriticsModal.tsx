import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { DiacriticsService } from '../services/diacritics-service';

export interface WordDiacriticsModalProps {
  visible: boolean;
  word: string;
  onClose: () => void;
  onApply: (updatedWord: string) => void;
}

const DIACRITICS = [
  { label: 'زبر', mark: '\u064E' },
  { label: 'زیر', mark: '\u0650' },
  { label: 'پیش', mark: '\u064F' },
  { label: 'تشدید', mark: '\u0651' },
  { label: 'جزم', mark: '\u0652' },
  { label: 'کھڑا زبر', mark: '\u0670' },
  { label: 'کھڑی زیر', mark: '\u0656' },
  { label: 'الٹا پیش', mark: '\u0657' },
  { label: 'دو زبر', mark: '\u064B' },
  { label: 'دو زیر', mark: '\u064D' },
  { label: 'دو پیش', mark: '\u064C' },
  { label: 'ہمزہ', mark: '\u0654' },
];

export const WordDiacriticsModal: React.FC<WordDiacriticsModalProps> = ({
  visible,
  word,
  onClose,
  onApply,
}) => {
  const [letters, setLetters] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    if (visible && word) {
      const decomposed = DiacriticsService.decompose(word);
      setLetters(decomposed);
      if (decomposed.length > 0) {
        setSelectedIndex(decomposed.length - 1); // Select rightmost by default
      }
    }
  }, [visible, word]);

  const livePreview = useMemo(() => letters.join(''), [letters]);

  const handleApplyDiacritic = (mark: string) => {
    if (selectedIndex === null) return;
    const newLetters = [...letters];
    // Strip existing marks and add the new one, or just append? 
    // Standard approach: just append to allow shadda + zabar, but maybe simple append is enough
    newLetters[selectedIndex] += mark;
    setLetters(newLetters);
  };

  const handleRemoveDiacritics = () => {
    // Strip diacritics from all letters
    const stripped = letters.map(l => l.replace(/[\u064B-\u065F\u0670\u0654\u0656\u0657]/g, ''));
    setLetters(stripped);
  };

  const handleAutoTashkeel = () => {
    const autoWord = DiacriticsService.autoTashkeel(letters.join(''));
    setLetters(DiacriticsService.decompose(autoWord));
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.container}>
          
          <View style={styles.header}>
            <Text style={styles.title}>اعراب</Text>
            <TouchableOpacity onPress={onClose} accessibilityLabel="Close">
              <Text style={styles.closeBtn}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.previewContainer}>
            <Text style={styles.previewText} testID="live-preview">{livePreview}</Text>
          </View>

          <View style={styles.lettersContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.lettersScroll}>
              {letters.map((char, index) => (
                <TouchableOpacity
                  key={index}
                  style={[styles.letterTile, selectedIndex === index && styles.letterTileActive]}
                  onPress={() => setSelectedIndex(index)}
                  accessibilityLabel={`Select letter ${char}`}
                >
                  <Text style={[styles.letterText, selectedIndex === index && styles.letterTextActive]}>
                    {char}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.diacriticsGrid}>
            {DIACRITICS.map(d => (
              <TouchableOpacity
                key={d.mark}
                style={styles.diacriticBtn}
                onPress={() => handleApplyDiacritic(d.mark)}
                accessibilityLabel={`Apply ${d.label}`}
              >
                <Text style={styles.diacriticMark}>◌{d.mark}</Text>
                <Text style={styles.diacriticLabel}>{d.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.actionBtn} onPress={handleRemoveDiacritics}>
              <Text style={styles.actionText}>اعراب ہٹائیں</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn} onPress={handleAutoTashkeel}>
              <Text style={styles.actionText}>خودکار اعراب</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, styles.primaryBtn]} onPress={() => onApply(livePreview)}>
              <Text style={[styles.actionText, styles.primaryText]}>شامل کریں</Text>
            </TouchableOpacity>
          </View>

        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Noto Nastaliq Urdu',
    color: '#163E2B',
  },
  closeBtn: {
    fontSize: 20,
    color: '#5D6D65',
    padding: 8,
  },
  previewContainer: {
    alignItems: 'center',
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#F3F7EF',
    borderRadius: 8,
  },
  previewText: {
    fontSize: 48,
    fontFamily: 'Noto Nastaliq Urdu',
    color: '#163E2B',
  },
  lettersContainer: {
    marginBottom: 16,
  },
  lettersScroll: {
    flexDirection: 'row-reverse',
    gap: 8,
    paddingHorizontal: 8,
  },
  letterTile: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: '#F3F7EF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  letterTileActive: {
    borderColor: '#163E2B',
    backgroundColor: '#E2E8DE',
  },
  letterText: {
    fontSize: 24,
    fontFamily: 'Noto Nastaliq Urdu',
    color: '#163E2B',
  },
  letterTextActive: {
    color: '#163E2B',
  },
  diacriticsGrid: {
    flexDirection: 'row-reverse',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    marginBottom: 24,
  },
  diacriticBtn: {
    width: '23%',
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE5D7',
    borderRadius: 8,
    alignItems: 'center',
  },
  diacriticMark: {
    fontSize: 24,
    color: '#163E2B',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  diacriticLabel: {
    fontSize: 10,
    color: '#5D6D65',
    fontFamily: 'Noto Nastaliq Urdu',
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#F3F7EF',
    alignItems: 'center',
  },
  primaryBtn: {
    backgroundColor: '#163E2B',
  },
  actionText: {
    fontFamily: 'Noto Nastaliq Urdu',
    color: '#163E2B',
    fontSize: 14,
  },
  primaryText: {
    color: '#FFFFFF',
  },
});
