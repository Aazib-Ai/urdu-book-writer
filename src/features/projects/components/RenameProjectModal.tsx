import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity } from 'react-native';
import { ProjectManifest } from '../../../domain/project-manifest';
import { TextField } from '../../../design-system/components/TextField';
import { Button } from '../../../design-system/components/Button';
import { tokens } from '../../../design-system/tokens';
import { useTranslation } from 'react-i18next';
import { useRTL } from '../../../localization/bidi';

export interface RenameProjectModalProps {
  visible: boolean;
  project: ProjectManifest | null;
  onClose: () => void;
  onSave: (project: ProjectManifest, newTitle: string) => Promise<void>;
}

export const RenameProjectModal: React.FC<RenameProjectModalProps> = ({
  visible,
  project,
  onClose,
  onSave,
}) => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();
  const [title, setTitle] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (project) {
      setTitle(project.title);
      setError(undefined);
    }
  }, [project, visible]);

  const handleSave = async () => {
    const trimmed = title.trim();
    if (!trimmed) {
      setError(t('projectModals.renameError'));
      return;
    }

    if (!project) return;

    setIsSaving(true);
    try {
      await onSave(project, trimmed);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('states.error'));
    } finally {
      setIsSaving(false);
    }
  };

  if (!project) return null;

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
            {t('projectModals.renameTitle')}
          </Text>

          <TextField
            label={t('projectModals.renameLabel')}
            value={title}
            onChangeText={(text) => {
              setTitle(text);
              if (error) setError(undefined);
            }}
            error={error}
            autoFocus
            testID="rename-title-input"
          />

          <View style={[styles.buttonsRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
              disabled={isSaving}
              accessibilityRole="button"
              accessibilityLabel={t('actions.cancel')}
              testID="rename-cancel-button"
            >
              <Text style={styles.cancelButtonText}>{t('actions.cancel')}</Text>
            </TouchableOpacity>

            <Button
              label={t('actions.save')}
              onPress={handleSave}
              loading={isSaving}
              disabled={isSaving}
              testID="rename-save-button"
            />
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
    maxWidth: 420,
    backgroundColor: tokens.colors.dark.surface,
    borderRadius: tokens.layout.radius.medium,
    borderWidth: 1,
    borderColor: tokens.colors.dark.border,
    padding: tokens.spacing[24],
    elevation: tokens.layout.elevation.high,
  },
  modalTitle: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    lineHeight: tokens.typography.roles.heading2.lineHeight,
    fontWeight: 'bold',
    color: tokens.colors.dark.text,
    marginBottom: tokens.spacing[16],
  },
  buttonsRow: {
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginTop: tokens.spacing[16],
    gap: tokens.spacing[12],
  },
  cancelButton: {
    minHeight: tokens.layout.touchTarget.min,
    minWidth: tokens.layout.touchTarget.min,
    paddingHorizontal: tokens.spacing[16],
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: tokens.typography.roles.label.fontSize,
    fontWeight: '500',
    color: tokens.colors.dark.textSecondary,
  },
});
