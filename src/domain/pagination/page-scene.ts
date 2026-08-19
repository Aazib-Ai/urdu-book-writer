import { Points } from '../units';

/**
 * Represents a bounding box in physical points.
 */
export interface BoundingBox {
  x: Points;
  y: Points;
  width: Points;
  height: Points;
}

export interface TextRunElement {
  type: 'TextRun';
  x: Points;
  y: Points;
  text: string;
  fontFamily: string;
  fontSize: Points;
  color?: string;
  direction: 'rtl' | 'ltr';
  // Additional metrics can be added (e.g. advance, ascent, descent)
}

export interface LineElement {
  type: 'Line';
  x1: Points;
  y1: Points;
  x2: Points;
  y2: Points;
  thickness: Points;
  color?: string;
}

export interface ImageElement {
  type: 'Image';
  x: Points;
  y: Points;
  width: Points;
  height: Points;
  imageId: string;
  cropBox?: BoundingBox;
}

export interface HeaderFooterElement {
  type: 'HeaderFooter';
  x: Points;
  y: Points;
  width: Points;
  height: Points;
  content: string; // resolved text
  isHeader: boolean;
  fontFamily?: string;
  fontSize?: Points;
  color?: string;
}

export interface PageNumberElement {
  type: 'PageNumber';
  x: Points;
  y: Points;
  number: number;
  format: 'western' | 'eastern-arabic';
  fontFamily?: string;
  fontSize?: Points;
  color?: string;
}

export type PageElement =
  | TextRunElement
  | LineElement
  | ImageElement
  | HeaderFooterElement
  | PageNumberElement;

/**
 * Immutable page descriptor containing all calculated geometry
 * and positioned elements for a single page.
 */
export interface PageScene {
  /** Page number in the physical document */
  pageNumber: number;
  /** Logical page number (can differ from physical if there are unnumbered pages) */
  logicalPageNumber: number;
  /** Whether this is a recto (right, odd) or verso (left, even) page in an RTL book */
  side: 'recto' | 'verso';
  /** The final physical dimensions of the page */
  trimBox: BoundingBox;
  /** Dimensions including bleed (if applicable) */
  bleedBox: BoundingBox;
  /** The safe area for body content after margins and gutters are applied */
  contentArea: BoundingBox;
  /** Ordered list of positioned elements on this page */
  elements: PageElement[];
}
