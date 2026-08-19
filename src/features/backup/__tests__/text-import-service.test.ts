import { TextImportService } from '../services/text-import-service';
import { InMemoryBackupFileAdapter } from '../services/file-system-adapter';
import { ProjectId, NodeId, BlockId, RevisionNumber } from '../../../domain/ids';
import { ContentDocument } from '../../../domain/content';
import {
  ProjectRepository,
  OutlineRepository,
  ContentRepository,
  PageConfigRepository,
  StyleRepository,
} from '../../../domain/repositories';
import { TextDecodeError } from '../utils/encoding';

describe('TextImportService', () => {
  let service: TextImportService;
  let mockProjectRepo: jest.Mocked<ProjectRepository>;
  let mockOutlineRepo: jest.Mocked<OutlineRepository>;
  let mockContentRepo: jest.Mocked<ContentRepository>;
  let mockPageConfigRepo: jest.Mocked<PageConfigRepository>;
  let mockStyleRepo: jest.Mocked<StyleRepository>;
  let fileAdapter: InMemoryBackupFileAdapter;

  beforeEach(() => {
    mockProjectRepo = {
      create: jest.fn().mockResolvedValue(undefined),
      findById: jest.fn().mockResolvedValue({
        id: 'p1' as ProjectId,
        title: 'Existing Book',
        author: '',
        description: '',
        locale: 'ur',
        schemaVersion: 1,
        createdAt: 1000,
        updatedAt: 1000,
      }),
      findAll: jest.fn(),
      update: jest.fn().mockResolvedValue(undefined),
      delete: jest.fn(),
    };

    mockOutlineRepo = {
      loadTree: jest.fn().mockResolvedValue([]),
      saveTree: jest.fn().mockResolvedValue(undefined),
    };

    mockContentRepo = {
      loadDocument: jest.fn().mockResolvedValue(null),
      saveDocument: jest.fn().mockResolvedValue(undefined),
    };

    mockPageConfigRepo = {
      load: jest.fn(),
      save: jest.fn().mockResolvedValue(undefined),
    };

    mockStyleRepo = {
      loadStyleSheet: jest.fn(),
      saveStyleSheet: jest.fn().mockResolvedValue(undefined),
    };

    fileAdapter = new InMemoryBackupFileAdapter();

    service = new TextImportService(
      mockProjectRepo,
      mockOutlineRepo,
      mockContentRepo,
      mockPageConfigRepo,
      mockStyleRepo,
      fileAdapter,
    );
  });

  describe('Encoding Detection and Previews', () => {
    it('detects UTF-8 text with high confidence and creates preview', async () => {
      const text =
        'یہ اردو زبان کا متن ہے جس میں اعراب بھی شامل ہیں: اَلْحَمْدُ لِلّٰہِ۔\n\nدوسرا پیراگراف۔';
      const bytes = new TextEncoder().encode(text);

      const preview = await service.previewTextFile(bytes);

      expect(preview.detectedEncoding).toBe('utf-8');
      expect(preview.confidence).toBeGreaterThanOrEqual(0.9);
      expect(preview.hasDecodingErrors).toBe(false);
      expect(preview.sampleText).toContain('اردو زبان');
      expect(preview.estimatedParagraphCount).toBe(2);
    });

    it('detects UTF-8 BOM correctly', async () => {
      const text = 'بسم اللہ';
      const textBytes = new TextEncoder().encode(text);
      const bytesWithBom = new Uint8Array([0xef, 0xbb, 0xbf, ...textBytes]);

      const preview = await service.previewTextFile(bytesWithBom);
      expect(preview.detectedEncoding).toBe('utf-8');
      expect(preview.hasBom).toBe(true);
      expect(preview.sampleText).toBe('بسم اللہ');
    });

    it('detects UTF-16LE BOM correctly', async () => {
      // UTF-16LE for "A" = 0x41 0x00
      const bytes = new Uint8Array([0xff, 0xfe, 0x41, 0x00, 0x42, 0x00]);
      const preview = await service.previewTextFile(bytes);

      expect(preview.detectedEncoding).toBe('utf-16le');
      expect(preview.hasBom).toBe(true);
      expect(preview.sampleText).toBe('AB');
    });

    it('strictly fails on invalid UTF-8 without silent U+FFFD replacement', async () => {
      // Invalid UTF-8 sequence (isolated continuation byte 0x80)
      const badBytes = new Uint8Array([0x41, 0x80, 0x42]);

      await expect(
        service.importText(badBytes, {
          mode: 'create-project',
          title: 'Test',
          encoding: 'utf-8',
          splitMode: 'blank-line',
        }),
      ).rejects.toThrow(TextDecodeError);
    });
  });

  describe('Paragraph Splitting', () => {
    it('splits on blank lines (double newline) preserving single line breaks', () => {
      const raw =
        'پہلی سطر\nدوسری سطر اسی پیراگراف کی\n\nیہ دوسرا پیراگراف ہے\n\n\nیہ تیسرا پیراگراف ہے۔';
      const paras = service.splitIntoParagraphs(raw, 'blank-line');

      expect(paras).toHaveLength(3);
      expect(paras[0]).toBe('پہلی سطر\nدوسری سطر اسی پیراگراف کی');
      expect(paras[1]).toBe('یہ دوسرا پیراگراف ہے');
      expect(paras[2]).toBe('یہ تیسرا پیراگراف ہے۔');
    });

    it('splits on every newline when mode is newline', () => {
      const raw = 'سطر 1\nسطر 2\nسطر 3';
      const paras = service.splitIntoParagraphs(raw, 'newline');

      expect(paras).toHaveLength(3);
      expect(paras[0]).toBe('سطر 1');
      expect(paras[1]).toBe('سطر 2');
      expect(paras[2]).toBe('سطر 3');
    });

    it('normalizes CRLF line breaks to LF', () => {
      const raw = 'پیراگراف 1\r\n\r\nپیراگراف 2\r\n\r\nپیراگراف 3';
      const paras = service.splitIntoParagraphs(raw, 'blank-line');

      expect(paras).toHaveLength(3);
      expect(paras[0]).toBe('پیراگراف 1');
      expect(paras[1]).toBe('پیراگراف 2');
    });
  });

  describe('Import Modes', () => {
    it('creates a new book project from text file', async () => {
      const text = 'باب اول کا تعارف\n\nیہ پہلا علمی پیراگراف ہے۔\n\nیہ دوسرا پیراگراف ہے۔';
      const bytes = new TextEncoder().encode(text);

      const result = await service.importText(bytes, {
        mode: 'create-project',
        title: 'نئی تصنیف',
        author: 'علامہ اقبال',
        splitMode: 'blank-line',
      });

      expect(result.success).toBe(true);
      expect(result.importedParagraphCount).toBe(3);
      expect(result.project).toBeDefined();
      expect(result.project?.title).toBe('نئی تصنیف');
      expect(result.project?.author).toBe('علامہ اقبال');

      expect(mockProjectRepo.create).toHaveBeenCalledTimes(1);
      expect(mockOutlineRepo.saveTree).toHaveBeenCalledTimes(1);
      expect(mockContentRepo.saveDocument).toHaveBeenCalledTimes(1);

      const savedDoc = mockContentRepo.saveDocument.mock.calls[0]?.[0];
      expect(savedDoc?.blocks).toHaveLength(3);
      const block0 = savedDoc?.blocks[0];
      expect(block0 && 'textRun' in block0 ? block0.textRun.text : '').toBe('باب اول کا تعارف');
    });

    it('appends text to an existing chapter with undo support', async () => {
      const existingDoc: ContentDocument = {
        id: 'doc-existing',
        nodeId: 'node-existing' as NodeId,
        revision: 2 as RevisionNumber,
        blocks: [
          {
            type: 'Paragraph',
            id: 'b-old' as BlockId,
            textRun: { text: 'پرانا مواد...', spans: [] },
          },
        ],
      };

      mockContentRepo.loadDocument.mockResolvedValueOnce(existingDoc);

      const textToAppend = 'نیا پیراگراف 1\n\nنیا پیراگراف 2';
      const bytes = new TextEncoder().encode(textToAppend);

      const result = await service.importText(bytes, {
        mode: 'append-chapter',
        projectId: 'p1' as ProjectId,
        targetNodeId: 'node-existing' as NodeId,
        splitMode: 'blank-line',
      });

      expect(result.success).toBe(true);
      expect(result.importedParagraphCount).toBe(2);

      // Verify previous state returned for undo
      expect(result.previousDocumentState).toBeDefined();
      expect(result.previousDocumentState?.blocks).toHaveLength(1);
      const prevBlock = result.previousDocumentState?.blocks[0];
      expect(prevBlock && 'textRun' in prevBlock ? prevBlock.textRun.text : '').toBe(
        'پرانا مواد...',
      );

      // Verify updated document has combined blocks and incremented revision
      expect(result.updatedDocument).toBeDefined();
      expect(result.updatedDocument?.revision).toBe(3);
      expect(result.updatedDocument?.blocks).toHaveLength(3);
      const b0 = result.updatedDocument?.blocks[0];
      const b1 = result.updatedDocument?.blocks[1];
      const b2 = result.updatedDocument?.blocks[2];
      expect(b0 && 'textRun' in b0 ? b0.textRun.text : '').toBe('پرانا مواد...');
      expect(b1 && 'textRun' in b1 ? b1.textRun.text : '').toBe('نیا پیراگراف 1');
      expect(b2 && 'textRun' in b2 ? b2.textRun.text : '').toBe('نیا پیراگراف 2');

      expect(mockContentRepo.saveDocument).toHaveBeenCalledWith(result.updatedDocument);
      expect(mockProjectRepo.update).toHaveBeenCalledTimes(1);
    });
  });
});
