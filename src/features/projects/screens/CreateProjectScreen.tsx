import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { tokens } from '../../../design-system/tokens';
import { TextField } from '../../../design-system/components/TextField';
import { Button } from '../../../design-system/components/Button';
import { useTranslation } from 'react-i18next';
import { useRTL } from '../../../localization/bidi';
import { ProjectManifest } from '../../../domain/project-manifest';
import { PagePresetId } from '../../../domain/page-presets';
import { TypographyThemeId } from '../../../domain/typography-presets';
import { SafeAreaView } from 'react-native-safe-area-context';
import { toUrduDigits } from '../../../utils/numerals';

export interface CreateProjectScreenProps {
  visible: boolean;
  onClose: () => void;
  onCreateProject: (params: {
    title: string;
    author: string;
    description: string;
    pageConfigurationId?: PagePresetId;
    pageSizePresetId?: PagePresetId;
    typographyThemeId: TypographyThemeId;
  }) => Promise<ProjectManifest>;
  onProjectCreated?: (project: ProjectManifest) => void;
}

const PAGE_PRESETS: {
  id: PagePresetId;
  nameKey: string;
  dimensionsKey: string;
  descKey: string;
  ratio: number;
}[] = [
  {
    id: 'demy-8vo',
    nameKey: 'presets.pageSizes.demy8vo.name',
    dimensionsKey: 'presets.pageSizes.demy8vo.dimensions',
    descKey: 'presets.pageSizes.demy8vo.description',
    ratio: 5.5 / 8.5,
  },
  {
    id: 'crown-4to',
    nameKey: 'presets.pageSizes.crown4to.name',
    dimensionsKey: 'presets.pageSizes.crown4to.dimensions',
    descKey: 'presets.pageSizes.crown4to.description',
    ratio: 7.5 / 10,
  },
  {
    id: 'royal-8vo',
    nameKey: 'presets.pageSizes.royal8vo.name',
    dimensionsKey: 'presets.pageSizes.royal8vo.dimensions',
    descKey: 'presets.pageSizes.royal8vo.description',
    ratio: 6 / 9,
  },
  {
    id: 'a5',
    nameKey: 'presets.pageSizes.a5.name',
    dimensionsKey: 'presets.pageSizes.a5.dimensions',
    descKey: 'presets.pageSizes.a5.description',
    ratio: 5.83 / 8.27,
  },
  {
    id: 'b5' as PagePresetId,
    nameKey: 'presets.pageSizes.b5.name',
    dimensionsKey: 'presets.pageSizes.b5.dimensions',
    descKey: 'presets.pageSizes.b5.description',
    ratio: 6.93 / 9.84,
  },
];

const TYPOGRAPHY_THEME_PRESETS: {
  id: TypographyThemeId;
  nameKey: string;
  descKey: string;
  sampleText: string;
  fontFamily: string;
}[] = [
  {
    id: 'classic-nastaliq',
    nameKey: 'presets.typography.classicNastaliq.name',
    descKey: 'presets.typography.classicNastaliq.description',
    sampleText: 'علم و ادب کی روایات اور کلاسیکی کتابت',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  {
    id: 'scholarly-naskh',
    nameKey: 'presets.typography.scholarlyNaskh.name',
    descKey: 'presets.typography.scholarlyNaskh.description',
    sampleText: 'تحقیق و تدوین اور عربی و اردو نصوص',
    fontFamily: 'Amiri',
  },
  {
    id: 'modern-nastaliq',
    nameKey: 'presets.typography.modernNastaliq.name',
    descKey: 'presets.typography.modernNastaliq.description',
    sampleText: 'جدید اشاعت اور صاف ستھری طباعت',
    fontFamily: 'Mehr Nastaliq Web',
  },
];

export const CreateProjectScreen: React.FC<CreateProjectScreenProps> = ({
  visible,
  onClose,
  onCreateProject,
  onProjectCreated,
}) => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();

  const [step, setStep] = useState(1);
  const [title, setTitle] = useState('');
  const [titleError, setTitleError] = useState<string | null>(null);
  const [author, setAuthor] = useState('');
  const [description, setDescription] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<PagePresetId>('demy-8vo');
  const [selectedTheme, setSelectedTheme] = useState<TypographyThemeId>('classic-nastaliq');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNext = () => {
    if (step === 1 && !title.trim()) {
      setTitleError(
        t('createProject.bookTitleError') || 'کتاب کا نام درج کریں / Please enter a book title',
      );
      return;
    }
    setTitleError(null);
    if (step < 3) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleCreate = async () => {
    setIsSubmitting(true);
    try {
      const project = await onCreateProject({
        title: title.trim(),
        author: author.trim(),
        description: description.trim(),
        pageSizePresetId: selectedPreset,
        typographyThemeId: selectedTheme,
      });
      setStep(1);
      setTitle('');
      setTitleError(null);
      setAuthor('');
      setDescription('');
      onClose();
      if (onProjectCreated) {
        onProjectCreated(project);
      }
    } catch (err) {
      Alert.alert(t('states.error'), err instanceof Error ? err.message : 'Creation failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[styles.header, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={onClose}
              disabled={isSubmitting}
              testID="wizard-close-button"
              accessibilityRole="button"
              accessibilityLabel={t('actions.cancel')}
            >
              <Text style={styles.closeButtonText}>{t('actions.cancel')}</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{t('createProject.title')}</Text>
            <View style={styles.stepIndicatorBadge}>
              <Text style={styles.stepIndicatorText}>
                {t('createProject.stepCount', {
                  step: isRTL ? toUrduDigits(step) : step,
                  total: isRTL ? '۳' : '3',
                })}
              </Text>
            </View>
          </View>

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

                <View style={styles.formCard}>
                  <TextField
                    label={t('createProject.bookTitleLabel')}
                    value={title}
                    onChangeText={(val) => {
                      setTitle(val);
                      if (val.trim()) {
                        setTitleError(null);
                      }
                    }}
                    placeholder={t('createProject.bookTitlePlaceholder')}
                    testID="wizard-title-input"
                  />
                  {Boolean(titleError) && (
                    <Text
                      style={[styles.errorText, { textAlign: isRTL ? 'right' : 'left' }]}
                      testID="wizard-title-error"
                    >
                      {titleError}
                    </Text>
                  )}

                  <TextField
                    label={t('createProject.authorLabel')}
                    value={author}
                    onChangeText={setAuthor}
                    placeholder={t('createProject.authorPlaceholder')}
                    testID="wizard-author-input"
                  />

                  <TextField
                    label={t('createProject.descriptionLabel')}
                    value={description}
                    onChangeText={setDescription}
                    placeholder={t('createProject.descriptionPlaceholder')}
                    multiline
                    numberOfLines={3}
                    style={styles.textArea}
                    testID="wizard-description-input"
                  />
                </View>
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

                <View style={styles.presetsGrid}>
                  {PAGE_PRESETS.map((preset) => {
                    const isSelected = selectedPreset === preset.id;
                    return (
                      <TouchableOpacity
                        key={preset.id}
                        style={[styles.presetCardGrid, isSelected && styles.presetCardSelectedGrid]}
                        onPress={() => setSelectedPreset(preset.id)}
                        testID={`preset-pagesize-${preset.id}`}
                      >
                        <View style={styles.presetVisualContainer}>
                          <View
                            style={[
                              styles.presetVisualBox,
                              isSelected && styles.presetVisualBoxSelected,
                              { aspectRatio: preset.ratio, height: 60 },
                            ]}
                          />
                        </View>
                        <View style={{ alignItems: 'center' }}>
                          <Text style={styles.presetNameGrid}>{t(preset.nameKey)}</Text>
                          <Text style={styles.presetDimensions}>{t(preset.dimensionsKey)}</Text>
                        </View>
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
                        testID={`preset-theme-${theme.id}`}
                      >
                        <Text
                          style={[
                            styles.presetName,
                            { textAlign: isRTL ? 'right' : 'left', marginBottom: 4 },
                          ]}
                        >
                          {t(theme.nameKey)}
                        </Text>
                        <Text
                          style={[styles.presetDescription, { textAlign: isRTL ? 'right' : 'left' }]}
                        >
                          {t(theme.descKey)}
                        </Text>
                        <View style={styles.sampleTextBox}>
                          <Text style={[styles.sampleText, { fontFamily: theme.fontFamily }]}>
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

          <View style={[styles.footer, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            {step > 1 ? (
              <TouchableOpacity
                style={styles.backButton}
                onPress={handleBack}
                disabled={isSubmitting}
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
                disabled={isSubmitting}
                testID="wizard-create-button"
              />
            )}
          </View>

          {isSubmitting && (
            <View style={styles.submittingOverlay}>
              <ActivityIndicator size="large" color={tokens.colors.dark.primary} />
              <Text style={styles.submittingText}>{t('createProject.creating')}</Text>
            </View>
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.colors.light.surface,
  },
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
    backgroundColor: tokens.colors.light.surface,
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
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  stepIndicatorBadge: {
    backgroundColor: tokens.colors.light.surfaceVariant,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  stepIndicatorText: {
    fontSize: tokens.typography.roles.caption.fontSize,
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
    fontFamily: 'Noto Nastaliq Urdu',
  },
  stepDescription: {
    fontSize: tokens.typography.roles.bodySmall.fontSize,
    color: tokens.colors.light.textSecondary,
    marginBottom: tokens.spacing[16],
  },
  formCard: {
    backgroundColor: tokens.colors.light.surface,
    padding: tokens.spacing[16],
    borderRadius: 16,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  textArea: {
    minHeight: 88,
    textAlignVertical: 'top',
    paddingTop: tokens.spacing[12],
  },
  presetsList: {
    gap: tokens.spacing[12],
  },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: tokens.spacing[12],
    justifyContent: 'space-between',
  },
  presetCardGrid: {
    width: '48%',
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    padding: tokens.spacing[16],
    backgroundColor: tokens.colors.light.surface,
    alignItems: 'center',
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  presetCardSelectedGrid: {
    borderColor: tokens.colors.light.primary,
    backgroundColor: tokens.colors.light.surfaceVariant,
    borderWidth: 2,
  },
  presetVisualContainer: {
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: tokens.spacing[12],
  },
  presetVisualBox: {
    backgroundColor: tokens.colors.light.background,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    borderRadius: 4,
  },
  presetVisualBoxSelected: {
    backgroundColor: tokens.colors.light.accent,
    borderColor: tokens.colors.light.primary,
  },
  presetNameGrid: {
    fontSize: tokens.typography.roles.label.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
    textAlign: 'center',
    marginBottom: 4,
  },
  presetCard: {
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    padding: tokens.spacing[16],
    backgroundColor: tokens.colors.light.surface,
    borderRadius: 14,
  },
  presetCardSelected: {
    borderColor: tokens.colors.light.primary,
    borderWidth: 2,
    backgroundColor: tokens.colors.light.surfaceVariant,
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
  },
  presetDimensions: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.primary,
    fontWeight: '500',
  },
  presetDescription: {
    fontSize: tokens.typography.roles.bodySmall.fontSize,
    color: tokens.colors.light.textSecondary,
  },
  sampleTextBox: {
    marginTop: tokens.spacing[12],
    padding: tokens.spacing[12],
    backgroundColor: tokens.colors.light.background,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    borderRadius: 8,
  },
  sampleText: {
    fontSize: 16,
    color: tokens.colors.light.text,
    textAlign: 'center',
    fontFamily: 'Noto Nastaliq Urdu',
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
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: tokens.spacing[12],
  },
  submittingText: {
    fontSize: tokens.typography.roles.body.fontSize,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  errorText: {
    color: tokens.colors.light.error,
    fontSize: tokens.typography.roles.caption.fontSize,
    marginTop: -tokens.spacing[8],
    marginBottom: tokens.spacing[8],
  },
});
