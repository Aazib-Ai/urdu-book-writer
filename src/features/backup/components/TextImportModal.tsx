import React, { useState, useCallback } from 'react';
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
import { ProjectId, NodeId } from '../../../domain/ids';
import { Button } from '../../../design-system/components/Button';
import { TextField } from '../../../design-system/components/TextField';
import { tokens } from '../../../design-system/tokens';
import { useTranslation } from 'react-i18next';
import { useRTL } from '../../../localization/bidi';
import { TextImportService } from '../services/text-import-service';
import { SupportedEncoding } from '../utils/encoding';
import {
  TextImportPreview,
  ParagraphSplitMode,
  TextImportMode,
  TextImportResult,
} from '../models/text-import';
import { IBackupFileAdapter } from '../services/file-system-adapter';

export interface TextImportModalProps {
  visible: boolean;
  textImportService: TextImportService;
  fileAdapter: IBackupFileAdapter;
  activeProjectId?: ProjectId | null;
  activeChapterNodeId?: NodeId | null;
  onClose: () => void;
  onImportCompleted?: (result: TextImportResult) => void;
}

export const TextImportModal: React.FC<TextImportModalProps> = ({
  visible,
  textImportService,
  fileAdapter,
  activeProjectId,
  activeChapterNodeId,
  onClose,
  onImportCompleted,
}) => {
  const { t } = useTranslation();
  const { isRTL } = useRTL();

  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [fileBytes, setFileBytes] = useState<Uint8Array | null>(null);
  const [preview, setPreview] = useState<TextImportPreview | null>(null);
  const [selectedEncoding, setSelectedEncoding] = useState<SupportedEncoding>('utf-8');
  const [splitMode, setSplitMode] = useState<ParagraphSplitMode>('blank-line');
  const [importMode, setImportMode] = useState<TextImportMode>(
    activeProjectId && activeChapterNodeId ? 'append-chapter' : 'create-project',
  );

  // Form inputs for new book mode
  const [newTitle, setNewTitle] = useState('');
  const [newAuthor, setNewAuthor] = useState('');

  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [result, setResult] = useState<TextImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handlePickFile = useCallback(async () => {
    setError(null);
    setPreview(null);
    setResult(null);

    try {
      const picked = await fileAdapter.pickFile(['text/plain', 'text/*', '*/*']);
      if (!picked) return;

      setSelectedFileName(picked.filename);
      const bytes = picked.data || (await fileAdapter.readFile(picked.uri));
      setFileBytes(bytes);

      // Derive default title from filename
      const cleanName = picked.filename.replace(/\.[^/.]+$/, '').replace(/_/g, ' ');
      setNewTitle(cleanName);

      // Preview
      setIsLoadingPreview(true);
      const prev = await textImportService.previewTextFile(bytes);
      setPreview(prev);
      setSelectedEncoding(prev.detectedEncoding);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to read text file');
    } finally {
      setIsLoadingPreview(false);
    }
  }, [fileAdapter, textImportService]);

  const handleEncodingChange = useCallback(
    async (enc: SupportedEncoding) => {
      setSelectedEncoding(enc);
      if (fileBytes) {
        try {
          setIsLoadingPreview(true);
          // Re-preview with selected encoding
          const prev = await textImportService.previewTextFile(fileBytes);
          setPreview({
            ...prev,
            detectedEncoding: enc,
          });
        } catch {
          // Ignore preview update error
        } finally {
          setIsLoadingPreview(false);
        }
      }
    },
    [fileBytes, textImportService],
  );

  const handleImport = useCallback(async () => {
    if (!fileBytes) return;

    if (importMode === 'create-project' && !newTitle.trim()) {
      setError(t('createProject.bookTitleError'));
      return;
    }

    setIsImporting(true);
    setError(null);

    try {
      let res: TextImportResult;
      if (importMode === 'create-project') {
        res = await textImportService.importText(fileBytes, {
          mode: 'create-project',
          title: newTitle.trim(),
          author: newAuthor.trim(),
          encoding: selectedEncoding,
          splitMode,
        });
      } else {
        if (!activeProjectId || !activeChapterNodeId) {
          throw new Error('No active chapter selected for appending text');
        }
        res = await textImportService.importText(fileBytes, {
          mode: 'append-chapter',
          projectId: activeProjectId,
          targetNodeId: activeChapterNodeId,
          encoding: selectedEncoding,
          splitMode,
        });
      }

      setResult(res);
      if (onImportCompleted) {
        onImportCompleted(res);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed');
    } finally {
      setIsImporting(false);
    }
  }, [
    fileBytes,
    importMode,
    newTitle,
    newAuthor,
    selectedEncoding,
    splitMode,
    activeProjectId,
    activeChapterNodeId,
    textImportService,
    onImportCompleted,
    t,
  ]);

  const handleClose = useCallback(() => {
    setSelectedFileName(null);
    setFileBytes(null);
    setPreview(null);
    setResult(null);
    setError(null);
    onClose();
  }, [onClose]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
      testID="text-import-modal"
    >
      <SafeAreaView style={styles.overlay}>
        <View style={styles.container}>
          {/* Header */}
          <View style={[styles.header, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
            <Text style={styles.title} accessibilityRole="header">
              {t('textImport.title')}
            </Text>
            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeButton}
              accessibilityRole="button"
              accessibilityLabel={t('actions.close')}
              testID="text-import-close-button"
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.content}>
            {/* File Picker */}
            {!preview && !isImporting && !result && (
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { textAlign: isRTL ? 'right' : 'left' }]}>
                  {t('textImport.selectFile')}
                </Text>

                <Button
                  label={t('textImport.chooseFileButton')}
                  onPress={handlePickFile}
                  testID="pick-text-file-button"
                />

                {selectedFileName && <Text style={styles.helperText}>{selectedFileName}</Text>}

                {isLoadingPreview && (
                  <View style={styles.centerBox}>
                    <ActivityIndicator size="small" color={tokens.colors.light.primary} />
                    <Text style={styles.helperText}>{t('states.loading')}</Text>
                  </View>
                )}

                {error && (
                  <View style={styles.errorBox} testID="text-import-error-box">
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                )}
              </View>
            )}

            {/* File Selected & Configuration */}
            {preview && !isImporting && !result && (
              <View style={styles.section} testID="text-import-config-section">
                {/* Encoding Detection & Override */}
                <View style={styles.encodingCard}>
                  <Text style={[styles.cardTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
                    {t('textImport.encoding')}:{' '}
                    <Text style={styles.highlightText}>{selectedEncoding.toUpperCase()}</Text>
                  </Text>
                  <Text style={[styles.helperText, { textAlign: isRTL ? 'right' : 'left' }]}>
                    {t('textImport.encodingConfidence', {
                      confidence: Math.round(preview.confidence * 100),
                    })}
                  </Text>

                  {/* Encoding Selector Chips */}
                  <View style={[styles.chipsRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                    {(
                      ['utf-8', 'windows-1256', 'utf-16le', 'iso-8859-1'] as SupportedEncoding[]
                    ).map((enc) => (
                      <TouchableOpacity
                        key={enc}
                        style={[styles.chip, selectedEncoding === enc && styles.chipSelected]}
                        onPress={() => handleEncodingChange(enc)}
                        accessibilityRole="button"
                        accessibilityLabel={enc}
                        testID={`encoding-chip-${enc}`}
                      >
                        <Text
                          style={[
                            styles.chipText,
                            selectedEncoding === enc && styles.chipTextSelected,
                          ]}
                        >
                          {enc.toUpperCase()}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                {/* Preview Sample Box */}
                <View style={styles.previewBox}>
                  <Text style={[styles.cardTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
                    {t('textImport.previewSample')}
                  </Text>
                  <Text
                    style={[styles.sampleText, { textAlign: isRTL ? 'right' : 'left' }]}
                    testID="text-sample-preview"
                  >
                    {preview.sampleText || '(خالی متن)'}
                  </Text>
                </View>

                {/* Paragraph Splitting Mode */}
                <View style={styles.settingGroup}>
                  <Text style={[styles.sectionLabel, { textAlign: isRTL ? 'right' : 'left' }]}>
                    {t('textImport.splitModeLabel')}
                  </Text>
                  <View style={[styles.chipsRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                    <TouchableOpacity
                      style={[styles.modeChip, splitMode === 'blank-line' && styles.chipSelected]}
                      onPress={() => setSplitMode('blank-line')}
                      accessibilityRole="button"
                      accessibilityLabel={t('textImport.splitBlankLine')}
                      testID="split-blank-line-button"
                    >
                      <Text
                        style={[
                          styles.chipText,
                          splitMode === 'blank-line' && styles.chipTextSelected,
                        ]}
                      >
                        {t('textImport.splitBlankLine')}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.modeChip, splitMode === 'newline' && styles.chipSelected]}
                      onPress={() => setSplitMode('newline')}
                      accessibilityRole="button"
                      accessibilityLabel={t('textImport.splitNewline')}
                      testID="split-newline-button"
                    >
                      <Text
                        style={[
                          styles.chipText,
                          splitMode === 'newline' && styles.chipTextSelected,
                        ]}
                      >
                        {t('textImport.splitNewline')}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Destination Mode */}
                <View style={styles.settingGroup}>
                  <Text style={[styles.sectionLabel, { textAlign: isRTL ? 'right' : 'left' }]}>
                    {t('textImport.destinationLabel')}
                  </Text>
                  <View style={[styles.chipsRow, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
                    <TouchableOpacity
                      style={[
                        styles.modeChip,
                        importMode === 'create-project' && styles.chipSelected,
                      ]}
                      onPress={() => setImportMode('create-project')}
                      accessibilityRole="button"
                      accessibilityLabel={t('textImport.destNewProject')}
                      testID="dest-new-project-button"
                    >
                      <Text
                        style={[
                          styles.chipText,
                          importMode === 'create-project' && styles.chipTextSelected,
                        ]}
                      >
                        {t('textImport.destNewProject')}
                      </Text>
                    </TouchableOpacity>

                    {Boolean(activeProjectId && activeChapterNodeId) && (
                      <TouchableOpacity
                        style={[
                          styles.modeChip,
                          importMode === 'append-chapter' && styles.chipSelected,
                        ]}
                        onPress={() => setImportMode('append-chapter')}
                        accessibilityRole="button"
                        accessibilityLabel={t('textImport.destAppendChapter')}
                        testID="dest-append-chapter-button"
                      >
                        <Text
                          style={[
                            styles.chipText,
                            importMode === 'append-chapter' && styles.chipTextSelected,
                          ]}
                        >
                          {t('textImport.destAppendChapter')}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>

                {/* Inputs for New Project */}
                {importMode === 'create-project' && (
                  <View style={styles.inputsContainer}>
                    <TextField
                      label={t('textImport.newBookTitle')}
                      value={newTitle}
                      onChangeText={setNewTitle}
                      placeholder="عنوان کتاب..."
                      testID="new-book-title-input"
                    />
                    <TextField
                      label={t('textImport.newBookAuthor')}
                      value={newAuthor}
                      onChangeText={setNewAuthor}
                      placeholder="مصنف کا نام..."
                      testID="new-book-author-input"
                    />
                  </View>
                )}

                {error && (
                  <View style={styles.errorBox} testID="text-import-error-box">
                    <Text style={styles.errorText}>{error}</Text>
                  </View>
                )}

                <View style={styles.actionsRow}>
                  <Button
                    label={t('textImport.importButton')}
                    onPress={handleImport}
                    testID="confirm-text-import-button"
                  />
                </View>
              </View>
            )}

            {/* In Progress */}
            {isImporting && (
              <View style={styles.centerBox} testID="text-importing-box">
                <ActivityIndicator size="large" color={tokens.colors.light.primary} />
                <Text style={styles.phaseText}>{t('textImport.importing')}</Text>
              </View>
            )}

            {/* Success */}
            {result && result.success && (
              <View style={styles.successContainer} testID="text-import-success-container">
                <Text style={styles.successTitle}>{t('textImport.successTitle')}</Text>
                <Text style={[styles.successMessage, { textAlign: isRTL ? 'right' : 'left' }]}>
                  {t('textImport.successMessage', { count: result.importedParagraphCount })}
                </Text>

                <View style={styles.actionsRow}>
                  <Button
                    label={t('actions.close')}
                    onPress={handleClose}
                    testID="text-import-done-button"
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
    padding: tokens.spacing[24],
    alignItems: 'center',
    gap: tokens.spacing[12],
  },
  helperText: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.textSecondary,
  },
  phaseText: {
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.text,
    fontWeight: '600',
  },
  encodingCard: {
    padding: tokens.spacing[12],
    backgroundColor: tokens.colors.light.surface,
    borderRadius: tokens.layout.radius.medium,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    gap: tokens.spacing[8],
  },
  cardTitle: {
    fontSize: tokens.typography.roles.body.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
  },
  highlightText: {
    color: tokens.colors.light.primary,
  },
  chipsRow: {
    flexWrap: 'wrap',
    gap: tokens.spacing[8],
    marginTop: tokens.spacing[4],
  },
  chip: {
    minHeight: tokens.layout.touchTarget.min,
    paddingHorizontal: tokens.spacing[12],
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: tokens.layout.radius.small,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    backgroundColor: tokens.colors.light.background,
  },
  modeChip: {
    minHeight: tokens.layout.touchTarget.min,
    paddingHorizontal: tokens.spacing[12],
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: tokens.layout.radius.medium,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    backgroundColor: tokens.colors.light.background,
  },
  chipSelected: {
    borderColor: tokens.colors.light.primary,
    backgroundColor: '#EBF5FF',
  },
  chipText: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.textSecondary,
    fontWeight: '600',
  },
  chipTextSelected: {
    color: tokens.colors.light.primary,
    fontWeight: 'bold',
  },
  previewBox: {
    padding: tokens.spacing[12],
    backgroundColor: tokens.colors.light.surface,
    borderRadius: tokens.layout.radius.medium,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    gap: tokens.spacing[8],
  },
  sampleText: {
    fontSize: 16,
    lineHeight: 24,
    color: tokens.colors.light.text,
  },
  settingGroup: {
    gap: tokens.spacing[8],
  },
  inputsContainer: {
    gap: tokens.spacing[12],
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
