import { ContentDocument, ContentBlock } from '../../../domain/content';

export interface PageBudgetOptions {
  fontSize?: number;
  lineHeightMultiplier?: number;
  pageHeight?: number;
  charsPerLine?: number;
  currentBlockIndex?: number;
}

export interface PageBudgetResult {
  totalHeight: number;
  pageHeight: number;
  pageCount: number;
  currentPage: number;
  fillPercentage: number;
  remainingLines: number;
  status: 'normal' | 'near_limit' | 'overflow';
  pageBoundaries: Array<{ pageNumber: number; blockIndex: number; charOffset?: number }>;
}

export function calculatePageBudget(
  doc: ContentDocument,
  options?: PageBudgetOptions,
): PageBudgetResult {
  const fontSize = options?.fontSize ?? 16;
  const lineHeightMult = options?.lineHeightMultiplier ?? 1.5;
  const pageHeight = options?.pageHeight ?? 800;
  const charsPerLine = options?.charsPerLine ?? 50;

  const lineHeight = fontSize * lineHeightMult;

  let totalHeight = 0;
  let pageCount = 1;
  let currentPageHeight = 0;
  let currentBlockIndex =
    options?.currentBlockIndex ?? (doc.blocks.length > 0 ? doc.blocks.length - 1 : 0);
  let currentPage = 1;

  const pageBoundaries: Array<{ pageNumber: number; blockIndex: number; charOffset?: number }> = [];

  for (let i = 0; i < doc.blocks.length; i++) {
    const block = doc.blocks[i];
    if (!block) continue;

    if (i === currentBlockIndex) {
      currentPage = pageCount;
    }

    if (block.type === 'PageBreak') {
      if (currentPageHeight > 0 || i === 0) {
        if (i !== 0 || doc.blocks.length > 1) {
          pageCount++;
          currentPageHeight = 0;
          pageBoundaries.push({ pageNumber: pageCount, blockIndex: i });
        }
      }
      continue;
    }

    let blockHeight = 0;
    let textLength = 0;

    if (
      block.type === 'Paragraph' ||
      block.type === 'Heading' ||
      block.type === 'FootnoteDefinition'
    ) {
      textLength = block.textRun.text.length || 1; // At least one line
      const lines = Math.max(1, Math.ceil(textLength / charsPerLine));
      blockHeight = lines * lineHeight;
    } else if (block.type === 'Image') {
      blockHeight = block.heightPoints ?? 200;
    } else if (block.type === 'TocPlaceholder') {
      blockHeight = 100;
    }

    totalHeight += blockHeight;

    if (currentPageHeight + blockHeight > pageHeight) {
      if (
        block.type === 'Paragraph' ||
        block.type === 'Heading' ||
        block.type === 'FootnoteDefinition'
      ) {
        let remainingHeight = blockHeight;
        let currentTextOffset = 0;

        while (currentPageHeight + remainingHeight > pageHeight) {
          const spaceOnCurrentPage = pageHeight - currentPageHeight;
          const linesFit = Math.floor(spaceOnCurrentPage / lineHeight);

          if (linesFit > 0) {
            const charsFit = linesFit * charsPerLine;
            currentTextOffset += charsFit;
            remainingHeight -= linesFit * lineHeight;
            currentPageHeight += linesFit * lineHeight;
          } else {
            // Cannot fit even one line on this page
            if (currentPageHeight === 0) {
              // Page empty but can't fit a line (e.g. small pageHeight)
              const charsFit = charsPerLine;
              currentTextOffset += charsFit;
              remainingHeight -= lineHeight;
            }
          }

          if (remainingHeight >= 0) {
            pageCount++;
            currentPageHeight = 0;
            pageBoundaries.push({
              pageNumber: pageCount,
              blockIndex: i,
              charOffset: currentTextOffset > 0 ? currentTextOffset : undefined,
            });

            if (i === currentBlockIndex) {
              currentPage = pageCount;
            }
          }
        }
        currentPageHeight += remainingHeight;
      } else {
        if (currentPageHeight > 0) {
          pageCount++;
          currentPageHeight = blockHeight;
          pageBoundaries.push({ pageNumber: pageCount, blockIndex: i });
          if (i === currentBlockIndex) {
            currentPage = pageCount;
          }
        } else {
          // Taller than pageHeight and at top of page, let it overflow
          currentPageHeight = blockHeight;
        }
      }
    } else {
      currentPageHeight += blockHeight;
    }
  }

  // Fallback update for currentPage if currentBlockIndex wasn't hit or last block caused a split
  if (currentBlockIndex >= doc.blocks.length) {
    currentPage = pageCount;
  }

  const fillPercentage = (currentPageHeight / pageHeight) * 100;

  // Calculate remaining lines based on remaining space
  const remainingHeightOnLastPage = pageHeight - currentPageHeight;
  const remainingLines = Math.max(0, Math.floor(remainingHeightOnLastPage / lineHeight));

  let status: 'normal' | 'near_limit' | 'overflow' = 'normal';
  if (fillPercentage > 100) {
    status = 'overflow';
  } else if (fillPercentage > 90) {
    status = 'near_limit';
  }

  return {
    totalHeight,
    pageHeight,
    pageCount,
    currentPage,
    fillPercentage,
    remainingLines,
    status,
    pageBoundaries,
  };
}
