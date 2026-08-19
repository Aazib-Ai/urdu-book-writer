import React from 'react';
import { render } from '@testing-library/react-native';
import { EditorScreen } from '../../screens/EditorScreen';
import { ContentDocument } from '../../../../domain/content';

import { NodeId, BlockId, RevisionNumber } from '../../../../domain/ids';
const mockDoc: ContentDocument = {
  id: 'doc-1',
  nodeId: 'node-1' as NodeId,
  revision: 1 as RevisionNumber,
  blocks: [
    { type: 'Paragraph', id: 'b1' as BlockId, textRun: { text: 'Test text', spans: [] } }
  ]
};

describe('EditorScreen', () => {
  it('renders correctly', () => {
    const { getByText, getByDisplayValue } = render(
      <EditorScreen nodeId="node-1" initialDocument={mockDoc} onSave={jest.fn()} />
    );
    
    expect(getByText('Status: clean')).toBeTruthy();
    expect(getByDisplayValue('Test text')).toBeTruthy();
  });
});
