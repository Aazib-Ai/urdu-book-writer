export type ProjectId = string & { readonly _brand: 'ProjectId' };
export type ChapterId = string & { readonly _brand: 'ChapterId' };
export type SectionId = string & { readonly _brand: 'SectionId' };
export type BlockId = string & { readonly _brand: 'BlockId' };
export type StyleId = string & { readonly _brand: 'StyleId' };
export type AssetId = string & { readonly _brand: 'AssetId' };
export type FontId = string & { readonly _brand: 'FontId' };
export type NodeId = string & { readonly _brand: 'NodeId' };
export type RevisionNumber = number & { readonly _brand: 'RevisionNumber' };

export function generateId<T extends string>(): T {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID() as unknown as T;
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  }) as unknown as T;
}
