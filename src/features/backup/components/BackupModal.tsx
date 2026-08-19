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
import { BackupService } from '../services/backup-service';
import { BackupProgress, BackupResult } from '../models/package';

export interface BackupModalProps {
  visible: boolean;
  project: ProjectManifest | null;
  allProjects?: ProjectManifest[];
  backupService: BackupService;
  onClose: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  visible,
  project: initialProject,
  allProjects = [],
  backupService,
  onClose,
}) => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();

  const [selectedProject, setSelectedProject] = useState<ProjectManifest | null>(
    initialProject || allProjects[0] || null,
  );
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [progress, setProgress] = useState<BackupProgress | null>(null);
  const [backupResult, setBackupResult] = useState<BackupResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    if (initialProject) setSelectedProject(initialProject);
  }, [initialProject]);

  const abortControllerRef = useRef<AbortController | null>(null);

  const currentProject = initialProject || selectedProject;

  const handleStartBackup = useCallback(async () => {
    if (!currentProject) return;

    setIsBackingUp(true);
    setError(null);
    setBackupResult(null);
    setProgress({ phase: 'preparing', percent: 5 });

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const result = await backupService.exportProjectPackage(currentProject.id, {
        signal: controller.signal,
        onProgress: (p) => setProgress(p),
      });
      setBackupResult(result);
    } catch (err) {
      if (controller.signal.aborted) {
        setError(t('backup.cancel'));
      } else {
        setError(err instanceof Error ? err.message : 'Backup failed');
      }
    } finally {
      setIsBackingUp(false);
      abortControllerRef.current = null;
    }
  }, [currentProject, backupService, t]);

  const handleCancel = useCallback(() => {
    if (isBackingUp && abortControllerRef.current) {
      abortControllerRef.current.abort();
    } else {
      setError(null);
      setProgress(null);
      setBackupResult(null);
      onClose();
    }
  }, [isBackingUp, onClose]);

  const getPhaseDescription = (phase?: string) => {
    switch (phase) {
      case 'preparing':
        return t('backup.phasePreparing');
      case 'exporting_content':
        return t('backup.phaseContent');
      case 'exporting_styles':
        return t('backup.phaseStyles');
      case 'exporting_assets':
        return t('backup.phaseAssets');
      case 'packaging':
        return t('backup.phasePackaging');
      case 'finalizing':
        return t('backup.phaseFinalizing');
      case 'completed':
        return t('backup.phaseCompleted');
      default:
        return t('backup.inProgress');
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleCancel}
      testID="backup-modal"
    >
      <SafeAreaView style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={[styles.header, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={styles.title} accessibilityRole="header">
              {t('backup.title')}
            </Text>
            <TouchableOpacity
              onPress={handleCancel}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel={t('actions.close')}
              testID="backup-close-button"
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.content}>
            {/* Project Info / Selection */}
            {!isBackingUp && !backupResult && (
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { textAlign: isRTL ? 'right' : 'left' }]}>
                  {t('backup.selectProject')}
                </Text>
                <View style={styles.projectCard}>
                  <Text style={[styles.projectTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
                    {currentProject?.title || t('library.untitled')}
                  </Text>
                  {Boolean(currentProject?.author) && (
                    <Text style={[styles.projectAuthor, { textAlign: isRTL ? 'right' : 'left' }]}>
                      {t('library.byAuthor')}: {currentProject?.author}
                    </Text>
                  )}
                </View>

                {error && (
                  <View style={styles.errorBox} testID="backup-error-box">
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                )}

                <View style={styles.actionsRow}>
                  <Button
                    label={t('backup.startBackup')}
                    onPress={handleStartBackup}
                    testID="start-backup-button"
                  />
                </View>
              </View>
            )}

            {/* In Progress */}
            {isBackingUp && (
              <View style={styles.progressContainer} testID="backup-progress-container">
                <ActivityIndicator size="large" color={tokens.colors.light.primary} />
                <Text style={styles.phaseText}>{getPhaseDescription(progress?.phase)}</Text>
                {progress && (
                  <View style={styles.progressBarBackground}>
                    <View style={[styles.progressBarFill, { width: `${progress.percent}%` }]} />
                  </View>
                )}
                <Text style={styles.percentText}>{progress?.percent ?? 0}%</Text>

                <TouchableOpacity
                  onPress={handleCancel}
                  style={styles.cancelActionButton}
                  accessibilityRole="button"
                  accessibilityLabel={t('backup.cancel')}
                  testID="cancel-backup-button"
                >
                  <Text style={styles.cancelActionText}>{t('backup.cancel')}</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Completed / Success */}
            {backupResult && (
              <View style={styles.successContainer} testID="backup-success-container">
                <Text style={styles.successTitle}>{t('backup.successTitle')}</Text>
                <Text style={[styles.successMessage, { textAlign: isRTL ? 'right' : 'left' }]}>
                  {t('backup.successMessage', { filename: backupResult.filename })}
                </Text>

                {/* Compliance report details */}
                {backupResult.complianceReport.excludedFonts.length > 0 && (
                  <View style={styles.complianceBox} testID="backup-compliance-box">
                    <Text style={[styles.complianceTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
                      ⚠️ {t('backup.complianceTitle')}
                    </Text>
                    <Text style={[styles.complianceNote, { textAlign: isRTL ? 'right' : 'left' }]}>
                      {t('backup.excludedFontsNote')}
                    </Text>
                    {backupResult.complianceReport.excludedFonts.map((font, idx) => (
                      <Text
                        key={idx}
                        style={[styles.excludedFontItem, { textAlign: isRTL ? 'right' : 'left' }]}
                      >
                        • {font.fontName} ({font.details})
                      </Text>
                    ))}
                  </View>
                )}

                <View style={styles.actionsRow}>
                  <Button
                    label={t('actions.close')}
                    onPress={onClose}
                    testID="backup-done-button"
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
  projectCard: {
    padding: tokens.spacing[16],
    backgroundColor: tokens.colors.light.surface,
    borderRadius: tokens.layout.radius.medium,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    gap: tokens.spacing[4],
  },
  projectTitle: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
  },
  projectAuthor: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.textSecondary,
  },
  actionsRow: {
    marginTop: tokens.spacing[8],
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
  cancelActionButton: {
    minHeight: tokens.layout.touchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: tokens.spacing[16],
  },
  cancelActionText: {
    color: tokens.colors.light.error,
    fontWeight: 'bold',
    fontSize: tokens.typography.roles.body.fontSize,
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
  complianceBox: {
    width: '100%',
    padding: tokens.spacing[12],
    backgroundColor: '#FFFBEB',
    borderRadius: tokens.layout.radius.medium,
    borderWidth: 1,
    borderColor: '#F59E0B',
    gap: tokens.spacing[8],
  },
  complianceTitle: {
    fontWeight: 'bold',
    color: '#B45309',
    fontSize: tokens.typography.roles.body.fontSize,
  },
  complianceNote: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: '#92400E',
  },
  excludedFontItem: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: '#78350F',
  },
});
