import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { ProjectManifest } from '../../../domain/project-manifest';
import { tokens } from '../../../design-system/tokens';
import { useTranslation } from 'react-i18next';
import { useRTL } from '../../../localization/bidi';

export interface DeleteProjectModalProps {
  visible: boolean;
  project: ProjectManifest | null;
  onClose: () => void;
  onConfirmDelete: (project: ProjectManifest) => Promise<void>;
}

export const DeleteProjectModal: React.FC<DeleteProjectModalProps> = ({
  visible,
  project,
  onClose,
  onConfirmDelete,
}) => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();
  const [isDeleting, setIsDeleting] = useState(false);

  if (!project) return null;

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await onConfirmDelete(project);
      onClose();
    } catch (err) {
      console.error('Delete failed:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      accessible
      accessibilityViewIsModal
    >
      <View style={styles.backdrop}>
        <View style={styles.modalCard}>
          <Text style={[styles.modalTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
            {t('projectModals.deleteTitle')}
          </Text>

          <Text style={[styles.confirmMessage, { textAlign: isRTL ? 'right' : 'left' }]}>
            {t('projectModals.deleteConfirmMessage', { title: project.title })}
          </Text>

          <View style={styles.warningBox}>
            <Text style={[styles.warningText, { textAlign: isRTL ? 'right' : 'left' }]}>
              {t('projectModals.deleteWarning')}
            </Text>
          </View>

          <View style={[styles.buttonsRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
              disabled={isDeleting}
              accessibilityRole="button"
              accessibilityLabel={t('projectModals.deleteCancelButton')}
              testID="delete-cancel-button"
            >
              <Text style={styles.cancelButtonText}>{t('projectModals.deleteCancelButton')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={handleDelete}
              disabled={isDeleting}
              accessibilityRole="button"
              accessibilityLabel={t('projectModals.deleteConfirmButton')}
              testID="delete-confirm-button"
            >
              <Text style={styles.deleteButtonText}>
                {isDeleting ? t('states.loading') : t('projectModals.deleteConfirmButton')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: tokens.spacing[20],
  },
  modalCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: tokens.colors.dark.surface,
    borderRadius: tokens.layout.radius.medium,
    padding: tokens.spacing[24],
    elevation: tokens.layout.elevation.high,
    borderWidth: 1,
    borderColor: tokens.colors.dark.border,
  },
  modalTitle: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    lineHeight: tokens.typography.roles.heading2.lineHeight,
    fontWeight: 'bold',
    color: tokens.colors.dark.error,
    marginBottom: tokens.spacing[12],
  },
  confirmMessage: {
    fontSize: tokens.typography.roles.bodyLarge.fontSize,
    lineHeight: tokens.typography.roles.bodyLarge.lineHeight,
    color: tokens.colors.dark.text,
    fontWeight: 'bold',
    marginBottom: tokens.spacing[12],
  },
  warningBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: tokens.layout.radius.medium,
    padding: tokens.spacing[12],
    borderWidth: 1,
    borderColor: tokens.colors.dark.error,
    marginBottom: tokens.spacing[20],
  },
  warningText: {
    fontSize: tokens.typography.roles.bodySmall.fontSize,
    lineHeight: tokens.typography.roles.bodySmall.lineHeight,
    color: tokens.colors.dark.error,
  },
  buttonsRow: {
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: tokens.spacing[12],
  },
  cancelButton: {
    minHeight: tokens.layout.touchTarget.min,
    minWidth: tokens.layout.touchTarget.min,
    paddingHorizontal: tokens.spacing[16],
    paddingVertical: tokens.spacing[12],
    borderRadius: tokens.layout.radius.small,
    borderWidth: 1,
    borderColor: tokens.colors.dark.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: tokens.typography.roles.label.fontSize,
    fontWeight: '500',
    color: tokens.colors.dark.text,
  },
  deleteButton: {
    minHeight: tokens.layout.touchTarget.min,
    minWidth: tokens.layout.touchTarget.min,
    paddingHorizontal: tokens.spacing[16],
    paddingVertical: tokens.spacing[12],
    borderRadius: tokens.layout.radius.small,
    backgroundColor: tokens.colors.dark.error,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    fontSize: tokens.typography.roles.label.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.dark.onPrimary,
  },
});
