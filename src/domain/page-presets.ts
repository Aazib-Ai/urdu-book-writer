import { PageConfiguration } from './page-config';
import { Units, Millimeters } from './units';

export type PagePresetId = 'demy-8vo' | 'crown-4to' | 'royal-8vo' | 'crown-8vo' | 'a4' | 'a5';

export interface PageSizePreset {
  id: PagePresetId;
  nameKey: string;
  dimensionsKey: string;
  descriptionKey: string;
  widthMm: number;
  heightMm: number;
  config: PageConfiguration;
}

export const PAGE_SIZE_PRESETS: PageSizePreset[] = [
  {
    id: 'demy-8vo',
    nameKey: 'presets.pageSizes.demy8vo.name',
    dimensionsKey: 'presets.pageSizes.demy8vo.dimensions',
    descriptionKey: 'presets.pageSizes.demy8vo.description',
    widthMm: 140,
    heightMm: 216,
    config: {
      trimWidth: Units.mmToPoints(140 as Millimeters),
      trimHeight: Units.mmToPoints(216 as Millimeters),
      marginInner: Units.mmToPoints(22 as Millimeters),
      marginOuter: Units.mmToPoints(16 as Millimeters),
      marginTop: Units.mmToPoints(16 as Millimeters),
      marginBottom: Units.mmToPoints(19 as Millimeters),
      bleed: Units.mmToPoints(3 as Millimeters),
      columns: 1,
      gutterWidth: Units.pt(0),
      headerHeight: Units.pt(24),
      footerHeight: Units.pt(24),
    },
  },
  {
    id: 'crown-4to',
    nameKey: 'presets.pageSizes.crown4to.name',
    dimensionsKey: 'presets.pageSizes.crown4to.dimensions',
    descriptionKey: 'presets.pageSizes.crown4to.description',
    widthMm: 184,
    heightMm: 248,
    config: {
      trimWidth: Units.mmToPoints(184 as Millimeters),
      trimHeight: Units.mmToPoints(248 as Millimeters),
      marginInner: Units.mmToPoints(24 as Millimeters),
      marginOuter: Units.mmToPoints(18 as Millimeters),
      marginTop: Units.mmToPoints(18 as Millimeters),
      marginBottom: Units.mmToPoints(20 as Millimeters),
      bleed: Units.mmToPoints(3 as Millimeters),
      columns: 1,
      gutterWidth: Units.pt(0),
      headerHeight: Units.pt(24),
      footerHeight: Units.pt(24),
    },
  },
  {
    id: 'royal-8vo',
    nameKey: 'presets.pageSizes.royal8vo.name',
    dimensionsKey: 'presets.pageSizes.royal8vo.dimensions',
    descriptionKey: 'presets.pageSizes.royal8vo.description',
    widthMm: 178,
    heightMm: 254,
    config: {
      trimWidth: Units.mmToPoints(178 as Millimeters),
      trimHeight: Units.mmToPoints(254 as Millimeters),
      marginInner: Units.mmToPoints(24 as Millimeters),
      marginOuter: Units.mmToPoints(18 as Millimeters),
      marginTop: Units.mmToPoints(18 as Millimeters),
      marginBottom: Units.mmToPoints(20 as Millimeters),
      bleed: Units.mmToPoints(3 as Millimeters),
      columns: 1,
      gutterWidth: Units.pt(0),
      headerHeight: Units.pt(24),
      footerHeight: Units.pt(24),
    },
  },
  {
    id: 'crown-8vo',
    nameKey: 'presets.pageSizes.crown8vo.name',
    dimensionsKey: 'presets.pageSizes.crown8vo.dimensions',
    descriptionKey: 'presets.pageSizes.crown8vo.description',
    widthMm: 120,
    heightMm: 184,
    config: {
      trimWidth: Units.mmToPoints(120 as Millimeters),
      trimHeight: Units.mmToPoints(184 as Millimeters),
      marginInner: Units.mmToPoints(18 as Millimeters),
      marginOuter: Units.mmToPoints(14 as Millimeters),
      marginTop: Units.mmToPoints(14 as Millimeters),
      marginBottom: Units.mmToPoints(16 as Millimeters),
      bleed: Units.mmToPoints(3 as Millimeters),
      columns: 1,
      gutterWidth: Units.pt(0),
      headerHeight: Units.pt(20),
      footerHeight: Units.pt(20),
    },
  },
  {
    id: 'a4',
    nameKey: 'presets.pageSizes.a4.name',
    dimensionsKey: 'presets.pageSizes.a4.dimensions',
    descriptionKey: 'presets.pageSizes.a4.description',
    widthMm: 210,
    heightMm: 297,
    config: {
      trimWidth: Units.mmToPoints(210 as Millimeters),
      trimHeight: Units.mmToPoints(297 as Millimeters),
      marginInner: Units.mmToPoints(25 as Millimeters),
      marginOuter: Units.mmToPoints(20 as Millimeters),
      marginTop: Units.mmToPoints(20 as Millimeters),
      marginBottom: Units.mmToPoints(20 as Millimeters),
      bleed: Units.mmToPoints(3 as Millimeters),
      columns: 1,
      gutterWidth: Units.pt(0),
      headerHeight: Units.pt(28),
      footerHeight: Units.pt(28),
    },
  },
  {
    id: 'a5',
    nameKey: 'presets.pageSizes.a5.name',
    dimensionsKey: 'presets.pageSizes.a5.dimensions',
    descriptionKey: 'presets.pageSizes.a5.description',
    widthMm: 148,
    heightMm: 210,
    config: {
      trimWidth: Units.mmToPoints(148 as Millimeters),
      trimHeight: Units.mmToPoints(210 as Millimeters),
      marginInner: Units.mmToPoints(20 as Millimeters),
      marginOuter: Units.mmToPoints(15 as Millimeters),
      marginTop: Units.mmToPoints(15 as Millimeters),
      marginBottom: Units.mmToPoints(18 as Millimeters),
      bleed: Units.mmToPoints(3 as Millimeters),
      columns: 1,
      gutterWidth: Units.pt(0),
      headerHeight: Units.pt(24),
      footerHeight: Units.pt(24),
    },
  },
];

export function getPagePresetById(id: PagePresetId): PageSizePreset {
  const preset = PAGE_SIZE_PRESETS.find((p) => p.id === id);
  if (!preset) {
    return PAGE_SIZE_PRESETS[0]!;
  }
  return preset;
}
