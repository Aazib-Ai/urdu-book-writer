import { BackupService, BackupCancelledError } from '../services/backup-service';
import { InMemoryBackupFileAdapter } from '../services/file-system-adapter';
import { ProjectId, NodeId, BlockId, RevisionNumber, FontId, StyleId } from '../../../domain/ids';
import { ProjectManifest } from '../../../domain/project-manifest';
import { OutlineNode } from '../../../domain/outline';
import { ContentDocument } from '../../../domain/content';
import { StyleSheet } from '../../../domain/styles';
import { PageConfiguration } from '../../../domain/page-config';
import { Units } from '../../../domain/units';
import { FontMetadata } from '../../../domain/fonts';
import {
  ProjectRepository,
  OutlineRepository,
  ContentRepository,
  StyleRepository,
  PageConfigRepository,
  AssetRepository,
} from '../../../domain/repositories';
import { IFontRegistryRepository } from '../../typography/services/font-interfaces';
import { ZipReader } from '../utils/zip';
import { sha256 } from '../utils/crypto';
import { BackupProgress } from '../models/package';

describe('BackupService', () => {
  let backupService: BackupService;
  let mockProjectRepo: jest.Mocked<ProjectRepository>;
  let mockOutlineRepo: jest.Mocked<OutlineRepository>;
  let mockContentRepo: jest.Mocked<ContentRepository>;
  let mockStyleRepo: jest.Mocked<StyleRepository>;
  let mockPageConfigRepo: jest.Mocked<PageConfigRepository>;
  let mockAssetRepo: jest.Mocked<AssetRepository>;
  let mockFontRegistry: jest.Mocked<IFontRegistryRepository>;
  let fileAdapter: InMemoryBackupFileAdapter;

  const projectId = 'proj-test-123' as ProjectId;
  const testManifest: ProjectManifest = {
    id: projectId,
    title: 'اصول الشاشی کی شرح',
    author: 'مولانا احمد',
    description: 'ایک علمی و تحقیقی تصنیف',
    locale: 'ur',
    schemaVersion: 1,
    createdAt: 1000,
    updatedAt: 2000,
    styleSheetId: 'style-1' as StyleId,
  };

  const testOutline: OutlineNode[] = [
    {
      id: 'node-1' as NodeId,
      type: 'chapter',
      title: 'مقدمہ',
      children: [],
      includeInExport: true,
    },
    {
      id: 'node-2' as NodeId,
      type: 'chapter',
      title: 'پہلا باب: کتاب اللہ کی اقسام',
      children: [],
      includeInExport: true,
    },
  ];

  const testDoc1: ContentDocument = {
    id: 'doc-1',
    nodeId: 'node-1' as NodeId,
    revision: 1 as RevisionNumber,
    blocks: [
      {
        type: 'Paragraph',
        id: 'b1' as BlockId,
        textRun: { text: 'الحمد للہ رب العالمین والصلوۃ والسلام علی رسولہ الکریم', spans: [] },
      },
    ],
  };

  const testDoc2: ContentDocument = {
    id: 'doc-2',
    nodeId: 'node-2' as NodeId,
    revision: 1 as RevisionNumber,
    blocks: [
      {
        type: 'Paragraph',
        id: 'b2' as BlockId,
        textRun: { text: 'اعلم أن أصول الفقہ أربعۃ...', spans: [] },
      },
    ],
  };

  const testStyleSheet: StyleSheet = {
    id: 'style-1',
    styles: {
      normal: {
        id: 'normal',
        name: 'Normal',
        type: 'paragraph',
        paragraphProperties: {
          fontFamily: 'bundled-noto-nastaliq-urdu',
          fontSize: 14,
          lineSpacing: 22,
          direction: 'rtl',
        },
      },
      heading: {
        id: 'heading',
        name: 'Heading',
        type: 'paragraph',
        paragraphProperties: {
          fontFamily: 'custom-restricted-font',
          fontSize: 20,
        },
      },
      arabicText: {
        id: 'arabicText',
        name: 'Arabic Text',
        type: 'paragraph',
        paragraphProperties: {
          fontFamily: 'custom-ofl-font',
          fontSize: 16,
        },
      },
    },
  };

  const testPageConfig: PageConfiguration = {
    trimWidth: Units.pt(396),
    trimHeight: Units.pt(612),
    marginTop: Units.pt(54),
    marginBottom: Units.pt(54),
    marginInner: Units.pt(72),
    marginOuter: Units.pt(54),
    bleed: Units.pt(9),
    columns: 1,
    gutterWidth: Units.pt(0),
    headerHeight: Units.pt(30),
    footerHeight: Units.pt(30),
  };

  const registeredFonts: FontMetadata[] = [
    {
      id: 'bundled-noto-nastaliq-urdu' as FontId,
      name: 'Noto Nastaliq Urdu',
      family: 'Noto Nastaliq Urdu',
      style: 'regular',
      scriptSupport: 'nastaliq',
      license: 'ofl',
      embeddingPermission: 'installable',
      checksum: 'chk-noto',
      fileSize: 1000,
      urduCoverage: true,
      arabicCoverage: true,
      quranicMarksCoverage: false,
      source: 'bundled',
    },
    {
      id: 'custom-restricted-font' as FontId,
      name: 'Commercial Proprietary Font',
      family: 'Commercial Proprietary Font',
      style: 'regular',
      scriptSupport: 'nastaliq',
      license: 'unknown',
      embeddingPermission: 'restricted',
      checksum: 'chk-comm',
      fileSize: 2000,
      urduCoverage: true,
      arabicCoverage: true,
      quranicMarksCoverage: false,
      source: 'imported',
    },
    {
      id: 'custom-ofl-font' as FontId,
      name: 'Open Arabic Font',
      family: 'Open Arabic Font',
      style: 'regular',
      scriptSupport: 'naskh',
      license: 'ofl',
      embeddingPermission: 'installable',
      checksum: 'chk-ofl',
      fileSize: 3000,
      urduCoverage: true,
      arabicCoverage: true,
      quranicMarksCoverage: true,
      source: 'imported',
    },
  ];

  beforeEach(() => {
    mockProjectRepo = {
      create: jest.fn(),
      findById: jest.fn().mockResolvedValue(testManifest),
      findAll: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    mockOutlineRepo = {
      loadTree: jest.fn().mockResolvedValue(testOutline),
      saveTree: jest.fn(),
    };

    mockContentRepo = {
      loadDocument: jest.fn().mockImplementation((nodeId: NodeId) => {
        if (nodeId === 'node-1') return Promise.resolve(testDoc1);
        if (nodeId === 'node-2') return Promise.resolve(testDoc2);
        return Promise.resolve(null);
      }),
      saveDocument: jest.fn(),
    };

    mockStyleRepo = {
      loadStyleSheet: jest.fn().mockResolvedValue(testStyleSheet),
      saveStyleSheet: jest.fn(),
    };

    mockPageConfigRepo = {
      load: jest.fn().mockResolvedValue(testPageConfig),
      save: jest.fn(),
    };

    mockAssetRepo = {
      register: jest.fn(),
      remove: jest.fn(),
      findById: jest.fn(),
      findByChecksum: jest.fn(),
      listByProject: jest.fn().mockResolvedValue([]),
    };

    mockFontRegistry = {
      getAllFonts: jest.fn().mockResolvedValue(registeredFonts),
      getFontById: jest.fn().mockImplementation((id: FontId) => {
        const found = registeredFonts.find((f) => f.id === id);
        return Promise.resolve(found || null);
      }),
      getFontByChecksum: jest.fn(),
      saveFont: jest.fn(),
      deleteFont: jest.fn(),
    };

    fileAdapter = new InMemoryBackupFileAdapter();

    backupService = new BackupService(
      mockProjectRepo,
      mockOutlineRepo,
      mockContentRepo,
      mockStyleRepo,
      mockPageConfigRepo,
      mockAssetRepo,
      mockFontRegistry,
      fileAdapter,
    );
  });

  it('exports a complete valid project backup package with all expected files', async () => {
    const progressEvents: BackupProgress[] = [];
    const result = await backupService.exportProjectPackage(projectId, {
      onProgress: (p) => progressEvents.push(p),
    });

    expect(result.success).toBe(true);
    expect(result.packageData).toBeDefined();
    expect(result.filename).toContain('اصول_الشاشی_کی_شرح');
    expect(result.fileSize).toBeGreaterThan(0);

    // Verify progress was reported
    expect(progressEvents.length).toBeGreaterThan(0);
    expect(progressEvents.some((p) => p.phase === 'preparing')).toBe(true);
    expect(progressEvents.some((p) => p.phase === 'exporting_content')).toBe(true);
    expect(progressEvents.some((p) => p.phase === 'exporting_styles')).toBe(true);
    expect(progressEvents.some((p) => p.phase === 'packaging')).toBe(true);
    expect(progressEvents.some((p) => p.phase === 'completed')).toBe(true);

    // Unpack zip and verify contents
    const reader = new ZipReader(result.packageData!);
    const entries = reader.readEntries();
    const entryMap = new Map(entries.map((e) => [e.name, e]));

    // Check required files exist
    expect(entryMap.has('manifest.json')).toBe(true);
    expect(entryMap.has('outline.json')).toBe(true);
    expect(entryMap.has('content/node-1.json')).toBe(true);
    expect(entryMap.has('content/node-2.json')).toBe(true);
    expect(entryMap.has('styles/styles.json')).toBe(true);
    expect(entryMap.has('page-config.json')).toBe(true);
    expect(entryMap.has('checksums.json')).toBe(true);

    // Verify manifest contents
    const decoder = new TextDecoder();
    const manifestData = JSON.parse(decoder.decode(entryMap.get('manifest.json')!.data));
    expect(manifestData.title).toBe(testManifest.title);
    expect(manifestData.packageVersion).toBe(1);

    // Verify outline contents
    const outlineData = JSON.parse(decoder.decode(entryMap.get('outline.json')!.data));
    expect(outlineData).toHaveLength(2);
    expect(outlineData[0].title).toBe('مقدمہ');

    // Verify content document contents
    const doc1Data = JSON.parse(decoder.decode(entryMap.get('content/node-1.json')!.data));
    const firstBlock = testDoc1.blocks[0];
    const expectedText = firstBlock && 'textRun' in firstBlock ? firstBlock.textRun.text : '';
    expect(doc1Data.blocks[0].textRun.text).toBe(expectedText);

    // Verify checksums.json integrity
    const checksums = JSON.parse(decoder.decode(entryMap.get('checksums.json')!.data));
    for (const [path, expectedHash] of Object.entries(checksums)) {
      const entry = entryMap.get(path);
      expect(entry).toBeDefined();
      const actualHash = sha256(entry!.data);
      expect(actualHash).toBe(expectedHash);
    }
  });

  it('enforces font license compliance: excludes restricted fonts and includes permitted fonts', async () => {
    const result = await backupService.exportProjectPackage(projectId);

    expect(result.complianceReport).toBeDefined();
    // Bundled font is acknowledged
    expect(result.complianceReport.includedFonts).toContain('Noto Nastaliq Urdu (bundled)');
    // Permitted custom OFL font is included in assets/fonts/
    expect(result.complianceReport.includedFonts).toContain('Open Arabic Font');

    // Restricted font is excluded
    const excluded = result.complianceReport.excludedFonts.find(
      (f) => f.fontId === 'custom-restricted-font',
    );
    expect(excluded).toBeDefined();
    expect(excluded?.reason).toBe('embedding_restricted');
    expect(result.complianceReport.warnings.length).toBeGreaterThan(0);

    // Verify the restricted font is NOT in the zip archive
    const reader = new ZipReader(result.packageData!);
    const entries = reader.readEntries();
    const entryMap = new Map(entries.map((e) => [e.name, e]));

    expect(entryMap.has('assets/fonts/custom-restricted-font.json')).toBe(false);
    expect(entryMap.has('assets/fonts/custom-ofl-font.json')).toBe(true);
  });

  it('handles cancellation gracefully via AbortSignal', async () => {
    const controller = new AbortController();
    controller.abort(); // Cancel immediately

    await expect(
      backupService.exportProjectPackage(projectId, { signal: controller.signal }),
    ).rejects.toThrow(BackupCancelledError);
  });

  it('throws error when project does not exist', async () => {
    mockProjectRepo.findById.mockResolvedValueOnce(null);

    await expect(backupService.exportProjectPackage('non-existent' as ProjectId)).rejects.toThrow(
      'Project non-existent not found',
    );
  });
});
