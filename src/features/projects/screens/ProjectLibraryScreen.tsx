import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProjectManifest } from '../../../domain/project-manifest';
import { ProjectCard } from '../components/ProjectCard';
import { RenameProjectModal } from '../components/RenameProjectModal';
import { DeleteProjectModal } from '../components/DeleteProjectModal';
import { CreateProjectScreen } from './CreateProjectScreen';
import { OfflinePrivacyBanner } from '../components/OfflinePrivacyBanner';
import { TextField } from '../../../design-system/components/TextField';
import { EmptyState } from '../../../design-system/components/EmptyState';
import { Button } from '../../../design-system/components/Button';
import { tokens } from '../../../design-system/tokens';
import { useProjects } from '../context/ProjectContext';
import { useTranslation } from 'react-i18next';
import { useRTL } from '../../../localization/bidi';
import { useRouter } from 'expo-router';

import { BackupModal, RestoreModal, TextImportModal } from '../../backup';
import { BackupService } from '../../backup/services/backup-service';
import { RestoreService } from '../../backup/services/restore-service';
import { TextImportService } from '../../backup/services/text-import-service';
import { InMemoryBackupFileAdapter } from '../../backup/services/file-system-adapter';
import { SQLiteProjectRepository } from '../../../infrastructure/persistence/project-repository';
import { SQLiteOutlineRepository } from '../../../infrastructure/persistence/outline-repository';
import { SQLiteContentRepository } from '../../../infrastructure/persistence/content-repository';
import { SQLitePageConfigRepository } from '../../../infrastructure/persistence/page-config-repository';
import { SQLiteStyleRepository } from '../../../infrastructure/persistence/style-repository';
import { SQLiteAssetRepository } from '../../../infrastructure/persistence/asset-repository';
import { getDatabase } from '../../../infrastructure/persistence/database';
import {
  ProjectRepository,
  OutlineRepository,
  ContentRepository,
  StyleRepository,
  PageConfigRepository,
  AssetRepository,
} from '../../../domain/repositories';

export interface ProjectLibraryScreenProps {
  onOpenProject?: (project: ProjectManifest) => void;
}

export const ProjectLibraryScreen: React.FC<ProjectLibraryScreenProps> = ({ onOpenProject }) => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();
  const router = useRouter();

  const {
    projects,
    isLoading,
    error,
    loadProjects,
    createProject,
    renameProject,
    duplicateProject,
    deleteProject,
    setActiveProjectId,
    projectService,
  } = useProjects();

  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [projectToRename, setProjectToRename] = useState<ProjectManifest | null>(null);
  const [projectToDelete, setProjectToDelete] = useState<ProjectManifest | null>(null);
  const [projectToBackup, setProjectToBackup] = useState<ProjectManifest | null>(null);
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [isRestoreOpen, setIsRestoreOpen] = useState(false);
  const [isTextImportOpen, setIsTextImportOpen] = useState(false);
  const [isDuplicating, setIsDuplicating] = useState(false);

  const fileAdapter = useMemo(() => new InMemoryBackupFileAdapter(), []);

  const { backupService, restoreService, textImportService } = useMemo(() => {
    try {
      const db = getDatabase();
      const projectRepo = new SQLiteProjectRepository(db);
      const outlineRepo = new SQLiteOutlineRepository(db);
      const contentRepo = new SQLiteContentRepository(db);
      const pageConfigRepo = new SQLitePageConfigRepository(db);
      const styleRepo = new SQLiteStyleRepository(db);
      const assetRepo = new SQLiteAssetRepository(db);
      const dummyFontRegistry = {
        getAllFonts: async () => [],
        getFontById: async () => null,
        getFontByChecksum: async () => null,
        saveFont: async () => {},
        deleteFont: async () => {},
      };

      const bService = new BackupService(
        projectRepo,
        outlineRepo,
        contentRepo,
        styleRepo,
        pageConfigRepo,
        assetRepo,
        dummyFontRegistry,
        fileAdapter,
      );

      const rService = new RestoreService(
        projectRepo,
        outlineRepo,
        contentRepo,
        styleRepo,
        pageConfigRepo,
        assetRepo,
        dummyFontRegistry,
        fileAdapter,
      );

      const tService = new TextImportService(
        projectRepo,
        outlineRepo,
        contentRepo,
        pageConfigRepo,
        styleRepo,
        fileAdapter,
      );

      return { backupService: bService, restoreService: rService, textImportService: tService };
    } catch {
      // Dummy fallbacks for test/decoupled environments
      const dummyProjectRepo: ProjectRepository = {
        create: async () => {},
        findById: async () => null,
        findAll: async () => [],
        update: async () => {},
        delete: async () => {},
      };
      const dummyOutlineRepo: OutlineRepository = {
        loadTree: async () => [],
        saveTree: async () => {},
      };
      const dummyContentRepo: ContentRepository = {
        loadDocument: async () => null,
        saveDocument: async () => {},
      };
      const dummyStyleRepo: StyleRepository = {
        loadStyleSheet: async () => null,
        saveStyleSheet: async () => {},
      };
      const dummyPageConfigRepo: PageConfigRepository = {
        load: async () => null,
        save: async () => {},
      };
      const dummyAssetRepo: AssetRepository = {
        register: async () => {},
        remove: async () => {},
        findById: async () => null,
        findByChecksum: async () => null,
        listByProject: async () => [],
      };
      const dummyFontRegistry = {
        getAllFonts: async () => [],
        getFontById: async () => null,
        getFontByChecksum: async () => null,
        saveFont: async () => {},
        deleteFont: async () => {},
      };
      return {
        backupService: new BackupService(
          dummyProjectRepo,
          dummyOutlineRepo,
          dummyContentRepo,
          dummyStyleRepo,
          dummyPageConfigRepo,
          dummyAssetRepo,
          dummyFontRegistry,
          fileAdapter,
        ),
        restoreService: new RestoreService(
          dummyProjectRepo,
          dummyOutlineRepo,
          dummyContentRepo,
          dummyStyleRepo,
          dummyPageConfigRepo,
          dummyAssetRepo,
          dummyFontRegistry,
          fileAdapter,
        ),
        textImportService: new TextImportService(
          dummyProjectRepo,
          dummyOutlineRepo,
          dummyContentRepo,
          dummyPageConfigRepo,
          dummyStyleRepo,
          fileAdapter,
        ),
      };
    }
  }, [fileAdapter]);

  const filteredProjects = useMemo(() => {
    return projectService.filterProjects(projects, searchQuery);
  }, [projects, searchQuery, projectService]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await loadProjects();
    } finally {
      setIsRefreshing(false);
    }
  }, [loadProjects]);

  const handleOpen = useCallback(
    (project: ProjectManifest) => {
      setActiveProjectId(project.id);
      if (onOpenProject) {
        onOpenProject(project);
      } else {
        try {
          router.push('/write');
        } catch {
          // Ignore navigation errors in testing environment
        }
      }
    },
    [setActiveProjectId, onOpenProject, router],
  );

  const handleDuplicate = useCallback(
    async (project: ProjectManifest) => {
      setIsDuplicating(true);
      try {
        const duplicated = await duplicateProject(project.id);
        Alert.alert(t('projectModals.duplicateSuccess'), duplicated.title);
      } catch (err) {
        Alert.alert(t('states.error'), err instanceof Error ? err.message : 'Duplication failed');
      } finally {
        setIsDuplicating(false);
      }
    },
    [duplicateProject, t],
  );

  const handleBackupPress = useCallback(() => {
    const first = projects[0];
    if (first) {
      setProjectToBackup(first);
    }
    setIsBackupOpen(true);
  }, [projects]);

  const handleRestorePress = useCallback(() => {
    setIsRestoreOpen(true);
  }, []);

  const handleTextImportPress = useCallback(() => {
    setIsTextImportOpen(true);
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header bar */}
        <View style={[styles.header, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <Text style={styles.headerTitle} accessibilityRole="header">
            {t('library.title')}
          </Text>

          <View style={[styles.headerActions, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <TouchableOpacity
              style={styles.headerIconButton}
              onPress={handleBackupPress}
              accessibilityRole="button"
              accessibilityLabel={t('library.backup')}
              testID="library-backup-button"
            >
              <Text style={styles.headerActionText}>{t('library.backup')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.headerIconButton}
              onPress={handleRestorePress}
              accessibilityRole="button"
              accessibilityLabel={t('library.restore')}
              testID="library-restore-button"
            >
              <Text style={styles.headerActionText}>{t('library.restore')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.headerIconButton}
              onPress={handleTextImportPress}
              accessibilityRole="button"
              accessibilityLabel={t('textImport.title')}
              testID="library-import-text-button"
            >
              <Text style={styles.headerActionText}>{t('textImport.title')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Primary New Book Button */}
        <View style={styles.topActionsRow}>
          <Button
            label={t('library.createNewBook')}
            onPress={() => setIsWizardOpen(true)}
            testID="create-book-button"
          />
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <TextField
            label=""
            placeholder={t('library.searchPlaceholder')}
            value={searchQuery}
            onChangeText={setSearchQuery}
            testID="library-search-input"
          />
          {Boolean(searchQuery) && (
            <TouchableOpacity
              style={[
                styles.searchClearButton,
                isRTL ? styles.searchClearButtonRtl : styles.searchClearButtonLtr,
              ]}
              onPress={() => setSearchQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              testID="search-clear-button"
            >
              <Text style={styles.searchClearText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Main Content Area */}
        {isLoading && !isRefreshing ? (
          <View style={styles.centerContainer} testID="library-loading">
            <ActivityIndicator size="large" color={tokens.colors.light.primary} />
            <Text style={styles.loadingText}>{t('states.loading')}</Text>
          </View>
        ) : error ? (
          <View style={styles.centerContainer} testID="library-error">
            <Text style={styles.errorTitle}>{t('library.errorTitle')}</Text>
            <Text style={styles.errorDescription}>{error || t('library.errorDescription')}</Text>
            <Button
              label={t('states.retry')}
              onPress={loadProjects}
              testID="library-retry-button"
            />
          </View>
        ) : projects.length === 0 ? (
          <View style={styles.emptyContainer} testID="library-empty">
            <OfflinePrivacyBanner />
            <EmptyState
              title={t('library.emptyTitle')}
              description={t('library.emptyDescription')}
              actionLabel={t('library.createNewBook')}
              onAction={() => setIsWizardOpen(true)}
            />
          </View>
        ) : filteredProjects.length === 0 ? (
          <View style={styles.emptyContainer} testID="library-search-empty">
            <EmptyState
              title={t('library.noSearchResultsTitle')}
              description={t('library.noSearchResultsDescription')}
              actionLabel={t('actions.cancel')}
              onAction={() => setSearchQuery('')}
            />
          </View>
        ) : (
          <FlatList
            data={filteredProjects}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <ProjectCard
                project={item}
                onOpen={handleOpen}
                onRename={(p) => setProjectToRename(p)}
                onDuplicate={handleDuplicate}
                onDelete={(p) => setProjectToDelete(p)}
              />
            )}
            ListHeaderComponent={<OfflinePrivacyBanner />}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handleRefresh}
                colors={[tokens.colors.light.primary]}
              />
            }
            initialNumToRender={10}
            maxToRenderPerBatch={10}
            windowSize={5}
            removeClippedSubviews={true}
            testID="projects-list"
          />
        )}

        {/* Create Project Wizard Modal */}
        <CreateProjectScreen
          visible={isWizardOpen}
          onClose={() => setIsWizardOpen(false)}
          onCreateProject={createProject}
          onProjectCreated={handleOpen}
        />

        {/* Rename Project Modal */}
        <RenameProjectModal
          visible={Boolean(projectToRename)}
          project={projectToRename}
          onClose={() => setProjectToRename(null)}
          onSave={async (project, newTitle) => {
            await renameProject(project.id, newTitle);
          }}
        />

        {/* Delete Project Modal */}
        <DeleteProjectModal
          visible={Boolean(projectToDelete)}
          project={projectToDelete}
          onClose={() => setProjectToDelete(null)}
          onConfirmDelete={async (project) => {
            await deleteProject(project.id);
          }}
        />

        {/* Backup Modal */}
        <BackupModal
          visible={isBackupOpen}
          project={projectToBackup || projects[0] || null}
          allProjects={projects}
          backupService={backupService}
          onClose={() => setIsBackupOpen(false)}
        />

        {/* Restore Modal */}
        <RestoreModal
          visible={isRestoreOpen}
          restoreService={restoreService}
          fileAdapter={fileAdapter}
          onClose={() => setIsRestoreOpen(false)}
          onProjectRestored={async (restored) => {
            await loadProjects();
            handleOpen(restored);
          }}
        />

        {/* Text Import Modal */}
        <TextImportModal
          visible={isTextImportOpen}
          textImportService={textImportService}
          fileAdapter={fileAdapter}
          onClose={() => setIsTextImportOpen(false)}
          onImportCompleted={async (res) => {
            await loadProjects();
            if (res.project) {
              handleOpen(res.project);
            }
          }}
        />

        {/* Duplicating indicator overlay */}
        {isDuplicating && (
          <View style={styles.duplicatingOverlay} testID="duplicating-overlay">
            <ActivityIndicator size="large" color={tokens.colors.light.primary} />
            <Text style={styles.duplicatingText}>{t('actions.duplicating')}</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: tokens.colors.light.background,
  },
  container: {
    flex: 1,
    backgroundColor: tokens.colors.light.background,
  },
  header: {
    paddingHorizontal: tokens.spacing[16],
    paddingVertical: tokens.spacing[12],
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.light.border,
  },
  headerTitle: {
    fontSize: tokens.typography.roles.heading1.fontSize,
    lineHeight: tokens.typography.roles.heading1.lineHeight,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
  },
  headerActions: {
    alignItems: 'center',
    gap: tokens.spacing[8],
  },
  headerIconButton: {
    minHeight: tokens.layout.touchTarget.min,
    paddingHorizontal: tokens.spacing[12],
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: tokens.layout.radius.medium,
    backgroundColor: tokens.colors.light.surface,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  headerActionText: {
    fontSize: tokens.typography.roles.caption.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.primary,
  },
  topActionsRow: {
    paddingHorizontal: tokens.spacing[16],
    paddingTop: tokens.spacing[12],
  },
  searchContainer: {
    paddingHorizontal: tokens.spacing[16],
    paddingTop: tokens.spacing[8],
    position: 'relative',
  },
  searchClearButton: {
    position: 'absolute',
    top: tokens.spacing[12],
    width: tokens.layout.touchTarget.min,
    height: tokens.layout.touchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  searchClearButtonLtr: {
    right: tokens.spacing[20],
  },
  searchClearButtonRtl: {
    left: tokens.spacing[20],
  },
  searchClearText: {
    fontSize: 16,
    color: tokens.colors.light.textSecondary,
    fontWeight: 'bold',
  },
  listContent: {
    padding: tokens.spacing[16],
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: tokens.spacing[24],
    gap: tokens.spacing[16],
  },
  emptyContainer: {
    flex: 1,
    padding: tokens.spacing[16],
  },
  loadingText: {
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.textSecondary,
  },
  errorTitle: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.error,
    textAlign: 'center',
  },
  errorDescription: {
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.textSecondary,
    textAlign: 'center',
  },
  duplicatingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: tokens.spacing[12],
    zIndex: 999,
  },
  duplicatingText: {
    fontSize: tokens.typography.roles.body.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
  },
});
