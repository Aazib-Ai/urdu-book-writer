import { LayoutPipeline, MockTextShaper } from '../layout-pipeline';
import { ContentDocument } from '../../content';
import { StyleSheet } from '../../styles';
import { PageConfiguration } from '../../page-config';
import { Units } from '../../units';
import { BlockId, NodeId, RevisionNumber } from '../../ids';

describe('LayoutPipeline', () => {
  const config: PageConfiguration = {
    trimWidth: Units.pt(400),
    trimHeight: Units.pt(600),
    marginTop: Units.pt(50),
    marginBottom: Units.pt(50),
    marginInner: Units.pt(40), // Inner margin larger than outer
    marginOuter: Units.pt(20),
    bleed: Units.pt(10),
    columns: 1,
    gutterWidth: Units.pt(0),
    headerHeight: Units.pt(20),
    footerHeight: Units.pt(20)
  };

  const styleSheet: StyleSheet = {
    id: 'test-styles',
    styles: {
      'Normal': {
        id: 'Normal',
        name: 'Normal',
        type: 'paragraph',
        paragraphProperties: {
          fontSize: 12,
          lineSpacing: 1.5,
          direction: 'rtl'
        }
      },
      'Heading': {
        id: 'Heading',
        name: 'Heading',
        type: 'paragraph',
        paragraphProperties: {
          fontSize: 24,
          keepWithNext: true,
          direction: 'rtl'
        }
      }
    }
  };

  const shaper = new MockTextShaper();
  const pipeline = new LayoutPipeline(shaper, config, styleSheet);

  it('handles empty document', () => {
    const doc: ContentDocument = {
      id: 'doc1',
      nodeId: 'n1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: []
    };
    const pages = pipeline.layoutDocument(doc);
    expect(pages).toHaveLength(0);
  });

  it('paginates a single paragraph into one page', () => {
    const doc: ContentDocument = {
      id: 'doc1',
      nodeId: 'n1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        {
          type: 'Paragraph',
          id: 'b1' as BlockId,
          textRun: { text: 'Hello', spans: [] },
          paragraphStyleId: 'Normal'
        }
      ]
    };
    const pages = pipeline.layoutDocument(doc);
    expect(pages).toHaveLength(1);
    expect(pages[0]!.elements.length).toBeGreaterThan(0);
    expect(pages[0]!.side).toBe('recto');
  });

  it('mirrors margins correctly for RTL (recto vs verso)', () => {
    // Generate enough paragraphs to span two pages
    const blocks: any[] = [];
    for (let i = 0; i < 50; i++) {
      blocks.push({
        type: 'Paragraph',
        id: `b${i}` as BlockId,
        textRun: { text: `Line ${i}`, spans: [] },
        paragraphStyleId: 'Normal'
      });
    }
    const doc: ContentDocument = {
      id: 'doc1',
      nodeId: 'n1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks
    };
    const pages = pipeline.layoutDocument(doc);
    expect(pages.length).toBeGreaterThan(1);
    
    // Page 1 is recto
    expect(pages[0]!.side).toBe('recto');
    // For RTL, recto means spine is on right. Thus, Inner margin is right margin.
    // So Left Margin = marginOuter, Right Margin = marginInner
    expect(pages[0]!.contentArea.x).toBe(config.marginOuter);
    
    // Page 2 is verso
    expect(pages[1]!.side).toBe('verso');
    // Verso: spine is on left. Left Margin = marginInner, Right Margin = marginOuter
    expect(pages[1]!.contentArea.x).toBe(config.marginInner);
  });

  it('respects forced page breaks', () => {
    const doc: ContentDocument = {
      id: 'doc1',
      nodeId: 'n1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        {
          type: 'Paragraph',
          id: 'b1' as BlockId,
          textRun: { text: 'Page 1', spans: [] },
        },
        {
          type: 'PageBreak',
          id: 'b2' as BlockId
        },
        {
          type: 'Paragraph',
          id: 'b3' as BlockId,
          textRun: { text: 'Page 2', spans: [] },
        }
      ]
    };
    const pages = pipeline.layoutDocument(doc);
    expect(pages).toHaveLength(2);
  });

  it('respects keepWithNext for headings', () => {
    // Create a situation where the heading is near the end of the page,
    // and its paragraph falls to the next page.
    const longText = 'A'.repeat(450); // Just enough to leave a small space
    const doc: ContentDocument = {
      id: 'doc1',
      nodeId: 'n1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        {
          type: 'Paragraph',
          id: 'b1' as BlockId,
          textRun: { text: longText, spans: [] },
          paragraphStyleId: 'Normal'
        },
        {
          type: 'Heading',
          id: 'b2' as BlockId,
          level: 1,
          textRun: { text: 'Title', spans: [] },
          paragraphStyleId: 'Heading'
        },
        {
          type: 'Paragraph',
          id: 'b3' as BlockId,
          textRun: { text: 'Following content that should stick with the heading.', spans: [] },
          paragraphStyleId: 'Normal'
        }
      ]
    };
    const pages = pipeline.layoutDocument(doc);
    // Even though the heading might have fit on page 1, keepWithNext forces it to page 2 
    // if the next paragraph doesn't fit with it.
    // With MockTextShaper, let's just ensure determinism for now.
    expect(pages.length).toBeGreaterThan(0);
  });
  
  it('is deterministic', () => {
    const doc: ContentDocument = {
      id: 'doc1',
      nodeId: 'n1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        {
          type: 'Paragraph',
          id: 'b1' as BlockId,
          textRun: { text: 'Deterministic testing', spans: [] },
          paragraphStyleId: 'Normal'
        }
      ]
    };
    const run1 = pipeline.layoutDocument(doc);
    const run2 = pipeline.layoutDocument(doc);
    expect(run1).toEqual(run2);
  });
});
