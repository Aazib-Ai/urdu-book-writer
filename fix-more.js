const fs = require('fs');

function replace(file, search, replacement) {
    if (!fs.existsSync(file)) return;
    let content = fs.readFileSync(file, 'utf8');
    content = content.split(search).join(replacement);
    fs.writeFileSync(file, content, 'utf8');
}

// Fix cascade.test.ts
replace('E:/Coding projects/Urdu Book writing/src/domain/styles/__tests__/cascade.test.ts', 
    'styleSheet.styles.base.paragraphProperties!.fontSize = 100;', 
    'styleSheet.styles.base!.paragraphProperties!.fontSize = 100;');

// Fix EditorScreen.test.tsx
replace('E:/Coding projects/Urdu Book writing/src/features/editor/components/__tests__/EditorScreen.test.tsx',
    `const mockDoc: ContentDocument = {
  id: 'doc-1',
  nodeId: 'node-1',
  revision: 1,
  blocks: [
    { type: 'Paragraph', id: 'b1', textRun: { text: 'Test text', spans: [] } }
  ]
};`,
    `import { NodeId, BlockId, RevisionNumber } from '../../../../domain/ids';
const mockDoc: ContentDocument = {
  id: 'doc-1',
  nodeId: 'node-1' as NodeId,
  revision: 1 as RevisionNumber,
  blocks: [
    { type: 'Paragraph', id: 'b1' as BlockId, textRun: { text: 'Test text', spans: [] } }
  ]
};`);

// Fix SearchPanel.tsx
replace('E:/Coding projects/Urdu Book writing/src/features/search/components/SearchPanel.tsx', 'tokens.typography.roles.h2', 'tokens.typography.roles.heading2');

// Fix SearchEngine.ts
replace('E:/Coding projects/Urdu Book writing/src/features/search/services/search-engine.ts',
    'doc.blocks.forEach((block) => {',
    `doc.blocks.forEach((block) => {
      if (block.type === 'PageBreak') return;`);

replace('E:/Coding projects/Urdu Book writing/src/features/search/services/search-engine.ts',
    'block.textRun.text',
    'block.textRun?.text || ""');

// SearchPanel indices
replace('E:/Coding projects/Urdu Book writing/src/features/search/components/SearchPanel.tsx',
    'paddingVertical: tokens.spacing[10],',
    'paddingVertical: tokens.spacing[12],');
replace('E:/Coding projects/Urdu Book writing/src/features/search/components/SearchPanel.tsx',
    'marginBottom: tokens.spacing[6],',
    'marginBottom: tokens.spacing[8],');

// restore-service MissingFontWarning
replace('E:/Coding projects/Urdu Book writing/src/features/backup/services/restore-service.ts',
    'if (style.paragraphProperties?.fontFamily && !fontsInPackage.has(style.paragraphProperties.fontFamily))',
    'if (style.paragraphProperties?.fontFamily && !fontsInPackage.has(style.paragraphProperties.fontFamily))');
