import React, { useState, useMemo, useCallback, useEffect } from 'react';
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

import { toUrduDigits } from '../../../utils/numerals';

export interface ProjectLibraryScreenProps {
  onOpenProject?: (project: ProjectManifest) => void;
}

export const ProjectLibraryScreen: React.FC<ProjectLibraryScreenProps> = ({ onOpenProject }) => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();
  const router = useRouter();

  const {
    projects,
    activeProjectId,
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
  const [filterType, setFilterType] = useState<'all' | 'recent' | 'drafts'>('all');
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

      return {
        backupService: new BackupService(
          projectRepo,
          outlineRepo,
          contentRepo,
          styleRepo,
          pageConfigRepo,
          assetRepo,
          dummyFontRegistry,
          fileAdapter,
        ),
        restoreService: new RestoreService(
          projectRepo,
          outlineRepo,
          contentRepo,
          styleRepo,
          pageConfigRepo,
          assetRepo,
          dummyFontRegistry,
          fileAdapter,
        ),
        textImportService: new TextImportService(
          projectRepo,
          outlineRepo,
          contentRepo,
          pageConfigRepo,
          styleRepo,
          fileAdapter,
        ),
      };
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
    let filtered = projectService.filterProjects(projects, searchQuery);
    switch (filterType) {
      case 'recent':
        filtered = filtered.sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
        );
        break;
      case 'drafts':
        filtered = filtered.filter((p) => !p.author || !p.description);
        break;
    }
    return filtered;
  }, [projects, searchQuery, filterType, projectService]);

  const [totalChapters, setTotalChapters] = useState(0);

  useEffect(() => {
    let count = 0;
    const loadCounts = async () => {
      for (const p of projects) {
        try {
          const nodes = await projectService.outlineRepo.loadTree(p.id);
          count += nodes.filter((n) => n.type === 'chapter').length;
        } catch {}
      }
      setTotalChapters(count);
    };
    if (projects.length > 0) loadCounts();
  }, [projects, projectService]);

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

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Top Header Bar */}
        <View style={[styles.topActionBar, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <TouchableOpacity
            style={styles.primaryCta}
            onPress={() => setIsWizardOpen(true)}
            testID="create-book-button"
          >
            <Text style={styles.primaryCtaText}>+ نیا مسودہ بنائیں</Text>
          </TouchableOpacity>

          <View style={[styles.actionIcons, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => router.push('/settings')}
              testID="settings-button"
            >
              <Text style={styles.iconText}>⚙️</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => {
                setProjectToBackup(projects[0] || null);
                setIsBackupOpen(true);
              }}
              testID="library-backup-button"
            >
              <Text style={styles.iconText}>💾</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => setIsRestoreOpen(true)}
              testID="library-restore-button"
            >
              <Text style={styles.iconText}>📂</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => setIsTextImportOpen(true)}
              testID="library-import-text-button"
            >
              <Text style={styles.iconText}>📥</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Welcome / Hero Section */}
        <View style={[styles.heroSection, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <View style={{ alignItems: isRTL ? 'flex-end' : 'flex-start', flex: 1 }}>
            <Text style={styles.greeting}>خوش آمدید</Text>
            <Text style={styles.subtitle}>اپنے خیالات کو ایک خوبصورت کتاب میں تبدیل کریں</Text>
          </View>
          <View style={styles.statsChip}>
            <Text style={styles.statsText}>
              {projects.length === 1 ? '۱ کتاب' : `${toUrduDigits(projects.length)} کتب`} •{' '}
              {totalChapters === 1 ? '۱ باب' : `${toUrduDigits(totalChapters)} ابواب`}
            </Text>
          </View>
        </View>

        {/* Filter & Search Bar */}
        <View style={styles.filterSearchRow}>
          <View style={[styles.searchBar, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextField
              label=""
              placeholder={t('library.searchPlaceholder')}
              value={searchQuery}
              onChangeText={setSearchQuery}
              testID="library-search-input"
              style={styles.searchInput}
            />
            {Boolean(searchQuery) && (
              <TouchableOpacity onPress={() => setSearchQuery('')} testID="search-clear-button">
                <Text style={styles.searchIcon}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={[styles.filterChips, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
          <TouchableOpacity
            onPress={() => setFilterType('all')}
            style={[styles.chip, filterType === 'all' && styles.chipActive]}
          >
            <Text style={[styles.chipText, filterType === 'all' && styles.chipActiveText]}>
              تمام کتب
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFilterType('recent')}
            style={[styles.chip, filterType === 'recent' && styles.chipActive]}
          >
            <Text style={[styles.chipText, filterType === 'recent' && styles.chipActiveText]}>
              حالیہ
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFilterType('drafts')}
            style={[styles.chip, filterType === 'drafts' && styles.chipActive]}
          >
            <Text style={[styles.chipText, filterType === 'drafts' && styles.chipActiveText]}>
              مسودات
            </Text>
          </TouchableOpacity>
        </View>

        {/* Main Content Area */}
        {isLoading && !isRefreshing ? (
          <View style={styles.centerContainer} testID="library-loading">
            <ActivityIndicator size="large" color={tokens.colors.dark.primary} />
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
            numColumns={2}
            columnWrapperStyle={styles.row}
            renderItem={({ item }) => (
              <ProjectCard
                project={item}
                isActive={item.id === activeProjectId}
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
                colors={[tokens.colors.dark.primary]}
              />
            }
            testID="projects-list"
          />
        )}

        <CreateProjectScreen
          visible={isWizardOpen}
          onClose={() => setIsWizardOpen(false)}
          onCreateProject={createProject}
          onProjectCreated={handleOpen}
        />
        <RenameProjectModal
          visible={Boolean(projectToRename)}
          project={projectToRename}
          onClose={() => setProjectToRename(null)}
          onSave={async (project, newTitle) => {
            await renameProject(project.id, newTitle);
          }}
        />
        <DeleteProjectModal
          visible={Boolean(projectToDelete)}
          project={projectToDelete}
          onClose={() => setProjectToDelete(null)}
          onConfirmDelete={async (project) => {
            await deleteProject(project.id);
          }}
        />
        <BackupModal
          visible={isBackupOpen}
          project={projectToBackup || projects[0] || null}
          allProjects={projects}
          backupService={backupService}
          onClose={() => setIsBackupOpen(false)}
        />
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

        {isDuplicating && (
          <View style={styles.duplicatingOverlay} testID="duplicating-overlay">
            <ActivityIndicator size="large" color={tokens.colors.dark.primary} />
            <Text style={styles.duplicatingText}>{t('actions.duplicating')}</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: tokens.colors.light.background },
  container: {
    flex: 1,
    backgroundColor: tokens.colors.light.background,
    padding: tokens.spacing[16],
  },
  topActionBar: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: tokens.spacing[20],
  },
  primaryCta: {
    backgroundColor: tokens.colors.light.accent,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 24,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
  },
  primaryCtaText: { color: tokens.colors.light.primary, fontWeight: 'bold', fontSize: 14 },
  actionIcons: { gap: tokens.spacing[8] },
  iconButton: {
    padding: tokens.spacing[8],
    borderRadius: 20,
    backgroundColor: tokens.colors.light.surface,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  iconText: { color: tokens.colors.light.text, fontSize: 16 },
  heroSection: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: tokens.spacing[20],
    paddingVertical: tokens.spacing[8],
  },
  greeting: {
    fontSize: 32,
    color: tokens.colors.light.text,
    fontWeight: 'bold',
    marginBottom: tokens.spacing[4],
    fontFamily: 'Noto Nastaliq Urdu',
  },
  subtitle: { fontSize: 15, color: tokens.colors.light.textSecondary, flexWrap: 'wrap' },
  statsChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: tokens.colors.light.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  statsText: { color: tokens.colors.light.primary, fontSize: 13, fontWeight: 'bold' },
  filterSearchRow: { marginBottom: tokens.spacing[12] },
  searchBar: {
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    borderRadius: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    backgroundColor: tokens.colors.light.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  searchIcon: { color: tokens.colors.light.textSecondary, fontSize: 16 },
  searchInput: {
    flex: 1,
    height: 44,
    color: tokens.colors.light.text,
    backgroundColor: 'transparent',
    paddingHorizontal: 8,
  },
  filterChips: { gap: tokens.spacing[8], marginBottom: tokens.spacing[16] },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: tokens.colors.light.surface,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
  },
  chipActive: {
    backgroundColor: tokens.colors.light.primary,
    borderColor: tokens.colors.light.primary,
  },
  chipText: { color: tokens.colors.light.textSecondary, fontWeight: '500', fontSize: 13 },
  chipActiveText: { color: tokens.colors.light.onPrimary, fontWeight: 'bold' },
  listContent: { paddingBottom: tokens.spacing[32] },
  row: { justifyContent: 'space-between' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { flex: 1 },
  loadingText: { color: tokens.colors.light.textSecondary, marginTop: tokens.spacing[8] },
  errorTitle: {
    fontSize: 18,
    color: tokens.colors.light.error,
    fontWeight: 'bold',
    marginBottom: tokens.spacing[8],
  },
  errorDescription: { color: tokens.colors.light.textSecondary, marginBottom: tokens.spacing[16] },
  duplicatingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  duplicatingText: { color: '#FFFFFF', fontWeight: 'bold', marginTop: tokens.spacing[12] },
});
