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

  useEffect(() => {
    setIsUrdu(isRTL);
  }, [isRTL]);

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
      description: t('onboarding.slide1.description', 'The premier app for writing and publishing Urdu books.'),
      content: (
        <View style={styles.langSelector}>
          <Text style={styles.langText}>EN</Text>
          <Switch value={isUrdu} onValueChange={toggleLanguage} />
          <Text style={styles.langText}>اردو</Text>
        </View>
      ),
    },
    {
      title: t('onboarding.slide2.title', 'Write in Nastaliq'),
      description: t('onboarding.slide2.description', 'Enjoy writing with beautiful built-in Nastaliq fonts.'),
    },
    {
      title: t('onboarding.slide3.title', 'Press-ready Preview'),
      description: t('onboarding.slide3.description', 'Preview your work exactly how it will appear in print.'),
    },
    {
      title: t('onboarding.slide4.title', 'Export PDF'),
      description: t('onboarding.slide4.description', 'Export your book as a high-quality PDF ready for publication.'),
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
  const slide = slides[currentSlide] as { title: string; description: string; content?: React.ReactNode };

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
              style={[
                styles.dot,
                index === currentSlide ? styles.activeDot : null,
              ]}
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
              label={currentSlide === slides.length - 1 ? t('common.start', 'Start') : t('common.next', 'Next')}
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
  },
  langSelector: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  langText: {
    marginHorizontal: tokens.spacing[8],
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.text,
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
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: tokens.colors.light.primary,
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
});
