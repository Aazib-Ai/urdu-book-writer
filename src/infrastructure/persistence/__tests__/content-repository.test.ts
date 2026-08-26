import { SQLiteContentRepository } from '../content-repository';
import { ContentDocument } from '../../../domain/content';
import { NodeId, BlockId, RevisionNumber } from '../../../domain/ids';

describe('SQLiteContentRepository', () => {
  let mockDb: any;
  let repository: SQLiteContentRepository;

  beforeEach(() => {
    mockDb = {
      getFirstAsync: jest.fn(),
      runAsync: jest.fn().mockResolvedValue({ changes: 1 }),
      getAllAsync: jest.fn(),
      execAsync: jest.fn(),
    };
    repository = new SQLiteContentRepository(mockDb);
  });

  it('loads a document by node_id / project_id', async () => {
    const doc: ContentDocument = {
      id: 'doc-1',
      nodeId: 'proj-1' as unknown as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        {
          type: 'Paragraph',
          id: 'b-1' as BlockId,
          textRun: { text: 'ٹیسٹ متن', spans: [] },
        },
      ],
    };

    mockDb.getFirstAsync.mockResolvedValueOnce({ data_json: JSON.stringify(doc) });

    const loaded = await repository.loadDocument('proj-1' as unknown as NodeId);

    expect(loaded).toEqual(doc);
    expect(mockDb.getFirstAsync).toHaveBeenCalledWith(
      'SELECT data_json FROM content_documents WHERE node_id = ? OR project_id = ?',
      ['proj-1', 'proj-1'],
    );
  });

  it('returns null when document is not found', async () => {
    mockDb.getFirstAsync.mockResolvedValueOnce(null);

    const loaded = await repository.loadDocument('non-existent' as unknown as NodeId);
    expect(loaded).toBeNull();
  });

  it('inserts a new document without querying outline_nodes', async () => {
    const doc: ContentDocument = {
      id: 'doc-new',
      nodeId: 'proj-new' as unknown as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [
        {
          type: 'Heading',
          id: 'h-1' as BlockId,
          level: 1,
          textRun: { text: 'پہلا باب', spans: [] },
        },
      ],
    };

    // Existing check returns null
    mockDb.getFirstAsync.mockResolvedValueOnce(null);

    await repository.saveDocument(doc);

    expect(mockDb.runAsync).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO content_documents'),
      [doc.id, 'proj-new', 'proj-new', 1, JSON.stringify(doc)],
    );
  });

  it('updates an existing document when revision is higher', async () => {
    const doc: ContentDocument = {
      id: 'doc-1',
      nodeId: 'proj-1' as unknown as NodeId,
      revision: 2 as RevisionNumber,
      blocks: [
        {
          type: 'Paragraph',
          id: 'b-1' as BlockId,
          textRun: { text: 'اپڈیٹڈ متن', spans: [] },
        },
      ],
    };

    // Existing check returns revision 1
    mockDb.getFirstAsync.mockResolvedValueOnce({ id: 'doc-1', revision: 1 });

    await repository.saveDocument(doc);

    expect(mockDb.runAsync).toHaveBeenCalledWith(
      'UPDATE content_documents SET revision = ?, data_json = ? WHERE id = ?',
      [2, JSON.stringify(doc), 'doc-1'],
    );
  });

  it('throws conflict error if saving with stale revision', async () => {
    const doc: ContentDocument = {
      id: 'doc-1',
      nodeId: 'proj-1' as unknown as NodeId,
      revision: 1 as RevisionNumber,
      blocks: [],
    };

    // Existing check returns revision 2
    mockDb.getFirstAsync.mockResolvedValueOnce({ id: 'doc-1', revision: 2 });

    await expect(repository.saveDocument(doc)).rejects.toThrow(/Conflict/);
  });
});
