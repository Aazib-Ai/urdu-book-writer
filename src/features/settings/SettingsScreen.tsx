import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Switch, TouchableOpacity } from 'react-native';
import { useTranslation } from 'react-i18next';
import { tokens } from '../../design-system/tokens';
import { Button } from '../../design-system/components/Button';
import { useRTL } from '../../localization/bidi';
import i18n from '../../localization/i18n';

export const SettingsScreen = () => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();
  const [isUrdu, setIsUrdu] = useState(isRTL);

  const toggleLanguage = async () => {
    const newLang = isUrdu ? 'en' : 'ur';
    await i18n.changeLanguage(newLang);
    setIsUrdu(!isUrdu);
  };

  const handleClearCache = () => {
    // In a real app we'd clear actual caches.
    // For hardening we just demonstrate the accessible flow.
    Alert.alert(
      t('settings.clearCache'),
      t('settings.cacheCleared'),
      [{ text: 'OK', style: 'default' }],
      { cancelable: true }
    );
  };

  const showLicenses = () => {
    // Basic demonstration of about/licenses section
    Alert.alert(
      t('settings.licenses'),
      'Bundled Fonts:\n- Amiri (OFL)\n- Jameel Noori Nastaleeq (Custom/Free)\n- Noto Nastaliq Urdu (OFL)\n- Noto Sans Arabic (OFL)'
    );
  };

  const textAlign = isRTL ? 'right' : 'left';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={[styles.header, { textAlign }]} accessibilityRole="header">
        {t('settings.title')}
      </Text>

      <View style={styles.section}>
        <View style={styles.row}>
          <Text style={[styles.label, { textAlign }]}>{t('settings.language')}</Text>
          <View style={styles.switchContainer}>
            <Text style={styles.langText}>EN</Text>
            <Switch
              value={isUrdu}
              onValueChange={toggleLanguage}
              accessibilityRole="switch"
              accessibilityLabel={t('settings.language')}
              accessibilityState={{ checked: isUrdu }}
            />
            <Text style={styles.langText}>اردو</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { textAlign }]} accessibilityRole="header">
          {t('settings.about')}
        </Text>

        <View style={styles.row}>
          <Text style={[styles.label, { textAlign }]}>{t('settings.version', 'Version')}</Text>
          <Text style={styles.value}>1.0.0</Text>
        </View>

        <TouchableOpacity 
          style={styles.actionRow} 
          onPress={showLicenses}
          accessibilityRole="button"
          accessibilityLabel={t('settings.licenses')}
        >
          <Text style={[styles.actionText, { textAlign }]}>{t('settings.licenses')}</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionRow} 
          onPress={() => Alert.alert('Privacy Policy', 'https://urdubookwriter.com/privacy-policy-placeholder')}
          accessibilityRole="button"
          accessibilityLabel={t('settings.privacyPolicy', 'Privacy Policy')}
        >
          <Text style={[styles.actionText, { textAlign }]}>{t('settings.privacyPolicy', 'Privacy Policy')}</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.actionRow} 
          onPress={() => Alert.alert('Support', 'support@urdubookwriter.com')}
          accessibilityRole="button"
          accessibilityLabel={t('settings.support', 'Support / Feedback')}
        >
          <Text style={[styles.actionText, { textAlign }]}>{t('settings.support', 'Support / Feedback')}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Button
          label={t('settings.clearCache')}
          variant="secondary"
          onPress={handleClearCache}
          accessibilityHint="Clears temporary files and formatting caches to free up space"
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.light.background,
  },
  content: {
    padding: tokens.spacing[16],
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: tokens.spacing[24],
    color: tokens.colors.light.text,
  },
  section: {
    marginBottom: tokens.spacing[32],
  },
  sectionTitle: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    fontWeight: 'bold',
    marginBottom: tokens.spacing[16],
    color: tokens.colors.light.text,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: tokens.spacing[16],
    minHeight: tokens.layout.touchTarget.min,
  },
  label: {
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.text,
  },
  value: {
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.textSecondary,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  langText: {
    marginHorizontal: 8,
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.text,
  },
  actionRow: {
    minHeight: tokens.layout.touchTarget.min,
    justifyContent: 'center',
  },
  actionText: {
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.primary,
  }
});
