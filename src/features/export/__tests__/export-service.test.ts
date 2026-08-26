import { ExportService, ExportProgress } from '../services/export-service';
import { PageScene } from '../../../domain/pagination/page-scene';
import { Units } from '../../../domain/units';
import * as FileSystem from 'expo-file-system/legacy';

jest.mock('expo-file-system/legacy', () => ({
  cacheDirectory: 'file:///cache/',
  documentDirectory: 'file:///doc/',
  writeAsStringAsync: jest.fn().mockResolvedValue(undefined),
  moveAsync: jest.fn().mockResolvedValue(undefined),
  EncodingType: {
    Base64: 'base64',
    UTF8: 'utf8',
  },
}));

describe('ExportService', () => {
  const sampleScene: PageScene = {
    pageNumber: 1,
    logicalPageNumber: 1,
    side: 'recto',
    trimBox: { x: Units.pt(0), y: Units.pt(0), width: Units.pt(400), height: Units.pt(600) },
    bleedBox: { x: Units.pt(-10), y: Units.pt(-10), width: Units.pt(420), height: Units.pt(620) },
    contentArea: {
      x: Units.pt(40),
      y: Units.pt(40),
      width: Units.pt(320),
      height: Units.pt(520),
    },
    elements: [],
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('successfully exports PDF and reports progress', async () => {
    const service = new ExportService();
    const progressUpdates: ExportProgress[] = [];

    const finalPath = await service.exportToPdf(
      [sampleScene],
      { quality: 'digital', colorSpace: 'rgb', includeBleed: false, includeTrimMarks: false },
      (prog) => progressUpdates.push(prog),
    );

    expect(finalPath).toBe('file:///doc/book_export.pdf');
    expect(progressUpdates.length).toBeGreaterThanOrEqual(4);
    expect(progressUpdates[0]?.phase).toBe('preparing');
    expect(progressUpdates[progressUpdates.length - 1]?.phase).toBe('saving');
    expect(progressUpdates[progressUpdates.length - 1]?.progress).toBe(1.0);

    expect(FileSystem.writeAsStringAsync).toHaveBeenCalledTimes(1);
    expect(FileSystem.writeAsStringAsync).toHaveBeenCalledWith(
      expect.stringMatching(/^file:\/\/\/cache\/export_temp_\d+\.pdf$/),
      expect.any(String),
      { encoding: 'base64' },
    );

    expect(FileSystem.moveAsync).toHaveBeenCalledWith({
      from: expect.stringMatching(/^file:\/\/\/cache\/export_temp_\d+\.pdf$/),
      to: 'file:///doc/book_export.pdf',
    });
  });

  it('throws error when export is aborted before starting', async () => {
    const service = new ExportService();
    const controller = new AbortController();
    controller.abort();

    await expect(
      service.exportToPdf(
        [sampleScene],
        { quality: 'press', colorSpace: 'cmyk', includeBleed: true, includeTrimMarks: true },
        jest.fn(),
        controller.signal,
      ),
    ).rejects.toThrow('Export cancelled');

    expect(FileSystem.writeAsStringAsync).not.toHaveBeenCalled();
  });
});
