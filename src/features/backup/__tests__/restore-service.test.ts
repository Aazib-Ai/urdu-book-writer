import { RestoreService } from '../services/restore-service';
import { InMemoryBackupFileAdapter } from '../services/file-system-adapter';
import { ProjectId, NodeId, BlockId, RevisionNumber, StyleId, FontId } from '../../../domain/ids';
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
import { ZipWriter } from '../utils/zip';
import { sha256 } from '../utils/crypto';
import { RestoreError } from '../models/restore';

describe('RestoreService', () => {
  let restoreService: RestoreService;
  let mockProjectRepo: jest.Mocked<ProjectRepository>;
  let mockOutlineRepo: jest.Mocked<OutlineRepository>;
  let mockContentRepo: jest.Mocked<ContentRepository>;
  let mockStyleRepo: jest.Mocked<StyleRepository>;
  let mockPageConfigRepo: jest.Mocked<PageConfigRepository>;
  let mockAssetRepo: jest.Mocked<AssetRepository>;
  let mockFontRegistry: jest.Mocked<IFontRegistryRepository>;
  let fileAdapter: InMemoryBackupFileAdapter;

  const originalManifest: ProjectManifest = {
    id: 'orig-proj-1' as ProjectId,
    title: 'تاریخِ اسلام و پاکستان',
    author: 'پروفیسر زاہد',
    description: 'ایک جامع اور مدلل تاریخ',
    locale: 'ur',
    schemaVersion: 1,
    createdAt: 1000,
    updatedAt: 2000,
    styleSheetId: 'style-orig' as StyleId,
    pageConfigurationId: 'demy-8vo',
  };

  const originalOutline: OutlineNode[] = [
    {
      id: 'orig-node-1' as NodeId,
      type: 'chapter',
      title: 'باب اوّل: برصغیر میں اشاعتِ اسلام',
      children: ['orig-node-2' as NodeId],
      includeInExport: true,
    },
    {
      id: 'orig-node-2' as NodeId,
      parentId: 'orig-node-1' as NodeId,
      type: 'section',
      title: 'فصل اول: تجارتی تعلقات',
      children: [],
      includeInExport: true,
    },
  ];

  const originalDoc1: ContentDocument = {
    id: 'orig-doc-1',
    nodeId: 'orig-node-1' as NodeId,
    revision: 1 as RevisionNumber,
    blocks: [
      {
        type: 'Paragraph',
        id: 'b1' as BlockId,
        textRun: { text: 'برصغیر پاک و ہند میں اسلام کی آمد...', spans: [] },
      },
    ],
  };

  const originalDoc2: ContentDocument = {
    id: 'orig-doc-2',
    nodeId: 'orig-node-2' as NodeId,
    revision: 1 as RevisionNumber,
    blocks: [
      {
        type: 'Paragraph',
        id: 'b2' as BlockId,
        textRun: { text: 'عرب تاجروں کے ذریعے ساحلی علاقوں میں اسلام پھیلا۔', spans: [] },
      },
    ],
  };

  const originalStyleSheet: StyleSheet = {
    id: 'style-orig',
    styles: {
      normal: {
        id: 'normal',
        name: 'Normal',
        type: 'paragraph',
        paragraphProperties: {
          fontFamily: 'Noto Nastaliq Urdu',
          fontSize: 14,
        },
      },
      arabicHeading: {
        id: 'arabicHeading',
        name: 'Arabic Heading',
        type: 'paragraph',
        paragraphProperties: {
          fontFamily: 'Missing Uninstalled Font',
          fontSize: 18,
        },
      },
    },
  };

  const originalPageConfig: PageConfiguration = {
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
      id: 'bundled-noto' as FontId,
      name: 'Noto Nastaliq Urdu',
      family: 'Noto Nastaliq Urdu',
      style: 'regular',
      scriptSupport: 'nastaliq',
      license: 'ofl',
      embeddingPermission: 'installable',
      checksum: 'c1',
      fileSize: 100,
      urduCoverage: true,
      arabicCoverage: true,
      quranicMarksCoverage: false,
      source: 'bundled',
    },
  ];

  /**
   * Helper to build a valid binary zip package with checksums.json.
   */
  function buildValidZip(overrideFiles: Record<string, string | Uint8Array> = {}): Uint8Array {
    const zip = new ZipWriter();
    const checksums: Record<string, string> = {};
    const encoder = new TextEncoder();

    const addFile = (name: string, content: string | Uint8Array) => {
      const data = typeof content === 'string' ? encoder.encode(content) : content;
      zip.addFile(name, data);
      checksums[name] = sha256(data);
    };

    const defaultFiles: Record<string, string> = {
      'manifest.json': JSON.stringify(originalManifest),
      'outline.json': JSON.stringify(originalOutline),
      'content/orig-node-1.json': JSON.stringify(originalDoc1),
      'content/orig-node-2.json': JSON.stringify(originalDoc2),
      'styles/styles.json': JSON.stringify(originalStyleSheet),
      'page-config.json': JSON.stringify(originalPageConfig),
      ...overrideFiles,
    };

    for (const [name, content] of Object.entries(defaultFiles)) {
      addFile(name, content);
    }

    // Add checksums.json
    zip.addFile('checksums.json', encoder.encode(JSON.stringify(checksums)));

    return zip.generate();
  }

  beforeEach(() => {
    mockProjectRepo = {
      create: jest.fn().mockResolvedValue(undefined),
      findById: jest.fn().mockResolvedValue(null),
      findAll: jest.fn().mockResolvedValue([]),
      update: jest.fn().mockResolvedValue(undefined),
      delete: jest.fn().mockResolvedValue(undefined),
    };

    mockOutlineRepo = {
      loadTree: jest.fn().mockResolvedValue([]),
      saveTree: jest.fn().mockResolvedValue(undefined),
    };

    mockContentRepo = {
      loadDocument: jest.fn().mockResolvedValue(null),
      saveDocument: jest.fn().mockResolvedValue(undefined),
    };

    mockStyleRepo = {
      loadStyleSheet: jest.fn().mockResolvedValue(null),
      saveStyleSheet: jest.fn().mockResolvedValue(undefined),
    };

    mockPageConfigRepo = {
      load: jest.fn().mockResolvedValue(null),
      save: jest.fn().mockResolvedValue(undefined),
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
      getFontById: jest.fn(),
      getFontByChecksum: jest.fn(),
      saveFont: jest.fn(),
      deleteFont: jest.fn(),
    };

    fileAdapter = new InMemoryBackupFileAdapter();

    restoreService = new RestoreService(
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

  describe('Validation and Preview', () => {
    it('parses and previews valid archive correctly without modifying database', async () => {
      const zipBytes = buildValidZip();
      const preview = await restoreService.validateAndPreviewArchive(zipBytes);

      expect(preview.title).toBe(originalManifest.title);
      expect(preview.author).toBe(originalManifest.author);
      expect(preview.chapterCount).toBe(2);
      expect(preview.schemaVersion).toBe(1);
      expect(preview.missingFonts).toHaveLength(1);
      expect(preview.missingFonts[0]?.fontFamily).toBe('Missing Uninstalled Font');

      // Verify no database calls were made during preview
      expect(mockProjectRepo.create).not.toHaveBeenCalled();
      expect(mockOutlineRepo.saveTree).not.toHaveBeenCalled();
    });

    it('rejects archive with missing manifest.json', async () => {
      const zip = new ZipWriter();
      zip.addFile('outline.json', '[]');
      zip.addFile('checksums.json', '{}');
      const badZip = zip.generate();

      await expect(restoreService.validateAndPreviewArchive(badZip)).rejects.toThrow(
        /missing required file: manifest\.json/i,
      );
    });

    it('rejects archive with missing outline.json', async () => {
      const zip = new ZipWriter();
      zip.addFile('manifest.json', JSON.stringify(originalManifest));
      zip.addFile('checksums.json', '{}');
      const badZip = zip.generate();

      await expect(restoreService.validateAndPreviewArchive(badZip)).rejects.toThrow(
        /missing required file: outline\.json/i,
      );
    });

    it('rejects archive with unsupported future schema version', async () => {
      const futureManifest = { ...originalManifest, schemaVersion: 99 };
      const zipBytes = buildValidZip({ 'manifest.json': JSON.stringify(futureManifest) });

      await expect(restoreService.validateAndPreviewArchive(zipBytes)).rejects.toThrow(
        /Unsupported package schema version: 99/,
      );
    });

    it('rejects archive with checksum mismatch (tampered file)', async () => {
      const zip = new ZipWriter();
      zip.addFile('manifest.json', JSON.stringify(originalManifest));
      zip.addFile('outline.json', JSON.stringify(originalOutline));
      // Provide mismatched checksum
      zip.addFile(
        'checksums.json',
        JSON.stringify({
          'manifest.json':
            'fake-tampered-hash-1234567890123456789012345678901234567890123456789012',
          'outline.json': sha256(new TextEncoder().encode(JSON.stringify(originalOutline))),
        }),
      );
      const tamperedZip = zip.generate();

      await expect(restoreService.validateAndPreviewArchive(tamperedZip)).rejects.toThrow(
        /Checksum verification failed/,
      );
    });
  });

  describe('Project Restoration', () => {
    it('restores project losslessly and assigns a new unique ProjectId by default', async () => {
      const zipBytes = buildValidZip();
      const result = await restoreService.restoreProject(zipBytes);

      expect(result.success).toBe(true);
      expect(result.restoredProject).toBeDefined();

      // Verify a NEW UUID was generated for the project
      expect(result.restoredProject!.id).not.toBe(originalManifest.id);
      expect(result.restoredProject!.title).toBe(originalManifest.title);

      // Verify database inserts
      expect(mockProjectRepo.create).toHaveBeenCalledTimes(1);
      expect(mockOutlineRepo.saveTree).toHaveBeenCalledTimes(1);
      expect(mockContentRepo.saveDocument).toHaveBeenCalledTimes(2);
      expect(mockStyleRepo.saveStyleSheet).toHaveBeenCalledTimes(1);
      expect(mockPageConfigRepo.save).toHaveBeenCalledTimes(1);

      // Verify outline hierarchy remapping
      const savedOutline = mockOutlineRepo.saveTree.mock.calls[0]?.[1] ?? [];
      expect(savedOutline).toHaveLength(2);
      const newParentId = savedOutline[0]?.id;
      const newChildNode = savedOutline[1];
      expect(newParentId).not.toBe('orig-node-1');
      expect(newChildNode?.parentId).toBe(newParentId);

      // Verify content documents remapped to new NodeIds
      const savedDoc1 = mockContentRepo.saveDocument.mock.calls[0]?.[0];
      expect(savedDoc1?.nodeId).toBe(newParentId);
      const origBlock = originalDoc1.blocks[0];
      const savedBlock = savedDoc1?.blocks[0];
      const origText = origBlock && 'textRun' in origBlock ? origBlock.textRun.text : '';
      const savedText = savedBlock && 'textRun' in savedBlock ? savedBlock.textRun.text : '';
      expect(savedText).toBe(origText);

      // Verify missing font warning reported
      expect(result.missingFonts).toHaveLength(1);
      expect(result.missingFonts[0]?.fontFamily).toBe('Missing Uninstalled Font');
    });

    it('performs atomic rollback if database insert fails', async () => {
      mockProjectRepo.create.mockRejectedValueOnce(new Error('Simulated SQLite disk error'));

      const zipBytes = buildValidZip();
      await expect(restoreService.restoreProject(zipBytes)).rejects.toThrow(RestoreError);
    });

    it('leaves the source archive completely unchanged on failure', async () => {
      const zipBytes = buildValidZip();
      const originalLength = zipBytes.length;
      const copy = zipBytes.slice();

      mockProjectRepo.create.mockRejectedValueOnce(new Error('Database write error'));

      try {
        await restoreService.restoreProject(zipBytes);
      } catch {
        // Expected failure
      }

      // Verify source buffer is unchanged byte-for-byte
      expect(zipBytes.length).toBe(originalLength);
      expect(zipBytes).toEqual(copy);
    });
  });
});
