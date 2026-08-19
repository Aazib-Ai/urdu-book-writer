import React, { useState, useCallback, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProjectManifest } from '../../../domain/project-manifest';
import { Button } from '../../../design-system/components/Button';
import { tokens } from '../../../design-system/tokens';
import { useTranslation } from 'react-i18next';
import { useRTL } from '../../../localization/bidi';
import { RestoreService } from '../services/restore-service';
import { RestorePreview, RestoreProgress, RestoreResult } from '../models/restore';
import { IBackupFileAdapter } from '../services/file-system-adapter';

export interface RestoreModalProps {
  visible: boolean;
  restoreService: RestoreService;
  fileAdapter: IBackupFileAdapter;
  onClose: () => void;
  onProjectRestored?: (project: ProjectManifest) => void;
}

export const RestoreModal: React.FC<RestoreModalProps> = ({
  visible,
  restoreService,
  fileAdapter,
  onClose,
  onProjectRestored,
}) => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();

  const [selectedFileUri, setSelectedFileUri] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [fileBytes, setFileBytes] = useState<Uint8Array | null>(null);

  const [isValidating, setIsValidating] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [preview, setPreview] = useState<RestorePreview | null>(null);
  const [progress, setProgress] = useState<RestoreProgress | null>(null);
  const [restoreResult, setRestoreResult] = useState<RestoreResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const handlePickFile = useCallback(async () => {
    setError(null);
    setPreview(null);
    setRestoreResult(null);

    try {
      const picked = await fileAdapter.pickFile([
        'application/zip',
        'application/x-zip-compressed',
        '*/*',
      ]);
      if (!picked) return;

      setSelectedFileUri(picked.uri);
      setSelectedFileName(picked.filename);

      const bytes = picked.data || (await fileAdapter.readFile(picked.uri));
      setFileBytes(bytes);

      // Automatically validate and preview
      setIsValidating(true);
      const prev = await restoreService.validateAndPreviewArchive(bytes);
      setPreview(prev);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to validate archive');
    } finally {
      setIsValidating(false);
    }
  }, [fileAdapter, restoreService]);

  const handleConfirmRestore = useCallback(async () => {
    if (!fileBytes && !selectedFileUri) return;

    setIsRestoring(true);
    setError(null);
    setProgress({ phase: 'reading', percent: 10 });

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const source = fileBytes || selectedFileUri!;
      const result = await restoreService.restoreProject(source, {
        signal: controller.signal,
        onProgress: (p) => setProgress(p),
      });
      setRestoreResult(result);
      if (result.restoredProject && onProjectRestored) {
        onProjectRestored(result.restoredProject);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Restore failed');
    } finally {
      setIsRestoring(false);
      abortControllerRef.current = null;
    }
  }, [fileBytes, selectedFileUri, restoreService, onProjectRestored]);

  const handleClose = useCallback(() => {
    setSelectedFileUri(null);
    setSelectedFileName(null);
    setFileBytes(null);
    setPreview(null);
    setProgress(null);
    setRestoreResult(null);
    setError(null);
    onClose();
  }, [onClose]);

  const getPhaseDescription = (phase?: string) => {
    switch (phase) {
      case 'reading':
        return t('restore.phaseReading');
      case 'validating_security':
        return t('restore.phaseSecurity');
      case 'verifying_checksums':
        return t('restore.phaseChecksums');
      case 'validating_schema':
        return t('restore.phaseSchema');
      case 'importing_database':
        return t('restore.phaseDatabase');
      case 'completed':
        return t('restore.phaseCompleted');
      default:
        return t('restore.restoring');
    }
  };

  const formatSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
      testID="restore-modal"
    >
      <SafeAreaView style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={[styles.header, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={styles.title} accessibilityRole="header">
              {t('restore.title')}
            </Text>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel={t('actions.close')}
              testID="restore-close-button"
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.content}>
            {/* File Picker & Validation */}
            {!preview && !isRestoring && !restoreResult && (
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { textAlign: isRTL ? 'right' : 'left' }]}>
                  {t('restore.selectFile')}
                </Text>

                <Button
                  label={t('restore.selectPackageButton')}
                  onPress={handlePickFile}
                  testID="pick-restore-file-button"
                />

                {selectedFileName && <Text style={styles.helperText}>{selectedFileName}</Text>}

                {isValidating && (
                  <View style={styles.centerBox}>
                    <ActivityIndicator size="small" color={tokens.colors.light.primary} />
                    <Text style={styles.helperText}>{t('restore.validating')}</Text>
                  </View>
                )}

                {error && (
                  <View style={styles.errorBox} testID="restore-error-box">
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                )}
              </View>
            )}

            {/* Package Preview */}
            {preview && !isRestoring && !restoreResult && (
              <View style={styles.section} testID="restore-preview-section">
                <Text style={[styles.sectionLabel, { textAlign: isRTL ? 'right' : 'left' }]}>
                  {t('restore.previewTitle')}
                </Text>

                <View style={styles.previewCard}>
                  <Text style={[styles.previewTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
                    {preview.title}
                  </Text>
                  {Boolean(preview.author) && (
                    <Text style={[styles.previewAuthor, { textAlign: isRTL ? 'right' : 'left' }]}>
                      {t('library.byAuthor')}: {preview.author}
                    </Text>
                  )}
                  <Text style={[styles.previewDetails, { textAlign: isRTL ? 'right' : 'left' }]}>
                    {t('restore.chapters', { count: preview.chapterCount })} •{' '}
                    {t('restore.size', { size: formatSize(preview.archiveSize) })}
                  </Text>
                </View>

                {/* Missing Fonts Warning */}
                {preview.missingFonts.length > 0 && (
                  <View style={styles.warningBox} testID="restore-missing-fonts-box">
                    <Text style={[styles.warningTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
                      ⚠️ {t('restore.missingFontsWarning')}
                    </Text>
                    {preview.missingFonts.map((mf, idx) => (
                      <Text
                        key={idx}
                        style={[styles.warningItem, { textAlign: isRTL ? 'right' : 'left' }]}
                      >
                        • {mf.fontFamily} ({mf.referencedIn.join(', ')})
                      </Text>
                    ))}
                  </View>
                )}

                {error && (
                  <View style={styles.errorBox} testID="restore-error-box">
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                )}

                <View style={styles.actionsRow}>
                  <Button
                    label={t('restore.confirmRestore')}
                    onPress={handleConfirmRestore}
                    testID="confirm-restore-button"
                  />
                </View>
              </View>
            )}

            {/* In Progress */}
            {isRestoring && (
              <View style={styles.progressContainer} testID="restore-progress-container">
                <ActivityIndicator size="large" color={tokens.colors.light.primary} />
                <Text style={styles.phaseText}>{getPhaseDescription(progress?.phase)}</Text>
                {progress && (
                  <View style={styles.progressBarBackground}>
                    <View style={[styles.progressBarFill, { width: `${progress.percent}%` }]} />
                  </View>
                )}
                <Text style={styles.percentText}>{progress?.percent ?? 0}%</Text>
              </View>
            )}

            {/* Success */}
            {restoreResult && restoreResult.restoredProject && (
              <View style={styles.successContainer} testID="restore-success-container">
                <Text style={styles.successTitle}>{t('restore.successTitle')}</Text>
                <Text style={[styles.successMessage, { textAlign: isRTL ? 'right' : 'left' }]}>
                  {t('restore.successMessage', { title: restoreResult.restoredProject.title })}
                </Text>

                <View style={styles.actionsRow}>
                  <Button
                    label={t('actions.close')}
                    onPress={handleClose}
                    testID="restore-done-button"
                  />
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: tokens.spacing[16],
  },
  container: {
    width: '100%',
    maxHeight: '90%',
    backgroundColor: tokens.colors.light.background,
    borderRadius: tokens.layout.radius.large,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  header: {
    paddingHorizontal: tokens.spacing[16],
    paddingVertical: tokens.spacing[12],
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.light.border,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
  },
  closeButton: {
    minWidth: tokens.layout.touchTarget.min,
    minHeight: tokens.layout.touchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonText: {
    fontSize: 18,
    color: tokens.colors.light.textSecondary,
    fontWeight: 'bold',
  },
  content: {
    padding: tokens.spacing[16],
    gap: tokens.spacing[16],
  },
  section: {
    gap: tokens.spacing[12],
  },
  sectionLabel: {
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.textSecondary,
    fontWeight: '600',
  },
  centerBox: {
    padding: tokens.spacing[16],
    alignItems: 'center',
    gap: tokens.spacing[8],
  },
  helperText: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.textSecondary,
  },
  previewCard: {
    padding: tokens.spacing[16],
    backgroundColor: tokens.colors.light.surface,
    borderRadius: tokens.layout.radius.medium,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    gap: tokens.spacing[8],
  },
  previewTitle: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
  },
  previewAuthor: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.textSecondary,
  },
  previewDetails: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.textSecondary,
  },
  warningBox: {
    padding: tokens.spacing[12],
    backgroundColor: '#FFFBEB',
    borderRadius: tokens.layout.radius.medium,
    borderWidth: 1,
    borderColor: '#F59E0B',
    gap: tokens.spacing[4],
  },
  warningTitle: {
    fontSize: tokens.typography.roles.body.fontSize,
    fontWeight: 'bold',
    color: '#B45309',
  },
  warningItem: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: '#92400E',
  },
  errorBox: {
    padding: tokens.spacing[12],
    backgroundColor: '#FDE8E8',
    borderRadius: tokens.layout.radius.small,
    borderWidth: 1,
    borderColor: tokens.colors.light.error,
  },
  errorText: {
    color: tokens.colors.light.error,
    fontSize: tokens.typography.roles.body.fontSize,
  },
  actionsRow: {
    marginTop: tokens.spacing[8],
  },
  progressContainer: {
    padding: tokens.spacing[24],
    alignItems: 'center',
    gap: tokens.spacing[16],
  },
  phaseText: {
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.text,
    fontWeight: '600',
    textAlign: 'center',
  },
  progressBarBackground: {
    width: '100%',
    height: 10,
    backgroundColor: tokens.colors.light.surface,
    borderRadius: 5,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: tokens.colors.light.primary,
    borderRadius: 5,
  },
  percentText: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.textSecondary,
    fontWeight: 'bold',
  },
  successContainer: {
    gap: tokens.spacing[12],
    alignItems: 'center',
  },
  successTitle: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.success || '#0E7A3E',
  },
  successMessage: {
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.text,
  },
});
