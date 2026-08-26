import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Switch,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import * as FileSystem from 'expo-file-system/legacy';
import { tokens } from '../../design-system/tokens';
import { Icon } from '../../design-system/components/Icon';
import { useRTL } from '../../localization/bidi';
import i18n from '../../localization/i18n';

export const SettingsScreen = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const { isRTL } = useRTL();
  const [isUrdu, setIsUrdu] = useState(i18n.language === 'ur');

  const toggleLanguage = async () => {
    const newLang = isUrdu ? 'en' : 'ur';
    await i18n.changeLanguage(newLang);
    setIsUrdu(!isUrdu);
  };

  const handleClearCache = async () => {
    try {
      if (FileSystem.cacheDirectory) {
        const info = await FileSystem.getInfoAsync(FileSystem.cacheDirectory);
        if (info.exists) {
          await FileSystem.deleteAsync(FileSystem.cacheDirectory, { idempotent: true });
        }
      }
      Alert.alert('کامیاب', 'کیش صاف ہو گئی');
    } catch {
      Alert.alert('خرابی', 'کیش صاف نہیں ہو سکی');
    }
  };

  const handleFontManager = () => {
    Alert.alert('فونٹ مینیجر', 'فونٹ مینیجر آئندہ اپڈیٹ میں دستیاب ہوگا');
  };

  const handlePrivacyPolicy = () => {
    Linking.openURL('https://github.com/Aazib-Ai/urdu-book-writer/privacy').catch(() => {
      Alert.alert('خرابی', 'لنک کھولنے میں ناکامی');
    });
  };

  const handleSupport = () => {
    Linking.openURL('mailto:support@urdubook.app').catch(() => {
      Alert.alert('خرابی', 'ای میل کلائنٹ کھولنے میں ناکامی');
    });
  };

  const showLicenses = () => {
    // Basic demonstration of about/licenses section
    Alert.alert(
      t('settings.licenses'),
      'Bundled Fonts:\n- Amiri (OFL)\n- Jameel Noori Nastaleeq (Custom/Free)\n- Noto Nastaliq Urdu (OFL)\n- Noto Sans Arabic (OFL)',
    );
  };

  const textAlign = isRTL ? 'right' : 'left';
  const rowDirection = isRTL ? 'row-reverse' : 'row';

  const renderCard = (title: string, children: React.ReactNode) => (
    <View style={styles.card}>
      <Text style={[styles.cardTitle, { textAlign }]}>{title}</Text>
      {children}
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={[styles.header, { flexDirection: rowDirection }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backBtn}
          accessibilityRole="button"
          accessibilityLabel={t('common.back', 'Back')}
        >
          <Text style={styles.backText}>{isRTL ? '→' : '←'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('settings.title', 'ترتیبات')}</Text>
        <View style={{ width: 40 }} />
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        {renderCard(
          t('settings.preferences', 'Preferences'),
          <View style={styles.cardContent}>
            <View style={[styles.row, { flexDirection: rowDirection }]}>
              <View style={[styles.rowLeft, { flexDirection: rowDirection }]}>
                <Icon
                  name="language-outline"
                  size={20}
                  color={tokens.colors.light.primary}
                  style={styles.icon}
                />
                <Text style={[styles.label, { textAlign }]}>
                  {t('settings.language', 'Language')}
                </Text>
              </View>
              <View style={styles.switchContainer}>
                <Text style={[styles.langText, !isUrdu && styles.activeLang]}>EN</Text>
                <Switch
                  value={isUrdu}
                  onValueChange={toggleLanguage}
                  accessibilityRole="switch"
                  accessibilityLabel={t('settings.language')}
                  accessibilityState={{ checked: isUrdu }}
                  trackColor={{
                    false: tokens.colors.light.surfaceVariant,
                    true: tokens.colors.light.primary,
                  }}
                />
                <Text style={[styles.langText, isUrdu && styles.activeLang]}>اردو</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <TouchableOpacity style={[styles.row, { flexDirection: rowDirection }]}>
              <View style={[styles.rowLeft, { flexDirection: rowDirection }]}>
                <Icon
                  name="color-palette-outline"
                  size={20}
                  color={tokens.colors.light.primary}
                  style={styles.icon}
                />
                <Text style={[styles.label, { textAlign }]}>{t('settings.theme', 'Theme')}</Text>
              </View>
              <Text style={styles.value}>{t('settings.system', 'System')}</Text>
            </TouchableOpacity>
          </View>,
        )}

        {renderCard(
          t('settings.typography', 'Typography'),
          <View style={styles.cardContent}>
            <TouchableOpacity style={[styles.row, { flexDirection: rowDirection }]}>
              <View style={[styles.rowLeft, { flexDirection: rowDirection }]}>
                <Icon
                  name="text-outline"
                  size={20}
                  color={tokens.colors.light.primary}
                  style={styles.icon}
                />
                <Text style={[styles.label, { textAlign }]}>
                  {t('settings.defaultTypography', 'Default Typography')}
                </Text>
              </View>
              <Text style={styles.value}>Nastaliq</Text>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity
              style={[styles.row, { flexDirection: rowDirection }]}
              onPress={handleFontManager}
              accessibilityRole="button"
            >
              <View style={[styles.rowLeft, { flexDirection: rowDirection }]}>
                <Icon
                  name="library-outline"
                  size={20}
                  color={tokens.colors.light.primary}
                  style={styles.icon}
                />
                <Text style={[styles.label, { textAlign }]}>
                  {t('settings.fontManager', 'Font Manager')}
                </Text>
              </View>
              <Text style={styles.value}>4 {t('common.fonts', 'fonts')}</Text>
            </TouchableOpacity>
          </View>,
        )}

        {renderCard(
          t('settings.data', 'Data & Storage'),
          <View style={styles.cardContent}>
            <TouchableOpacity style={[styles.row, { flexDirection: rowDirection }]}>
              <View style={[styles.rowLeft, { flexDirection: rowDirection }]}>
                <Icon
                  name="cloud-outline"
                  size={20}
                  color={tokens.colors.light.primary}
                  style={styles.icon}
                />
                <Text style={[styles.label, { textAlign }]}>
                  {t('settings.storageBackup', 'Storage & Backup')}
                </Text>
              </View>
              <Text style={styles.value}>iCloud</Text>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity
              style={[styles.row, { flexDirection: rowDirection }]}
              onPress={handleClearCache}
              accessibilityRole="button"
              accessibilityLabel={t('settings.clearCache')}
              accessibilityHint="Clears temporary files and formatting caches to free up space"
            >
              <View style={[styles.rowLeft, { flexDirection: rowDirection }]}>
                <Icon
                  name="trash-outline"
                  size={20}
                  color={tokens.colors.light.primary}
                  style={styles.icon}
                />
                <Text style={[styles.label, { textAlign }]}>
                  {t('settings.clearCache', 'Clear Cache')}
                </Text>
              </View>
              <Text style={styles.value}>12 MB</Text>
            </TouchableOpacity>
          </View>,
        )}

        {renderCard(
          t('settings.about', 'About'),
          <View style={styles.cardContent}>
            <View style={[styles.row, { flexDirection: rowDirection }]}>
              <View style={[styles.rowLeft, { flexDirection: rowDirection }]}>
                <Icon
                  name="information-circle-outline"
                  size={20}
                  color={tokens.colors.light.primary}
                  style={styles.icon}
                />
                <Text style={[styles.label, { textAlign }]}>
                  {t('settings.version', 'Version')}
                </Text>
              </View>
              <Text style={styles.value}>1.0.0</Text>
            </View>
            <View style={styles.divider} />
            <TouchableOpacity
              style={[styles.row, { flexDirection: rowDirection }]}
              onPress={showLicenses}
              accessibilityRole="button"
            >
              <View style={[styles.rowLeft, { flexDirection: rowDirection }]}>
                <Icon
                  name="document-text-outline"
                  size={20}
                  color={tokens.colors.light.primary}
                  style={styles.icon}
                />
                <Text style={[styles.label, { textAlign }]}>
                  {t('settings.licenses', 'Licenses')}
                </Text>
              </View>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity
              style={[styles.row, { flexDirection: rowDirection }]}
              onPress={handlePrivacyPolicy}
              accessibilityRole="button"
            >
              <View style={[styles.rowLeft, { flexDirection: rowDirection }]}>
                <Icon
                  name="shield-checkmark-outline"
                  size={20}
                  color={tokens.colors.light.primary}
                  style={styles.icon}
                />
                <Text style={[styles.label, { textAlign }]}>
                  {t('settings.privacyPolicy', 'Privacy Policy')}
                </Text>
              </View>
            </TouchableOpacity>
            <View style={styles.divider} />
            <TouchableOpacity
              style={[styles.row, { flexDirection: rowDirection }]}
              onPress={handleSupport}
              accessibilityRole="button"
            >
              <View style={[styles.rowLeft, { flexDirection: rowDirection }]}>
                <Icon
                  name="mail-outline"
                  size={20}
                  color={tokens.colors.light.primary}
                  style={styles.icon}
                />
                <Text style={[styles.label, { textAlign }]}>
                  {t('settings.support', 'Support / Feedback')}
                </Text>
              </View>
            </TouchableOpacity>
          </View>,
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.light.background,
  },
  header: {
    paddingHorizontal: tokens.spacing[16],
    paddingVertical: tokens.spacing[12],
    backgroundColor: tokens.colors.light.surface,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.light.border,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  backBtn: {
    padding: 8,
    borderRadius: 8,
  },
  backText: {
    fontSize: 22,
    color: tokens.colors.light.text,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  content: {
    padding: tokens.spacing[16],
    paddingBottom: tokens.spacing[32],
  },
  card: {
    marginBottom: tokens.spacing[24],
  },
  cardTitle: {
    fontSize: tokens.typography.roles.caption.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.textSecondary,
    marginBottom: tokens.spacing[8],
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    paddingHorizontal: tokens.spacing[8],
  },
  cardContent: {
    backgroundColor: tokens.colors.light.surface,
    borderRadius: tokens.layout.radius.card,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    overflow: 'hidden',
  },
  divider: {
    height: 1,
    backgroundColor: tokens.colors.light.border,
    marginLeft: tokens.spacing[16],
  },
  row: {
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: tokens.spacing[16],
    paddingVertical: tokens.spacing[16],
    minHeight: tokens.layout.touchTarget.min,
  },
  rowLeft: {
    alignItems: 'center',
  },
  icon: {
    marginHorizontal: tokens.spacing[8],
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
    justifyContent: 'center',
  },
  langText: {
    marginHorizontal: 8,
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.textSecondary,
    textAlignVertical: 'center',
  },
  activeLang: {
    color: tokens.colors.light.primary,
    fontWeight: 'bold',
  },
});
