import { ContentDocument, ContentBlock, AttributedSpan, TextRun } from '../../../domain/content';
import { BlockId } from '../../../domain/ids';

export interface FlatSpannableDoc {
  rawText: string;
  spans: FlatSpan[];
  blocksMeta: BlockMeta[];
}

export interface FlatSpan {
  start: number;
  end: number;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  color?: string;
  fontFamily?: string;
  fontSizeMultiplier?: number;
  styleType?: 'title' | 'subtitle' | 'heading' | 'poetry' | 'blockquote' | 'normal';
}

export interface BlockMeta {
  blockId: string;
  type: 'Paragraph' | 'Heading' | 'PageBreak';
  paragraphStyleId?: string;
  level?: number;
  startOffset: number;
  endOffset: number;
}

const generateId = (): BlockId => `block_${Math.random().toString(36).substr(2, 9)}` as BlockId;

export function contentDocumentToSpannable(doc: ContentDocument): FlatSpannableDoc {
  let rawText = '';
  const spans: FlatSpan[] = [];
  const blocksMeta: BlockMeta[] = [];

  for (let i = 0; i < doc.blocks.length; i++) {
    const block = doc.blocks[i];
    if (!block) continue;

    // We only map text-based blocks for the flat editor
    if (block.type !== 'Paragraph' && block.type !== 'Heading' && block.type !== 'PageBreak') {
      continue;
    }

    const startOffset = rawText.length;
    let blockText = '';

    if (block.type === 'PageBreak') {
      blockText = '';
      blocksMeta.push({
        blockId: block.id,
        type: 'PageBreak',
        startOffset,
        endOffset: startOffset,
      });
    } else {
      blockText = block.textRun?.text || '';

      let styleType: FlatSpan['styleType'] = 'normal';
      if (block.type === 'Heading') {
        styleType = 'heading';
      } else if ('paragraphStyleId' in block && block.paragraphStyleId === 'poetry') {
        styleType = 'poetry';
      } else if ('paragraphStyleId' in block && block.paragraphStyleId === 'blockquote') {
        styleType = 'blockquote';
      }

      blocksMeta.push({
        blockId: block.id,
        type: block.type,
        paragraphStyleId: 'paragraphStyleId' in block ? block.paragraphStyleId : undefined,
        level: block.type === 'Heading' ? block.level : undefined,
        startOffset,
        endOffset: startOffset + blockText.length,
      });

      if (styleType !== 'normal') {
        spans.push({
          start: startOffset,
          end: startOffset + blockText.length,
          styleType,
        });
      }

      if (block.textRun && block.textRun.spans) {
        for (const span of block.textRun.spans) {
          spans.push({
            start: startOffset + span.start,
            end: startOffset + span.end,
            bold: span.attributes.bold,
            italic: span.attributes.italic,
            underline: span.attributes.underline,
            color: span.attributes.color,
            fontFamily: span.attributes.fontId,
            fontSizeMultiplier: span.attributes.fontSize ? span.attributes.fontSize / 16 : undefined,
          });
        }
      }
    }

    rawText += blockText;

    if (i < doc.blocks.length - 1) {
      rawText += '\n';
    }
  }

  return { rawText, spans, blocksMeta };
}

export function spannableToContentDocument(
  flat: FlatSpannableDoc,
  originalDoc: ContentDocument,
): ContentDocument {
  const blocks: ContentBlock[] = [];
  const textLines = flat.rawText.split('\n');

  let currentOffset = 0;

  const metaLookup = (start: number): BlockMeta | undefined => {
    return flat.blocksMeta.find((m) => start >= m.startOffset && start <= m.endOffset);
  };

  for (let i = 0; i < textLines.length; i++) {
    const line = textLines[i] ?? '';
    const lineStart = currentOffset;
    const lineEnd = currentOffset + line.length;

    const meta = metaLookup(lineStart);

    let id: BlockId = (meta?.blockId as BlockId) || generateId();

    let blockType: 'Paragraph' | 'Heading' = meta?.type === 'Heading' ? 'Heading' : 'Paragraph';
    let level = meta?.level;
    let paragraphStyleId = meta?.paragraphStyleId;

    const structureSpans = flat.spans.filter(
      (s) => s.start <= lineEnd && s.end >= lineStart && s.styleType,
    );
    if (structureSpans.length > 0) {
      const type = structureSpans[0]?.styleType;
      if (type === 'heading') {
        blockType = 'Heading';
        if (!level) level = 1;
      } else if (type === 'poetry') {
        paragraphStyleId = 'poetry';
      } else if (type === 'blockquote') {
        paragraphStyleId = 'blockquote';
      } else if (type === 'title') {
        blockType = 'Heading';
        level = 1;
        paragraphStyleId = 'title';
      }
    }

    const textRunSpans: AttributedSpan[] = [];

    const inlineSpans = flat.spans.filter(
      (s) =>
        s.start < lineEnd &&
        s.end > lineStart &&
        (s.bold || s.italic || s.underline || s.color || s.fontFamily || s.fontSizeMultiplier),
    );

    for (const span of inlineSpans) {
      const localStart = Math.max(0, span.start - lineStart);
      const localEnd = Math.min(line.length, span.end - lineStart);

      if (localStart >= localEnd) continue;

      textRunSpans.push({
        start: localStart,
        end: localEnd,
        attributes: {
          bold: span.bold,
          italic: span.italic,
          underline: span.underline,
          color: span.color,
          fontId: span.fontFamily,
          fontSize: span.fontSizeMultiplier ? span.fontSizeMultiplier * 16 : undefined,
        },
      });
    }

    if (blockType === 'Heading') {
      blocks.push({
        type: 'Heading',
        id,
        level: level || 1,
        paragraphStyleId,
        textRun: {
          text: line,
          spans: textRunSpans,
        },
      });
    } else {
      blocks.push({
        type: 'Paragraph',
        id,
        paragraphStyleId,
        textRun: {
          text: line,
          spans: textRunSpans,
        },
      });
    }

    currentOffset = lineEnd + 1;
  }

  return {
    ...originalDoc,
    blocks,
  };
}

export function applyDiacriticToText(
  text: string,
  selection: { start: number; end: number },
  diacritic: string,
): { newText: string; newSelection: { start: number; end: number } } {
  if (selection.start !== selection.end) {
    const newText = text.substring(0, selection.start) + diacritic + text.substring(selection.end);
    return {
      newText,
      newSelection: {
        start: selection.start + diacritic.length,
        end: selection.start + diacritic.length,
      },
    };
  }

  if (selection.start === 0) {
    const newText = diacritic + text;
    return {
      newText,
      newSelection: { start: diacritic.length, end: diacritic.length },
    };
  }

  const newText = text.substring(0, selection.start) + diacritic + text.substring(selection.start);

  return {
    newText,
    newSelection: {
      start: selection.start + diacritic.length,
      end: selection.start + diacritic.length,
    },
  };
}
