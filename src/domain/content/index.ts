import { NodeId, BlockId, RevisionNumber } from '../ids';
import { ParagraphStyle } from '../styles';

export interface AttributedSpan {
  start: number;
  end: number;
  attributes: {
    bold?: boolean;
    italic?: boolean;
    underline?: boolean;
    fontSize?: number;
    fontId?: string;
    color?: string;
    scriptHint?: string;
    footnoteRef?: string;
    characterStyleId?: string;
  };
}

export interface TextRun {
  text: string;
  spans: AttributedSpan[];
}

export type ContentBlock =
  | {
      type: 'Paragraph';
      id: BlockId;
      textRun: TextRun;
      paragraphStyleId?: string;
      localParagraphOverrides?: ParagraphStyle;
    }
  | {
      type: 'Heading';
      id: BlockId;
      textRun: TextRun;
      level: number;
      paragraphStyleId?: string;
      localParagraphOverrides?: ParagraphStyle;
    }
  | { type: 'PageBreak'; id: BlockId }
  | {
      type: 'Image';
      id: BlockId;
      assetId: string;
      widthPoints?: number;
      heightPoints?: number;
      placement: 'inline' | 'block' | 'float';
      altText?: string;
      caption?: string;
      cropBox?: { x: number; y: number; width: number; height: number };
      objectFit?: 'contain' | 'cover' | 'fill';
    }
  | { type: 'TocPlaceholder'; id: BlockId }
  | {
      type: 'FootnoteDefinition';
      id: BlockId;
      marker: string;
      textRun: TextRun;
      paragraphStyleId?: string;
      localParagraphOverrides?: ParagraphStyle;
    };

export type FootnoteDefinition = Extract<ContentBlock, { type: 'FootnoteDefinition' }>;

export interface ContentDocument {
  id: string;
  nodeId: NodeId;
  revision: RevisionNumber;
  blocks: ContentBlock[];
}

export * from './heading-extractor';

