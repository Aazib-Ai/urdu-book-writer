import { PaginationService } from '../services/pagination-service';
import { ContentDocument } from '../../../domain/content';
import { StyleSheet } from '../../../domain/styles';
import { PageConfiguration } from '../../../domain/page-config';
import { Units } from '../../../domain/units';
import { NodeId, RevisionNumber, BlockId } from '../../../domain/ids';

describe('PaginationService', () => {
  const config: PageConfiguration = {
    trimWidth: Units.pt(400),
    trimHeight: Units.pt(600),
    marginTop: Units.pt(50),
    marginBottom: Units.pt(50),
    marginInner: Units.pt(40),
    marginOuter: Units.pt(20),
    bleed: Units.pt(10),
    columns: 1,
    gutterWidth: Units.pt(0),
    headerHeight: Units.pt(20),
    footerHeight: Units.pt(20),
  };

  const styleSheet: StyleSheet = {
    id: 'test',
    styles: {},
  };

  const service = new PaginationService();

  it('generates farma warnings when pages are not a multiple of 16', () => {
    const doc: ContentDocument = {
      id: 'd1',
      nodeId: 'n1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [{ type: 'Paragraph', id: 'b1' as BlockId, textRun: { text: 'Test', spans: [] } }],
    };

    const result = service.paginate(doc, styleSheet, config);
    expect(result.pages).toHaveLength(1);
    expect(result.farmaWarnings).toHaveLength(1);
    expect(result.farmaWarnings[0]).toMatch(/Total page count \(1\) is not a multiple of 16/);
  });

  it('does not generate farma warnings when pages are a multiple of 16', () => {
    // Generate 16 pages
    const blocks: ContentDocument['blocks'] = [];
    for (let i = 0; i < 16; i++) {
      blocks.push({
        type: 'Paragraph',
        id: `p${i}` as BlockId,
        textRun: { text: `Paragraph ${i}`, spans: [] },
      });
      if (i < 15) {
        blocks.push({
          type: 'PageBreak',
          id: `pb${i}` as BlockId,
        });
      }
    }

    const doc: ContentDocument = {
      id: 'd1',
      nodeId: 'n1' as NodeId,
      revision: 1 as RevisionNumber,
      blocks,
    };

    const result = service.paginate(doc, styleSheet, config);
    expect(result.pages).toHaveLength(16);
    expect(result.farmaWarnings).toHaveLength(0);
  });
});
