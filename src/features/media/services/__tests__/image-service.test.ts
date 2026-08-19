import { ImageService } from '../image-service';
import { Units } from '../../../../domain/units';

describe('ImageService', () => {
  let service: ImageService;

  beforeEach(() => {
    service = new ImageService();
  });

  it('calculates effective DPI correctly', () => {
    // 300x300 pixels placed at 1x1 inch (72x72 points)
    const dpi = service.calculateEffectiveDpi(300, 300, Units.pt(72), Units.pt(72));
    expect(dpi).toBe(300);
  });

  it('throws error for large files', () => {
    expect(() => {
      service.validateImage(
        51 * 1024 * 1024,
        'image/jpeg',
        1000,
        1000,
        Units.pt(100),
        Units.pt(100)
      );
    }).toThrow(/50MB/);
  });

  it('throws error for unsupported format', () => {
    expect(() => {
      service.validateImage(
        1024 * 1024,
        'image/gif',
        1000,
        1000,
        Units.pt(100),
        Units.pt(100)
      );
    }).toThrow(/Unsupported image format/);
  });

  it('returns warnings for low DPI', () => {
    // 150x150 pixels placed at 1x1 inch (72x72 points) => 150 DPI
    const warnings = service.validateImage(
      1024 * 1024,
      'image/jpeg',
      150,
      150,
      Units.pt(72),
      Units.pt(72)
    );
    expect(warnings.length).toBe(1);
    expect(warnings[0]).toContain('Low resolution warning');
  });

  it('identifies orphaned images correctly', () => {
    const blocks: any[] = [
      { type: 'Paragraph', id: 'b1' },
      { type: 'Image', id: 'b2', assetId: 'img_2' }
    ];

    expect(service.isImageOrphaned('img_1', blocks)).toBe(true);
    expect(service.isImageOrphaned('img_2', blocks)).toBe(false);
  });
});
