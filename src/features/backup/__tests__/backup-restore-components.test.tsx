import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { BackupModal } from '../components/BackupModal';
import { RestoreModal } from '../components/RestoreModal';
import { TextImportModal } from '../components/TextImportModal';
import { BackupService } from '../services/backup-service';
import { RestoreService } from '../services/restore-service';
import { TextImportService } from '../services/text-import-service';
import { InMemoryBackupFileAdapter } from '../services/file-system-adapter';
import { ProjectId, FontId, StyleId } from '../../../domain/ids';
import { ProjectManifest } from '../../../domain/project-manifest';
import '../../../localization/i18n';

describe('Backup and Restore UI Components', () => {
  const testProject: ProjectManifest = {
    id: 'p-1' as ProjectId,
    title: 'کتاب البلاغۃ',
    author: 'مولانا شبلی',
    description: 'اردو بلاغت',
    locale: 'ur',
    schemaVersion: 1,
    createdAt: 1000,
    updatedAt: 2000,
    styleSheetId: 'style-1' as StyleId,
  };

  describe('BackupModal', () => {
    let mockBackupService: jest.Mocked<BackupService>;

    beforeEach(() => {
      mockBackupService = {
        exportProjectPackage: jest.fn().mockResolvedValue({
          success: true,
          filename: 'کتاب_البلاغۃ_backup.ubw',
          fileSize: 1024,
          manifest: testProject,
          complianceReport: {
            includedFonts: ['Noto Nastaliq Urdu (bundled)'],
            excludedFonts: [],
            warnings: [],
          },
        }),
      } as unknown as jest.Mocked<BackupService>;
    });

    it('renders project info and triggers backup on button press', async () => {
      const onClose = jest.fn();
      const { getByText, getByTestId } = render(
        <BackupModal
          visible={true}
          project={testProject}
          backupService={mockBackupService}
          onClose={onClose}
        />,
      );

      expect(getByText('کتاب البلاغۃ')).toBeTruthy();

      const startBtn = getByTestId('start-backup-button');
      await act(async () => {
        fireEvent.press(startBtn);
      });

      await waitFor(() => {
        expect(mockBackupService.exportProjectPackage).toHaveBeenCalledWith(
          testProject.id,
          expect.any(Object),
        );
        expect(getByTestId('backup-success-container')).toBeTruthy();
      });
    });

    it('displays font compliance warning if fonts were excluded', async () => {
      mockBackupService.exportProjectPackage.mockResolvedValueOnce({
        success: true,
        filename: 'backup.ubw',
        fileSize: 2048,
        manifest: testProject,
        complianceReport: {
          includedFonts: ['Noto Nastaliq Urdu (bundled)'],
          excludedFonts: [
            {
              fontId: 'font-restricted' as FontId,
              fontName: 'Commercial Nastaliq',
              family: 'Commercial Nastaliq',
              reason: 'embedding_restricted',
              details: 'Embedding restricted by copyright license.',
            },
          ],
          warnings: ['Font "Commercial Nastaliq" was excluded.'],
        },
      });

      const { getByTestId } = render(
        <BackupModal
          visible={true}
          project={testProject}
          backupService={mockBackupService}
          onClose={jest.fn()}
        />,
      );

      await act(async () => {
        fireEvent.press(getByTestId('start-backup-button'));
      });

      await waitFor(() => {
        expect(getByTestId('backup-compliance-box')).toBeTruthy();
      });
    });
  });

  describe('RestoreModal', () => {
    let mockRestoreService: jest.Mocked<RestoreService>;
    let fileAdapter: InMemoryBackupFileAdapter;

    beforeEach(() => {
      fileAdapter = new InMemoryBackupFileAdapter();
      mockRestoreService = {
        validateAndPreviewArchive: jest.fn().mockResolvedValue({
          title: 'بحال شدہ کتاب',
          author: 'مؤلف',
          description: '',
          locale: 'ur',
          schemaVersion: 1,
          chapterCount: 3,
          assetCount: 1,
          missingFonts: [],
          archiveSize: 5000,
          manifest: testProject,
        }),
        restoreProject: jest.fn().mockResolvedValue({
          success: true,
          restoredProject: {
            ...testProject,
            id: 'new-restored-id' as ProjectId,
            title: 'بحال شدہ کتاب',
          },
          warnings: [],
          missingFonts: [],
        }),
      } as unknown as jest.Mocked<RestoreService>;
    });

    it('picks archive file, previews metadata, and confirms restore', async () => {
      fileAdapter.setMockPickedFile({
        uri: 'file://backup.ubw',
        filename: 'backup.ubw',
        size: 5000,
        data: new Uint8Array([1, 2, 3]),
      });

      const onProjectRestored = jest.fn();
      const { getByTestId, getByText } = render(
        <RestoreModal
          visible={true}
          restoreService={mockRestoreService}
          fileAdapter={fileAdapter}
          onClose={jest.fn()}
          onProjectRestored={onProjectRestored}
        />,
      );

      const pickBtn = getByTestId('pick-restore-file-button');
      await act(async () => {
        fireEvent.press(pickBtn);
      });

      await waitFor(() => {
        expect(mockRestoreService.validateAndPreviewArchive).toHaveBeenCalled();
        expect(getByTestId('restore-preview-section')).toBeTruthy();
        expect(getByText('بحال شدہ کتاب')).toBeTruthy();
      });

      const confirmBtn = getByTestId('confirm-restore-button');
      await act(async () => {
        fireEvent.press(confirmBtn);
      });

      await waitFor(() => {
        expect(mockRestoreService.restoreProject).toHaveBeenCalled();
        expect(onProjectRestored).toHaveBeenCalledWith(
          expect.objectContaining({ title: 'بحال شدہ کتاب' }),
        );
        expect(getByTestId('restore-success-container')).toBeTruthy();
      });
    });
  });

  describe('TextImportModal', () => {
    let mockImportService: jest.Mocked<TextImportService>;
    let fileAdapter: InMemoryBackupFileAdapter;

    beforeEach(() => {
      fileAdapter = new InMemoryBackupFileAdapter();
      mockImportService = {
        previewTextFile: jest.fn().mockResolvedValue({
          detectedEncoding: 'utf-8',
          confidence: 0.95,
          hasBom: false,
          sampleText: 'یہ نمونہ متن ہے',
          estimatedParagraphCount: 4,
          totalByteSize: 100,
          hasDecodingErrors: false,
        }),
        importText: jest.fn().mockResolvedValue({
          success: true,
          importedParagraphCount: 4,
          project: testProject,
        }),
      } as unknown as jest.Mocked<TextImportService>;
    });

    it('picks text file, allows configuring split mode, and performs import', async () => {
      fileAdapter.setMockPickedFile({
        uri: 'file://manuscript.txt',
        filename: 'manuscript.txt',
        size: 100,
        data: new TextEncoder().encode('یہ نمونہ متن ہے'),
      });

      const onImportCompleted = jest.fn();
      const { getByTestId } = render(
        <TextImportModal
          visible={true}
          textImportService={mockImportService}
          fileAdapter={fileAdapter}
          onClose={jest.fn()}
          onImportCompleted={onImportCompleted}
        />,
      );

      await act(async () => {
        fireEvent.press(getByTestId('pick-text-file-button'));
      });

      await waitFor(() => {
        expect(getByTestId('text-import-config-section')).toBeTruthy();
        expect(getByTestId('text-sample-preview')).toBeTruthy();
      });

      // Select split on newline
      await act(async () => {
        fireEvent.press(getByTestId('split-newline-button'));
      });

      // Confirm import
      await act(async () => {
        fireEvent.press(getByTestId('confirm-text-import-button'));
      });

      await waitFor(() => {
        expect(mockImportService.importText).toHaveBeenCalledWith(
          expect.any(Uint8Array),
          expect.objectContaining({
            mode: 'create-project',
            splitMode: 'newline',
          }),
        );
        expect(getByTestId('text-import-success-container')).toBeTruthy();
        expect(onImportCompleted).toHaveBeenCalled();
      });
    });
  });
});
