import { Points } from '../units';
import { BoundingBox } from './page-scene';

export type PageBorderStyle =
  | 'none'
  | 'islamic-arabesque'
  | 'royal-floral'
  | 'classic-double-rule'
  | 'gilded-arch'
  | 'modern-elegant';

export interface PageBorderPreset {
  id: PageBorderStyle;
  nameUrdu: string;
  description: string;
  outerMarginPoints: number;
  innerMarginPoints: number;
  ruleWidth: number;
}

export const PAGE_BORDER_PRESETS: PageBorderPreset[] = [
  {
    id: 'none',
    nameUrdu: 'سادہ',
    description: 'No border',
    outerMarginPoints: 0,
    innerMarginPoints: 0,
    ruleWidth: 0,
  },
  {
    id: 'islamic-arabesque',
    nameUrdu: 'اسلامی ہندسیاتی حاشیہ',
    description: 'Islamic geometric border with corner stars',
    outerMarginPoints: 20,
    innerMarginPoints: 24,
    ruleWidth: 2,
  },
  {
    id: 'royal-floral',
    nameUrdu: 'روایتی شاہی حاشیہ',
    description: 'Traditional royal floral patterns',
    outerMarginPoints: 25,
    innerMarginPoints: 30,
    ruleWidth: 3,
  },
  {
    id: 'classic-double-rule',
    nameUrdu: 'دوہرا کلاسک حاشیہ',
    description: 'Classic double rule border',
    outerMarginPoints: 15,
    innerMarginPoints: 18,
    ruleWidth: 1,
  },
  {
    id: 'gilded-arch',
    nameUrdu: 'قرآنی سنہری حاشیہ',
    description: 'Quranic gilded arch design',
    outerMarginPoints: 30,
    innerMarginPoints: 35,
    ruleWidth: 2,
  },
  {
    id: 'modern-elegant',
    nameUrdu: 'جدید خوبصورت حاشیہ',
    description: 'Modern elegant minimal border',
    outerMarginPoints: 10,
    innerMarginPoints: 12,
    ruleWidth: 1,
  },
];

export interface VectorLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  width: number;
  color?: string;
}

export interface VectorShape {
  type: 'star' | 'circle' | 'arch';
  cx: number;
  cy: number;
  radius: number;
  color?: string;
  strokeWidth?: number;
}

export interface BorderVectors {
  lines: VectorLine[];
  shapes: VectorShape[];
}

export function generateBorderVectors(
  style: PageBorderStyle,
  trimBox: BoundingBox,
  color: string = '#000',
): BorderVectors {
  if (style === 'none') {
    return { lines: [], shapes: [] };
  }

  const preset = PAGE_BORDER_PRESETS.find((p) => p.id === style);
  if (!preset) return { lines: [], shapes: [] };

  const margin = preset.outerMarginPoints;
  const x = trimBox.x + margin;
  const y = trimBox.y + margin;
  const width = trimBox.width - margin * 2;
  const height = trimBox.height - margin * 2;

  const right = x + width;
  const bottom = y + height;

  const lines: VectorLine[] = [];
  const shapes: VectorShape[] = [];

  const addRect = (rx: number, ry: number, rw: number, rh: number, lw: number) => {
    // Top
    lines.push({ x1: rx, y1: ry, x2: rx + rw, y2: ry, width: lw, color });
    // Bottom
    lines.push({ x1: rx, y1: ry + rh, x2: rx + rw, y2: ry + rh, width: lw, color });
    // Left
    lines.push({ x1: rx, y1: ry, x2: rx, y2: ry + rh, width: lw, color });
    // Right
    lines.push({ x1: rx + rw, y1: ry, x2: rx + rw, y2: ry + rh, width: lw, color });
  };

  if (style === 'islamic-arabesque') {
    addRect(x, y, width, height, preset.ruleWidth);
    addRect(x + 4, y + 4, width - 8, height - 8, preset.ruleWidth / 2);
    const starRadius = 8;
    shapes.push({ type: 'star', cx: x, cy: y, radius: starRadius, color, strokeWidth: 1 });
    shapes.push({ type: 'star', cx: right, cy: y, radius: starRadius, color, strokeWidth: 1 });
    shapes.push({ type: 'star', cx: x, cy: bottom, radius: starRadius, color, strokeWidth: 1 });
    shapes.push({ type: 'star', cx: right, cy: bottom, radius: starRadius, color, strokeWidth: 1 });
  } else if (style === 'classic-double-rule') {
    addRect(x, y, width, height, preset.ruleWidth * 2);
    addRect(x + 3, y + 3, width - 6, height - 6, preset.ruleWidth);
  } else if (style === 'gilded-arch') {
    addRect(x, y + 20, width, height - 20, preset.ruleWidth);
    shapes.push({
      type: 'arch',
      cx: x + width / 2,
      cy: y + 20,
      radius: width / 2,
      color,
      strokeWidth: preset.ruleWidth,
    });
  } else if (style === 'royal-floral') {
    addRect(x, y, width, height, preset.ruleWidth);
    const cornerR = 12;
    shapes.push({ type: 'circle', cx: x, cy: y, radius: cornerR, color, strokeWidth: 1 });
    shapes.push({ type: 'circle', cx: right, cy: y, radius: cornerR, color, strokeWidth: 1 });
    shapes.push({ type: 'circle', cx: x, cy: bottom, radius: cornerR, color, strokeWidth: 1 });
    shapes.push({ type: 'circle', cx: right, cy: bottom, radius: cornerR, color, strokeWidth: 1 });
  } else if (style === 'modern-elegant') {
    addRect(x, y, width, height, preset.ruleWidth);
  }

  return { lines, shapes };
}
