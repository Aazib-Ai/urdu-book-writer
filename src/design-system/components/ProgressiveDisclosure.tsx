import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, LayoutAnimation } from 'react-native';
import { tokens } from '../tokens';
import { useTranslation } from 'react-i18next';

export interface ProgressiveDisclosureProps {
  children: React.ReactNode;
  advancedContent: React.ReactNode;
}

export const ProgressiveDisclosure = ({
  children,
  advancedContent,
}: ProgressiveDisclosureProps) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const { t } = useTranslation();

  const toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsExpanded(!isExpanded);
  };

  return (
    <View style={styles.container}>
      <View style={styles.basicContent}>{children}</View>
      <TouchableOpacity
        style={styles.toggle}
        onPress={toggleExpand}
        accessibilityRole="button"
        accessibilityState={{ expanded: isExpanded }}
        accessibilityLabel={t('actions.advanced')}
      >
        <Text style={styles.toggleText}>
          {t('actions.advanced')} {isExpanded ? '▲' : '▼'}
        </Text>
      </TouchableOpacity>
      {isExpanded && <View style={styles.advancedContent}>{advancedContent}</View>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  basicContent: {
    marginBottom: tokens.spacing[8],
  },
  toggle: {
    minHeight: tokens.layout.touchTarget.min,
    justifyContent: 'center',
    paddingVertical: tokens.spacing[8],
  },
  toggleText: {
    color: tokens.colors.light.primary,
    fontSize: tokens.typography.roles.label.fontSize,
    fontWeight: '500',
  },
  advancedContent: {
    marginTop: tokens.spacing[16],
    paddingTop: tokens.spacing[16],
    borderTopWidth: 1,
    borderTopColor: tokens.colors.light.border,
  },
});
