import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Switch } from 'react-native';
import { useTranslation } from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Button } from '../../../design-system/components/Button';
import { tokens } from '../../../design-system/tokens';
import { useRTL } from '../../../localization/bidi';
import i18n from '../../../localization/i18n';

const ONBOARDING_COMPLETE_KEY = '@onboarding_complete';

interface OnboardingScreenProps {
  onComplete: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isUrdu, setIsUrdu] = useState(isRTL);

  const toggleLanguage = async () => {
    const newLang = isUrdu ? 'en' : 'ur';
    await i18n.changeLanguage(newLang);
    setIsUrdu(!isUrdu);
  };

  const completeOnboarding = async () => {
    await AsyncStorage.setItem(ONBOARDING_COMPLETE_KEY, 'true');
    onComplete();
  };

  const slides = [
    {
      title: t('onboarding.slide1.title', 'Welcome to Urdu Book Writer'),
      description: t(
        'onboarding.slide1.description',
        'The premier app for writing and publishing Urdu books.',
      ),
      content: (
        <View style={styles.langSelector}>
          <Text style={[styles.langText, !isUrdu && styles.activeLang]}>English</Text>
          <Switch
            value={isUrdu}
            onValueChange={toggleLanguage}
            trackColor={{ false: tokens.colors.light.surface, true: tokens.colors.light.primary }}
          />
          <Text style={[styles.langText, isUrdu && styles.activeLang]}>اردو</Text>
        </View>
      ),
    },
    {
      title: t('onboarding.slide2.title', 'Beautiful Typography'),
      description: t(
        'onboarding.slide2.description',
        'Professional typesetting with Nastaliq & Naskh fonts for authentic Urdu literature.',
      ),
      content: (
        <View style={styles.illustrationPlaceholder}>
          <View style={styles.typographyBox}>
            <Text style={styles.urduSampleText}>نستعلیق کی خوبصورتی</Text>
            <View style={styles.typographyLines}>
              <View style={[styles.mockLine, { width: '80%' }]} />
              <View style={[styles.mockLine, { width: '60%' }]} />
              <View style={[styles.mockLine, { width: '90%' }]} />
            </View>
          </View>
        </View>
      ),
    },
    {
      title: t('onboarding.slide3.title', 'Pakistani Book Presets'),
      description: t(
        'onboarding.slide3.description',
        'Start instantly with standard formats: Demy 8vo, Royal 8vo, and Crown 4to.',
      ),
      content: (
        <View style={styles.illustrationPlaceholder}>
          <View style={styles.presetsRow}>
            <View style={[styles.presetBox, { aspectRatio: 5.5 / 8.5, height: 80 }]}>
              <Text style={styles.presetText}>Demy</Text>
            </View>
            <View style={[styles.presetBox, { aspectRatio: 6 / 9, height: 90 }]}>
              <Text style={styles.presetText}>Royal</Text>
            </View>
            <View style={[styles.presetBox, { aspectRatio: 7.5 / 10, height: 100 }]}>
              <Text style={styles.presetText}>Crown</Text>
            </View>
          </View>
        </View>
      ),
    },
    {
      title: t('onboarding.slide4.title', 'Press-Ready Export'),
      description: t(
        'onboarding.slide4.description',
        'Generate high-quality PDF files ready for instant printing and publishing.',
      ),
      content: (
        <View style={styles.illustrationPlaceholder}>
          <View style={styles.pdfExportVisual}>
            <Text style={styles.pdfIcon}>📄</Text>
            <Text style={styles.pdfText}>PDF</Text>
            <View style={styles.printLine} />
          </View>
        </View>
      ),
    },
  ];

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      completeOnboarding();
    }
  };

  const textAlign = isRTL ? 'right' : 'left';
  const slide = slides[currentSlide] as {
    title: string;
    description: string;
    content?: React.ReactNode;
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={[styles.title, { textAlign }]}>{slide.title}</Text>
        <Text style={[styles.description, { textAlign }]}>{slide.description}</Text>
        {slide.content && <View style={styles.extraContent}>{slide.content}</View>}
      </View>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {slides.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, index === currentSlide ? styles.activeDot : null]}
            />
          ))}
        </View>
        <View style={styles.buttons}>
          <View style={styles.skipBtn}>
            <Button
              variant="secondary"
              label={t('common.skip', 'Skip')}
              onPress={completeOnboarding}
            />
          </View>
          <View style={styles.spacer} />
          <View style={styles.nextBtn}>
            <Button
              label={
                currentSlide === slides.length - 1
                  ? t('common.start', 'Start')
                  : t('common.next', 'Next')
              }
              onPress={handleNext}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export const checkOnboardingStatus = async (): Promise<boolean> => {
  const value = await AsyncStorage.getItem(ONBOARDING_COMPLETE_KEY);
  return value === 'true';
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.light.background,
  },
  content: {
    flex: 1,
    padding: tokens.spacing[32],
    justifyContent: 'center',
  },
  title: {
    fontSize: tokens.typography.roles.heading1.fontSize,
    fontWeight: 'bold',
    marginBottom: tokens.spacing[16],
    color: tokens.colors.light.text,
  },
  description: {
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.textSecondary,
    marginBottom: tokens.spacing[32],
  },
  extraContent: {
    marginTop: tokens.spacing[24],
    alignItems: 'center',
    width: '100%',
  },
  illustrationPlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: tokens.colors.light.surface,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  placeholderText: {
    color: tokens.colors.light.textSecondary,
    fontSize: tokens.typography.roles.body.fontSize,
    fontWeight: '500',
  },
  langSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: tokens.colors.light.surface,
    paddingHorizontal: tokens.spacing[24],
    paddingVertical: tokens.spacing[16],
    borderRadius: 30,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  langText: {
    marginHorizontal: tokens.spacing[16],
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.textSecondary,
    fontWeight: '500',
  },
  activeLang: {
    color: tokens.colors.light.primary,
    fontWeight: 'bold',
  },
  footer: {
    padding: tokens.spacing[24],
    paddingBottom: tokens.spacing[48],
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: tokens.spacing[24],
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: tokens.colors.light.border,
    marginHorizontal: 6,
  },
  activeDot: {
    backgroundColor: tokens.colors.light.primary,
    width: 24,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  skipBtn: {
    flex: 1,
  },
  spacer: {
    width: tokens.spacing[16],
  },
  nextBtn: {
    flex: 1,
  },
  typographyBox: {
    padding: tokens.spacing[16],
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    alignItems: 'center',
    width: '80%',
  },
  urduSampleText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
    marginBottom: tokens.spacing[12],
    textAlign: 'center',
  },
  typographyLines: {
    width: '100%',
    alignItems: 'flex-end',
    gap: 8,
  },
  mockLine: {
    height: 4,
    backgroundColor: tokens.colors.light.border,
    borderRadius: 2,
  },
  presetsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: tokens.spacing[16],
  },
  presetBox: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: tokens.colors.light.primary,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: tokens.colors.light.primary,
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  presetText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: tokens.colors.light.primary,
  },
  pdfExportVisual: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: tokens.spacing[24],
    borderRadius: 12,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  pdfIcon: {
    fontSize: 48,
    marginBottom: tokens.spacing[8],
  },
  pdfText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#D32F2F',
    marginBottom: tokens.spacing[8],
  },
  printLine: {
    width: 60,
    height: 2,
    backgroundColor: tokens.colors.light.border,
    marginTop: tokens.spacing[8],
  },
});
