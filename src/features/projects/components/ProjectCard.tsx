import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ProjectManifest } from '../../../domain/project-manifest';
import { tokens } from '../../../design-system/tokens';
import { useTranslation } from 'react-i18next';
import { useRTL } from '../../../localization/bidi';

export interface ProjectCardProps {
  project: ProjectManifest;
  onOpen: (project: ProjectManifest) => void;
  onRename: (project: ProjectManifest) => void;
  onDuplicate: (project: ProjectManifest) => void;
  onDelete: (project: ProjectManifest) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  onOpen,
  onRename,
  onDuplicate,
  onDelete,
}) => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();

  const formattedDate = new Date(project.updatedAt).toLocaleDateString(isRTL ? 'ur-PK' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <View
      style={styles.card}
      accessible
      accessibilityRole="none"
      accessibilityLabel={`${project.title}, ${project.author ? `${t('library.byAuthor')} ${project.author}` : ''}`}
    >
      <TouchableOpacity
        style={styles.contentArea}
        onPress={() => onOpen(project)}
        accessibilityRole="button"
        accessibilityLabel={`${t('actions.open')}: ${project.title}`}
        accessibilityHint={t('library.projectOptions', { title: project.title })}
        testID={`project-card-${project.id}`}
      >
        <View style={[styles.headerRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Text style={[styles.title, { textAlign: isRTL ? 'right' : 'left' }]} numberOfLines={2}>
            {project.title || t('library.untitled')}
          </Text>
        </View>

        {Boolean(project.author) && (
          <Text style={[styles.author, { textAlign: isRTL ? 'right' : 'left' }]} numberOfLines={1}>
            {t('library.byAuthor')} {project.author}
          </Text>
        )}

        {Boolean(project.description) && (
          <Text
            style={[styles.description, { textAlign: isRTL ? 'right' : 'left' }]}
            numberOfLines={2}
          >
            {project.description}
          </Text>
        )}

        <View style={[styles.metaRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Text style={styles.dateText}>
            {t('library.modified')}: {formattedDate}
          </Text>
          {Boolean(project.pageConfigurationId) && (
            <View style={styles.presetBadge}>
              <Text style={styles.presetBadgeText}>{project.pageConfigurationId}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>

      <View style={[styles.actionsRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onOpen(project)}
          accessibilityRole="button"
          accessibilityLabel={`${t('actions.open')} ${project.title}`}
          testID={`project-open-${project.id}`}
        >
          <Text style={styles.actionPrimaryText}>{t('actions.open')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onRename(project)}
          accessibilityRole="button"
          accessibilityLabel={`${t('actions.rename')} ${project.title}`}
          testID={`project-rename-${project.id}`}
        >
          <Text style={styles.actionSecondaryText}>{t('actions.rename')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => onDuplicate(project)}
          accessibilityRole="button"
          accessibilityLabel={`${t('actions.duplicate')} ${project.title}`}
          testID={`project-duplicate-${project.id}`}
        >
          <Text style={styles.actionSecondaryText}>{t('actions.duplicate')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => onDelete(project)}
          accessibilityRole="button"
          accessibilityLabel={`${t('actions.delete')} ${project.title}`}
          testID={`project-delete-${project.id}`}
        >
          <Text style={styles.actionDeleteText}>{t('actions.delete')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: tokens.colors.light.background,
    borderRadius: tokens.layout.radius.large,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    marginBottom: tokens.spacing[16],
    overflow: 'hidden',
    elevation: tokens.layout.elevation.low,
  },
  contentArea: {
    padding: tokens.spacing[16],
  },
  headerRow: {
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: tokens.spacing[4],
  },
  title: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    lineHeight: tokens.typography.roles.heading2.lineHeight,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
    flex: 1,
  },
  author: {
    fontSize: tokens.typography.roles.bodySmall.fontSize,
    lineHeight: tokens.typography.roles.bodySmall.lineHeight,
    color: tokens.colors.light.textSecondary,
    marginBottom: tokens.spacing[8],
  },
  description: {
    fontSize: tokens.typography.roles.caption.fontSize,
    lineHeight: tokens.typography.roles.caption.lineHeight,
    color: tokens.colors.light.textSecondary,
    marginBottom: tokens.spacing[12],
  },
  metaRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: tokens.spacing[4],
  },
  dateText: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.textSecondary,
  },
  presetBadge: {
    backgroundColor: tokens.colors.light.surface,
    paddingHorizontal: tokens.spacing[8],
    paddingVertical: tokens.spacing[4],
    borderRadius: tokens.layout.radius.small,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  presetBadgeText: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.textSecondary,
    textTransform: 'uppercase',
  },
  actionsRow: {
    borderTopWidth: 1,
    borderTopColor: tokens.colors.light.border,
    backgroundColor: tokens.colors.light.surface,
    paddingHorizontal: tokens.spacing[8],
    paddingVertical: tokens.spacing[4],
    justifyContent: 'flex-end',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  actionButton: {
    minHeight: tokens.layout.touchTarget.min,
    minWidth: tokens.layout.touchTarget.min,
    paddingHorizontal: tokens.spacing[12],
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionPrimaryText: {
    fontSize: tokens.typography.roles.label.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.primary,
  },
  actionSecondaryText: {
    fontSize: tokens.typography.roles.label.fontSize,
    fontWeight: '500',
    color: tokens.colors.light.textSecondary,
  },
  deleteButton: {
    marginLeft: tokens.spacing[4],
  },
  actionDeleteText: {
    fontSize: tokens.typography.roles.label.fontSize,
    fontWeight: '500',
    color: tokens.colors.light.error,
  },
});
