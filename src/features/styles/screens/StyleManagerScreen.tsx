import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TextStyle } from 'react-native';
import { useTranslation } from 'react-i18next';
import { tokens } from '../../../design-system/tokens';
import { Button } from '../../../design-system/components/Button';
import { StyleSheet as DomainStyleSheet, NamedStyle } from '../../../domain/styles';

export interface StyleManagerScreenProps {
  styleSheet: DomainStyleSheet;
  onStyleCreate: (style: NamedStyle) => void;
  onStyleUpdate: (id: string, updates: Partial<NamedStyle>) => void;
  onStyleDelete: (id: string) => void;
}

export const StyleManagerScreen = ({
  styleSheet,
  onStyleCreate,
  onStyleUpdate,
  onStyleDelete,
}: StyleManagerScreenProps) => {
  const { t } = useTranslation();
  const stylesList = Object.values(styleSheet.styles);

  const [selectedStyleId, setSelectedStyleId] = useState<string | null>(null);

  const handleCreate = () => {
    const newStyle: NamedStyle = {
      id: `style-${Date.now()}`,
      name: t('styles.newStyle', 'New Style'),
      type: 'paragraph',
      paragraphProperties: {
        fontSize: 16,
        direction: 'rtl',
      },
    };
    onStyleCreate(newStyle);
  };

  const selectedStyle = selectedStyleId ? styleSheet.styles[selectedStyleId] : null;

  return (
    <View style={styles.container}>
      <View style={styles.sidebar}>
        <Button label={t('actions.create')} onPress={handleCreate} />
        <FlatList
          data={stylesList}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.styleItem}>
              <Text
                style={[styles.styleName, selectedStyleId === item.id && styles.selected]}
                onPress={() => setSelectedStyleId(item.id)}
              >
                {item.name}
              </Text>
            </View>
          )}
        />
      </View>
      <View style={styles.main}>
        {selectedStyle ? (
          <View style={styles.editor}>
            <Text style={styles.header}>{selectedStyle.name}</Text>

            <View style={styles.previewPanel}>
              <Text
                style={[
                  styles.previewText,
                  selectedStyle.type === 'paragraph'
                    ? {
                        fontSize: selectedStyle.paragraphProperties?.fontSize,
                        fontWeight: selectedStyle.paragraphProperties
                          ?.fontWeight as TextStyle['fontWeight'],
                      }
                    : {
                        fontSize: selectedStyle.characterProperties?.fontSize,
                        fontWeight: selectedStyle.characterProperties
                          ?.fontWeight as TextStyle['fontWeight'],
                      },
                ]}
              >
                {t('styles.previewSample', 'یہ اردو کا ایک نمونہ ہے۔')}
              </Text>
            </View>

            <Text style={styles.sectionTitle}>{t('styles.properties', 'پراپرٹیز')}</Text>
            <Text style={styles.propertyInfo}>
              {selectedStyle.type === 'paragraph'
                ? `Font: ${selectedStyle.paragraphProperties?.fontFamily || 'Default'}, Size: ${selectedStyle.paragraphProperties?.fontSize || 14}`
                : `Font: ${selectedStyle.characterProperties?.fontFamily || 'Default'}, Size: ${selectedStyle.characterProperties?.fontSize || 14}`}
            </Text>

            {!selectedStyle.isDefault && (
              <Button
                label={t('actions.delete')}
                variant="secondary"
                onPress={() => {
                  onStyleDelete(selectedStyle.id);
                  setSelectedStyleId(null);
                }}
              />
            )}
          </View>
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              {t('styles.selectToEdit', 'ترمیم کے لیے کوئی انداز منتخب کریں۔')}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: tokens.colors.light.background,
  },
  sidebar: {
    width: 250,
    borderRightWidth: 1,
    borderRightColor: tokens.colors.light.border,
    padding: tokens.spacing[16],
  },
  main: {
    flex: 1,
    padding: tokens.spacing[24],
  },
  styleItem: {
    minHeight: tokens.layout.touchTarget.min,
    justifyContent: 'center',
    paddingHorizontal: tokens.spacing[8],
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.light.border,
  },
  styleName: {
    ...tokens.typography.roles.body,
  },
  styleItemText: {
    ...tokens.typography.roles.body,
  },
  selected: {
    fontWeight: 'bold',
    color: tokens.colors.light.primary,
  },
  editor: {
    gap: tokens.spacing[16],
  },
  header: {
    ...tokens.typography.roles.heading1,
  },
  sectionTitle: {
    ...tokens.typography.roles.heading2,
    marginTop: tokens.spacing[12],
  },
  propertyInfo: {
    ...tokens.typography.roles.bodySmall,
    color: tokens.colors.light.textSecondary,
  },
  previewPanel: {
    padding: tokens.spacing[16],
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    minHeight: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewText: {
    color: '#000',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    ...tokens.typography.roles.body,
    color: tokens.colors.light.textSecondary,
  },
});
