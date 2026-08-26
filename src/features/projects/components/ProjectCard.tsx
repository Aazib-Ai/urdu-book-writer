import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import { ProjectManifest } from '../../../domain/project-manifest';
import { tokens } from '../../../design-system/tokens';
import { useTranslation } from 'react-i18next';
import { useRTL } from '../../../localization/bidi';
import { toUrduDigits } from '../../../utils/numerals';

const URDU_MONTHS = [
  'جنوری',
  'فروری',
  'مارچ',
  'اپریل',
  'مئی',
  'جون',
  'جولائی',
  'اگست',
  'ستمبر',
  'اکتوبر',
  'نومبر',
  'دسمبر',
] as const;

export const formatCardDate = (dateVal: string | number | Date, isUrduRTL: boolean): string => {
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return '';
  if (isUrduRTL) {
    const day = toUrduDigits(d.getDate());
    const month = URDU_MONTHS[d.getMonth()];
    const year = toUrduDigits(d.getFullYear());
    return `${day} ${month} ${year}`;
  }
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export interface ProjectCardProps {
  project: ProjectManifest;
  isActive?: boolean;
  onOpen: (project: ProjectManifest) => void;
  onRename: (project: ProjectManifest) => void;
  onDuplicate: (project: ProjectManifest) => void;
  onDelete: (project: ProjectManifest) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  project,
  isActive,
  onOpen,
  onRename,
  onDuplicate,
  onDelete,
}) => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const formattedDate = formatCardDate(project.updatedAt, isRTL);

  const handleMenuAction = (action: () => void) => {
    setIsMenuOpen(false);
    action();
  };

  return (
    <View
      style={styles.cardWrapper}
      accessible
      accessibilityRole="none"
      accessibilityLabel={`${project.title}, ${project.author ? `${t('library.byAuthor')} ${project.author}` : ''}`}
    >
      <TouchableOpacity
        style={[styles.card, isActive && styles.activeCard]}
        onPress={() => onOpen(project)}
        accessibilityRole="button"
        accessibilityLabel={`${t('actions.open')}: ${project.title}`}
        accessibilityHint={t('library.projectOptions', { title: project.title })}
        testID={`project-card-${project.id}`}
      >
        {isActive && (
          <View style={styles.activeBadge}>
            <Text style={styles.activeBadgeText}>زیر تحریر</Text>
          </View>
        )}
        <View style={styles.bookCover}>
          <View style={styles.bookSpine} />
          <View style={styles.bookCoverInner}>
            <Text style={styles.bookCoverTitle} numberOfLines={2}>
              {project.title || t('library.untitled')}
            </Text>
          </View>
        </View>

        <View style={styles.bookInfo}>
          <Text style={[styles.title, { textAlign: isRTL ? 'right' : 'left' }]} numberOfLines={1}>
            {project.title || t('library.untitled')}
          </Text>

          {Boolean(project.author) && (
            <Text
              style={[styles.author, { textAlign: isRTL ? 'right' : 'left' }]}
              numberOfLines={1}
            >
              {project.author}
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
            {Boolean(project.pageConfigurationId) && (
              <View style={styles.presetBadge}>
                <Text style={styles.presetBadgeText}>
                  {project.pageConfigurationId?.toUpperCase()}
                </Text>
              </View>
            )}
            <Text style={styles.dateText}>{formattedDate}</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.overflowMenuButton}
          onPress={() => setIsMenuOpen(true)}
          testID={`project-menu-${project.id}`}
        >
          <Text style={styles.overflowMenuText}>⋮</Text>
        </TouchableOpacity>
      </TouchableOpacity>

      <Modal
        visible={isMenuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setIsMenuOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setIsMenuOpen(false)}>
          <View style={styles.modalOverlay}>
            <TouchableWithoutFeedback>
              <View style={styles.menuContainer}>
                <TouchableOpacity
                  testID={`project-open-${project.id}`}
                  style={styles.menuItem}
                  onPress={() => handleMenuAction(() => onOpen(project))}
                >
                  <Text style={styles.menuItemText}>کھولیں</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  testID={`project-rename-${project.id}`}
                  style={styles.menuItem}
                  onPress={() => handleMenuAction(() => onRename(project))}
                >
                  <Text style={styles.menuItemText}>نام تبدیل کریں</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  testID={`project-duplicate-${project.id}`}
                  style={styles.menuItem}
                  onPress={() => handleMenuAction(() => onDuplicate(project))}
                >
                  <Text style={styles.menuItemText}>نقل بنائیں</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  testID={`project-delete-${project.id}`}
                  style={[styles.menuItem, styles.menuItemDanger]}
                  onPress={() => handleMenuAction(() => onDelete(project))}
                >
                  <Text style={styles.menuItemTextDanger}>حذف کریں</Text>
                </TouchableOpacity>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    width: '48%',
    marginBottom: tokens.spacing[16],
  },
  card: {
    backgroundColor: tokens.colors.light.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    overflow: 'hidden',
    position: 'relative',
    height: 240,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  bookCover: {
    height: 135,
    backgroundColor: tokens.colors.light.primary,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  bookSpine: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 12,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  bookCoverInner: {
    marginLeft: 12,
    paddingHorizontal: tokens.spacing[8],
    paddingVertical: tokens.spacing[12],
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    width: '100%',
  },
  bookCoverTitle: {
    color: tokens.colors.light.accent,
    fontWeight: 'bold',
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  bookInfo: {
    padding: tokens.spacing[12],
    flex: 1,
    justifyContent: 'space-between',
  },
  title: {
    fontSize: tokens.typography.roles.body.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
  },
  author: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.textSecondary,
    marginTop: 4,
  },
  description: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.textSecondary,
    marginTop: 2,
  },
  metaRow: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: tokens.spacing[8],
  },
  dateText: {
    fontSize: 11,
    color: tokens.colors.light.textSecondary,
  },
  presetBadge: {
    backgroundColor: tokens.colors.light.surfaceVariant,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  presetBadgeText: {
    fontSize: 9,
    color: tokens.colors.light.primary,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  overflowMenuButton: {
    position: 'absolute',
    top: tokens.spacing[8],
    right: tokens.spacing[8],
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  overflowMenuText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
    lineHeight: 22,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContainer: {
    backgroundColor: tokens.colors.light.surface,
    borderRadius: 16,
    width: 220,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    padding: tokens.spacing[8],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  menuItem: {
    paddingVertical: tokens.spacing[12],
    paddingHorizontal: tokens.spacing[16],
    borderRadius: tokens.layout.radius.small,
  },
  menuItemDanger: {
    borderTopWidth: 1,
    borderTopColor: tokens.colors.light.border,
    marginTop: tokens.spacing[4],
  },
  menuItemText: {
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.text,
    textAlign: 'right',
  },
  menuItemTextDanger: {
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.error,
    textAlign: 'right',
    fontWeight: 'bold',
  },
  activeBadge: {
    backgroundColor: tokens.colors.light.primary,
    paddingVertical: 4,
    paddingHorizontal: 8,
    alignItems: 'center',
  },
  activeBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
    fontFamily: 'Noto Nastaliq Urdu',
  },
  activeCard: {
    borderColor: tokens.colors.light.primary,
    borderWidth: 2,
  },
});
