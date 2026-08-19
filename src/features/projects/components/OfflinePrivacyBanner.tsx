import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { tokens } from '../../../design-system/tokens';
import { useTranslation } from 'react-i18next';
import { useRTL } from '../../../localization/bidi';

export const OfflinePrivacyBanner: React.FC = () => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();

  return (
    <View
      style={styles.container}
      accessible
      accessibilityRole="summary"
      accessibilityLabel={t('library.privacyBanner')}
    >
      <View style={[styles.contentRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>✓</Text>
        </View>
        <Text style={[styles.text, { textAlign: isRTL ? 'right' : 'left' }]}>
          {t('library.privacyBanner')}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#E8F5E9',
    borderRadius: tokens.layout.radius.medium,
    borderWidth: 1,
    borderColor: '#C8E6C9',
    paddingHorizontal: tokens.spacing[16],
    paddingVertical: tokens.spacing[12],
    marginBottom: tokens.spacing[16],
  },
  contentRow: {
    alignItems: 'center',
    gap: tokens.spacing[12],
  },
  badge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2E7D32',
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 12,
  },
  text: {
    flex: 1,
    fontSize: tokens.typography.roles.caption.fontSize,
    lineHeight: 18,
    color: '#1B5E20',
    fontWeight: '500',
  },
});
