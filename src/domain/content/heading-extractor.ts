import { ContentDocument } from './index';

export interface DocumentHeading {
  id: string;
  blockId: string;
  level: 1 | 2 | 3;
  text: string;
  charOffset: number;
  lineIndex: number;
}

/**
 * Pure function to extract hierarchical headings from a ContentDocument.
 * Detects Heading blocks, styled paragraphs (title, subtitle, heading),
 * and markdown/Urdu heading prefixes (#, ##, ###, عنوان ۱, فصل:, etc.)
 */
export function extractHeadingsFromDocument(doc: ContentDocument): DocumentHeading[] {
  if (!doc || !doc.blocks || doc.blocks.length === 0) {
    return [];
  }

  const headings: DocumentHeading[] = [];
  let charOffset = 0;
  let lineIndex = 0;

  for (const block of doc.blocks) {
    if (!block) continue;

    if (block.type === 'PageBreak') {
      charOffset += 5; // standard representation length '\n---\n'
      lineIndex += 1;
      continue;
    }

    if (!('textRun' in block) || !block.textRun) {
      continue;
    }

    const rawText = block.textRun.text || '';
    const trimmedText = rawText.trim();

    if (block.type === 'Heading') {
      const level = (Math.min(3, Math.max(1, block.level || 1)) as 1 | 2 | 3);
      if (trimmedText.length > 0) {
        headings.push({
          id: `h-${block.id}-${headings.length}`,
          blockId: block.id,
          level,
          text: trimmedText,
          charOffset,
          lineIndex,
        });
      }
    } else if (block.type === 'Paragraph') {
      const pStyle = block.paragraphStyleId;
      if (pStyle === 'title') {
        if (trimmedText.length > 0) {
          headings.push({
            id: `h-${block.id}-${headings.length}`,
            blockId: block.id,
            level: 1,
            text: trimmedText,
            charOffset,
            lineIndex,
          });
        }
      } else if (pStyle === 'subtitle') {
        if (trimmedText.length > 0) {
          headings.push({
            id: `h-${block.id}-${headings.length}`,
            blockId: block.id,
            level: 2,
            text: trimmedText,
            charOffset,
            lineIndex,
          });
        }
      } else if (pStyle === 'heading') {
        if (trimmedText.length > 0) {
          headings.push({
            id: `h-${block.id}-${headings.length}`,
            blockId: block.id,
            level: 3,
            text: trimmedText,
            charOffset,
            lineIndex,
          });
        }
      } else {
        // Check inline prefixes if not explicitly styled
        const parsed = parseHeadingFromLine(rawText);
        if (parsed && parsed.text.length > 0) {
          headings.push({
            id: `h-${block.id}-${headings.length}`,
            blockId: block.id,
            level: parsed.level,
            text: parsed.text,
            charOffset,
            lineIndex,
          });
        }
      }
    }

    charOffset += rawText.length + 1; // +1 for newline
    lineIndex += 1;
  }

  return headings;
}

/**
 * Parses markdown or Urdu/Arabic heading prefixes from a single line of text.
 */
export function parseHeadingFromLine(line: string): { level: 1 | 2 | 3; text: string } | null {
  const trimmed = line.trim();
  if (!trimmed) return null;

  // Markdown prefixes
  if (trimmed.startsWith('### ')) {
    return { level: 3, text: trimmed.substring(4).trim() };
  }
  if (trimmed.startsWith('## ')) {
    return { level: 2, text: trimmed.substring(3).trim() };
  }
  if (trimmed.startsWith('# ')) {
    return { level: 1, text: trimmed.substring(2).trim() };
  }

  // Urdu / Arabic prefixes
  if (/^عنوان\s*(اول|۱|1|اولین)\s*[:：]/i.test(trimmed)) {
    return {
      level: 1,
      text: trimmed.replace(/^عنوان\s*(اول|۱|1|اولین)\s*[:：]\s*/i, '').trim() || trimmed,
    };
  }
  if (/^عنوان\s*(دوم|۲|2)\s*[:：]/i.test(trimmed)) {
    return {
      level: 2,
      text: trimmed.replace(/^عنوان\s*(دوم|۲|2)\s*[:：]\s*/i, '').trim() || trimmed,
    };
  }
  if (/^عنوان\s*(سوم|۳|3)\s*[:：]/i.test(trimmed)) {
    return {
      level: 3,
      text: trimmed.replace(/^عنوان\s*(سوم|۳|3)\s*[:：]\s*/i, '').trim() || trimmed,
    };
  }
  if (/^(فصل|باب|حصہ|مبحث)\s*[:：]/i.test(trimmed)) {
    return {
      level: 1,
      text: trimmed.replace(/^(فصل|باب|حصہ|مبحث)\s*[:：]\s*/i, '').trim() || trimmed,
    };
  }

  return null;
}

/**
 * Extracts headings directly from a plain multi-line string.
 */
export function extractHeadingsFromText(fullText: string): DocumentHeading[] {
  if (!fullText) return [];
  const lines = fullText.split('\n');
  const headings: DocumentHeading[] = [];
  let charOffset = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] || '';
    const parsed = parseHeadingFromLine(line);
    if (parsed && parsed.text.length > 0) {
      headings.push({
        id: `h-line-${i}`,
        blockId: `b-line-${i}`,
        level: parsed.level,
        text: parsed.text,
        charOffset,
        lineIndex: i,
      });
    }
    charOffset += line.length + 1;
  }

  return headings;
}
