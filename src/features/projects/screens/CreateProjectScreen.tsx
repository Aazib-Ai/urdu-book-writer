import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from 'react-native';
import { ProjectManifest } from '../../../domain/project-manifest';
import { PagePresetId, PAGE_SIZE_PRESETS } from '../../../domain/page-presets';
import { TypographyThemeId, TYPOGRAPHY_THEME_PRESETS } from '../../../domain/typography-presets';
import { TextField } from '../../../design-system/components/TextField';
import { Button } from '../../../design-system/components/Button';
import { tokens } from '../../../design-system/tokens';
import { useTranslation } from 'react-i18next';
import { useRTL } from '../../../localization/bidi';
import { CreateProjectInput } from '../services/project-service';

export interface CreateProjectScreenProps {
  visible: boolean;
  onClose: () => void;
  onCreateProject: (input: CreateProjectInput) => Promise<ProjectManifest>;
  onProjectCreated?: (manifest: ProjectManifest) => void;
}

export const CreateProjectScreen: React.FC<CreateProjectScreenProps> = ({
  visible,
  onClose,
  onCreateProject,
  onProjectCreated,
}) => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [description, setDescription] = useState('');
  const [titleError, setTitleError] = useState<string | undefined>(undefined);

  const [selectedPageSize, setSelectedPageSize] = useState<PagePresetId>('demy-8vo');
  const [selectedTheme, setSelectedTheme] = useState<TypographyThemeId>('classic-nastaliq');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNext = () => {
    if (step === 1) {
      const trimmed = title.trim();
      if (!trimmed) {
        setTitleError(t('createProject.bookTitleError'));
        return;
      }
      setTitleError(undefined);
      setStep(2);
    } else if (step === 2) {
      setStep(3);
    }
  };

  const handleBack = () => {
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
  };

  const handleCreate = async () => {
    const trimmed = title.trim();
    if (!trimmed) {
      setStep(1);
      setTitleError(t('createProject.bookTitleError'));
      return;
    }

    setIsSubmitting(true);
    try {
      const manifest = await onCreateProject({
        title: trimmed,
        author: author.trim() || undefined,
        description: description.trim() || undefined,
        pageSizePresetId: selectedPageSize,
        typographyThemeId: selectedTheme,
      });

      // Reset fields
      setTitle('');
      setAuthor('');
      setDescription('');
      setStep(1);
      setSelectedPageSize('demy-8vo');
      setSelectedTheme('classic-nastaliq');

      onClose();
      if (onProjectCreated) {
        onProjectCreated(manifest);
      }
    } catch (err) {
      console.error('Failed to create project:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetAndClose = () => {
    if (!isSubmitting) {
      setTitle('');
      setAuthor('');
      setDescription('');
      setTitleError(undefined);
      setStep(1);
      onClose();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={resetAndClose}
      accessible
      accessibilityViewIsModal
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={[styles.header, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={resetAndClose}
            disabled={isSubmitting}
            accessibilityRole="button"
            accessibilityLabel={t('actions.cancel')}
            testID="wizard-close-button"
          >
            <Text style={styles.closeButtonText}>{t('actions.cancel')}</Text>
          </TouchableOpacity>

          <Text style={styles.headerTitle}>{t('createProject.title')}</Text>

          <View style={styles.stepIndicator}>
            <Text style={styles.stepIndicatorText}>{step}/3</Text>
          </View>
        </View>

        {/* Body Content by Step */}
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
        >
          {step === 1 && (
            <View style={styles.stepContainer} testID="wizard-step-1">
              <Text style={[styles.stepTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
                {t('createProject.step1Title')}
              </Text>
              <Text style={[styles.stepDescription, { textAlign: isRTL ? 'right' : 'left' }]}>
                {t('createProject.step1Description')}
              </Text>

              <TextField
                label={t('createProject.bookTitleLabel')}
                placeholder={t('createProject.bookTitlePlaceholder')}
                value={title}
                onChangeText={(text) => {
                  setTitle(text);
                  if (titleError) setTitleError(undefined);
                }}
                error={titleError}
                autoFocus
                testID="wizard-title-input"
              />

              <TextField
                label={t('createProject.authorLabel')}
                placeholder={t('createProject.authorPlaceholder')}
                value={author}
                onChangeText={setAuthor}
                testID="wizard-author-input"
              />

              <TextField
                label={t('createProject.descriptionLabel')}
                placeholder={t('createProject.descriptionPlaceholder')}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                style={styles.textArea}
                testID="wizard-description-input"
              />
            </View>
          )}

          {step === 2 && (
            <View style={styles.stepContainer} testID="wizard-step-2">
              <Text style={[styles.stepTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
                {t('createProject.step2Title')}
              </Text>
              <Text style={[styles.stepDescription, { textAlign: isRTL ? 'right' : 'left' }]}>
                {t('createProject.step2Description')}
              </Text>

              <View style={styles.presetsList}>
                {PAGE_SIZE_PRESETS.map((preset) => {
                  const isSelected = selectedPageSize === preset.id;
                  return (
                    <TouchableOpacity
                      key={preset.id}
                      style={[styles.presetCard, isSelected && styles.presetCardSelected]}
                      onPress={() => setSelectedPageSize(preset.id)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected }}
                      accessibilityLabel={`${t(preset.nameKey)}, ${t(preset.dimensionsKey)}`}
                      testID={`preset-pagesize-${preset.id}`}
                    >
                      <View
                        style={[
                          styles.presetHeader,
                          { flexDirection: isRTL ? 'row-reverse' : 'row' },
                        ]}
                      >
                        <Text style={[styles.presetName, { textAlign: isRTL ? 'right' : 'left' }]}>
                          {t(preset.nameKey)}
                        </Text>
                        <View
                          style={[styles.radioCircle, isSelected && styles.radioCircleSelected]}
                        >
                          {isSelected && <View style={styles.radioDot} />}
                        </View>
                      </View>

                      <Text
                        style={[styles.presetDimensions, { textAlign: isRTL ? 'right' : 'left' }]}
                      >
                        {t(preset.dimensionsKey)}
                      </Text>
                      <Text
                        style={[styles.presetDescription, { textAlign: isRTL ? 'right' : 'left' }]}
                      >
                        {t(preset.descriptionKey)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {step === 3 && (
            <View style={styles.stepContainer} testID="wizard-step-3">
              <Text style={[styles.stepTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
                {t('createProject.step3Title')}
              </Text>
              <Text style={[styles.stepDescription, { textAlign: isRTL ? 'right' : 'left' }]}>
                {t('createProject.step3Description')}
              </Text>

              <View style={styles.presetsList}>
                {TYPOGRAPHY_THEME_PRESETS.map((theme) => {
                  const isSelected = selectedTheme === theme.id;
                  return (
                    <TouchableOpacity
                      key={theme.id}
                      style={[styles.presetCard, isSelected && styles.presetCardSelected]}
                      onPress={() => setSelectedTheme(theme.id)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: isSelected }}
                      accessibilityLabel={t(theme.nameKey)}
                      testID={`preset-theme-${theme.id}`}
                    >
                      <View
                        style={[
                          styles.presetHeader,
                          { flexDirection: isRTL ? 'row-reverse' : 'row' },
                        ]}
                      >
                        <Text style={[styles.presetName, { textAlign: isRTL ? 'right' : 'left' }]}>
                          {t(theme.nameKey)}
                        </Text>
                        <View
                          style={[styles.radioCircle, isSelected && styles.radioCircleSelected]}
                        >
                          {isSelected && <View style={styles.radioDot} />}
                        </View>
                      </View>

                      <Text
                        style={[styles.presetDescription, { textAlign: isRTL ? 'right' : 'left' }]}
                      >
                        {t(theme.descriptionKey)}
                      </Text>

                      <View style={styles.sampleTextBox}>
                        <Text style={[styles.sampleText, { textAlign: 'center' }]}>
                          {theme.sampleText}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}
        </ScrollView>

        {/* Bottom Navigation Controls */}
        <View style={[styles.footer, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          {step > 1 ? (
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleBack}
              disabled={isSubmitting}
              accessibilityRole="button"
              accessibilityLabel={t('createProject.back')}
              testID="wizard-back-button"
            >
              <Text style={styles.backButtonText}>{t('createProject.back')}</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.placeholderButton} />
          )}

          {step < 3 ? (
            <Button
              label={t('createProject.next')}
              onPress={handleNext}
              testID="wizard-next-button"
            />
          ) : (
            <Button
              label={isSubmitting ? t('createProject.creating') : t('createProject.create')}
              onPress={handleCreate}
              loading={isSubmitting}
              disabled={isSubmitting}
              testID="wizard-create-button"
            />
          )}
        </View>

        {isSubmitting && (
          <View style={styles.submittingOverlay}>
            <ActivityIndicator size="large" color={tokens.colors.light.primary} />
            <Text style={styles.submittingText}>{t('createProject.creating')}</Text>
          </View>
        )}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.light.background,
  },
  header: {
    height: 60,
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.light.border,
    paddingHorizontal: tokens.spacing[16],
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  closeButton: {
    minHeight: tokens.layout.touchTarget.min,
    minWidth: tokens.layout.touchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: tokens.typography.roles.label.fontSize,
    color: tokens.colors.light.textSecondary,
  },
  headerTitle: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
  },
  stepIndicator: {
    minWidth: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepIndicatorText: {
    fontSize: tokens.typography.roles.label.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.primary,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: tokens.spacing[20],
  },
  stepContainer: {
    width: '100%',
  },
  stepTitle: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
    marginBottom: tokens.spacing[4],
  },
  stepDescription: {
    fontSize: tokens.typography.roles.bodySmall.fontSize,
    color: tokens.colors.light.textSecondary,
    marginBottom: tokens.spacing[20],
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
    paddingTop: tokens.spacing[8],
  },
  presetsList: {
    gap: tokens.spacing[12],
  },
  presetCard: {
    borderWidth: 1.5,
    borderColor: tokens.colors.light.border,
    borderRadius: tokens.layout.radius.large,
    padding: tokens.spacing[16],
    backgroundColor: tokens.colors.light.background,
  },
  presetCardSelected: {
    borderColor: tokens.colors.light.primary,
    backgroundColor: '#F0F7FF',
  },
  presetHeader: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: tokens.spacing[4],
  },
  presetName: {
    fontSize: tokens.typography.roles.label.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
    flex: 1,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: tokens.colors.light.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioCircleSelected: {
    borderColor: tokens.colors.light.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: tokens.colors.light.primary,
  },
  presetDimensions: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.primary,
    fontWeight: '500',
    marginBottom: tokens.spacing[4],
  },
  presetDescription: {
    fontSize: tokens.typography.roles.bodySmall.fontSize,
    color: tokens.colors.light.textSecondary,
  },
  sampleTextBox: {
    marginTop: tokens.spacing[12],
    padding: tokens.spacing[12],
    backgroundColor: tokens.colors.light.surface,
    borderRadius: tokens.layout.radius.medium,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  sampleText: {
    fontSize: 16,
    color: tokens.colors.light.text,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: tokens.colors.light.border,
    padding: tokens.spacing[16],
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: tokens.colors.light.surface,
  },
  backButton: {
    minHeight: tokens.layout.touchTarget.min,
    minWidth: tokens.layout.touchTarget.min,
    paddingHorizontal: tokens.spacing[16],
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: tokens.typography.roles.label.fontSize,
    fontWeight: '500',
    color: tokens.colors.light.textSecondary,
  },
  placeholderButton: {
    width: tokens.layout.touchTarget.min,
  },
  submittingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: tokens.spacing[12],
  },
  submittingText: {
    fontSize: tokens.typography.roles.body.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
  },
});
