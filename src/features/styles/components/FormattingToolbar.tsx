import React from 'react';
import { View, StyleSheet, Text, Switch } from 'react-native';
import { ProgressiveDisclosure } from '../../../design-system/components/ProgressiveDisclosure';
import { Button } from '../../../design-system/components/Button';
import { tokens } from '../../../design-system/tokens';
import { useTranslation } from 'react-i18next';
import { ParagraphStyle, CharacterStyle } from '../../../domain/styles';

export interface FormattingToolbarProps {
  currentParagraphStyle?: ParagraphStyle;
  currentCharacterStyle?: CharacterStyle;
  onParagraphStyleChange: (updates: Partial<ParagraphStyle>) => void;
  onCharacterStyleChange: (updates: Partial<CharacterStyle>) => void;
}

export const FormattingToolbar = ({
  currentParagraphStyle,
  currentCharacterStyle,
  onParagraphStyleChange,
  onCharacterStyleChange,
}: FormattingToolbarProps) => {
  const { t } = useTranslation();

  const isBold = currentCharacterStyle?.fontWeight === 'bold';
  const isItalic = currentCharacterStyle?.fontStyle === 'italic';
  const isUnderline = currentCharacterStyle?.underline === true;
  const alignment = currentParagraphStyle?.alignment || 'right';
  const direction = currentParagraphStyle?.direction || 'rtl';

  return (
    <View style={styles.container}>
      <ProgressiveDisclosure
        advancedContent={
          <View style={styles.advancedSection}>
            <View style={styles.row}>
              <Text style={styles.label}>{t('formatting.direction')}</Text>
              <View style={styles.buttonGroup}>
                <Button
                  label="RTL"
                  variant={direction === 'rtl' ? 'primary' : 'secondary'}
                  onPress={() => onParagraphStyleChange({ direction: 'rtl' })}
                />
                <Button
                  label="LTR"
                  variant={direction === 'ltr' ? 'primary' : 'secondary'}
                  onPress={() => onParagraphStyleChange({ direction: 'ltr' })}
                />
              </View>
            </View>
            
            <View style={styles.row}>
              <Text style={styles.label}>{t('formatting.keepWithNext')}</Text>
              <Switch
                value={currentParagraphStyle?.keepWithNext || false}
                onValueChange={(val) => onParagraphStyleChange({ keepWithNext: val })}
              />
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>{t('formatting.keepTogether')}</Text>
              <Switch
                value={currentParagraphStyle?.keepTogether || false}
                onValueChange={(val) => onParagraphStyleChange({ keepTogether: val })}
              />
            </View>
          </View>
        }
      >
        <View style={styles.basicSection}>
          {/* Character Formatting */}
          <View style={styles.row}>
            <View style={styles.buttonGroup}>
              <Button
                label={t('formatting.bold', 'B')}
                variant={isBold ? 'primary' : 'secondary'}
                onPress={() => onCharacterStyleChange({ fontWeight: isBold ? 'normal' : 'bold' })}
              />
              <Button
                label={t('formatting.italic', 'I')}
                variant={isItalic ? 'primary' : 'secondary'}
                onPress={() => onCharacterStyleChange({ fontStyle: isItalic ? 'normal' : 'italic' })}
              />
              <Button
                label={t('formatting.underline', 'U')}
                variant={isUnderline ? 'primary' : 'secondary'}
                onPress={() => onCharacterStyleChange({ underline: !isUnderline })}
              />
            </View>
          </View>

          {/* Paragraph Alignment */}
          <View style={styles.row}>
            <View style={styles.buttonGroup}>
              <Button
                label="R"
                variant={alignment === 'right' ? 'primary' : 'secondary'}
                onPress={() => onParagraphStyleChange({ alignment: 'right' })}
              />
              <Button
                label="C"
                variant={alignment === 'center' ? 'primary' : 'secondary'}
                onPress={() => onParagraphStyleChange({ alignment: 'center' })}
              />
              <Button
                label="L"
                variant={alignment === 'left' ? 'primary' : 'secondary'}
                onPress={() => onParagraphStyleChange({ alignment: 'left' })}
              />
              <Button
                label="J"
                variant={alignment === 'justified' ? 'primary' : 'secondary'}
                onPress={() => onParagraphStyleChange({ alignment: 'justified' })}
              />
            </View>
          </View>
        </View>
      </ProgressiveDisclosure>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: tokens.spacing[16],
    backgroundColor: tokens.colors.light.background,
    borderTopWidth: 1,
    borderTopColor: tokens.colors.light.border,
  },
  basicSection: {
    gap: tokens.spacing[16],
  },
  advancedSection: {
    gap: tokens.spacing[16],
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: tokens.spacing[8],
  },
  label: {
    ...tokens.typography.roles.label,
    color: tokens.colors.light.text,
  },
});
