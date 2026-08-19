export type Points = number & { readonly _brand: 'Points' };
export type Millimeters = number & { readonly _brand: 'Millimeters' };
export type Micrometers = number & { readonly _brand: 'Micrometers' };
export type Pixels = number & { readonly _brand: 'Pixels' };

export const Units = {
  mmToPoints(mm: Millimeters): Points {
    return (mm * 2.83465) as Points;
  },
  pointsToMm(pt: Points): Millimeters {
    return (pt / 2.83465) as Millimeters;
  },
  pt(val: number): Points {
    if (!Number.isFinite(val)) throw new Error('Invalid Points');
    return val as Points;
  },
};
