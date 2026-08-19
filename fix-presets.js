const fs = require('fs');

const path = 'E:/Coding projects/Urdu Book writing/src/domain/typography-presets.ts';
let content = fs.readFileSync(path, 'utf8');

content = content.replace(/body: \{\s*fontFamily: '([^']+)',\s*fontSize: (\d+),\s*alignment: '([^']+)',\s*lineSpacing: ([\d.]+),\s*direction: '([^']+)',\s*spaceAfter: (\d+),\s*\}/g, 
  "body: { id: 'body', name: 'Body', type: 'paragraph', paragraphProperties: { fontFamily: '$1', fontSize: $2, alignment: '$3', lineSpacing: $4, direction: '$5', spaceAfter: $6 } }");

content = content.replace(/heading1: \{\s*fontFamily: '([^']+)',\s*fontSize: (\d+),\s*fontWeight: '([^']+)',\s*alignment: '([^']+)',\s*lineSpacing: ([\d.]+),\s*direction: '([^']+)',\s*spaceBefore: (\d+),\s*spaceAfter: (\d+),\s*\}/g,
  "heading1: { id: 'heading1', name: 'Heading 1', type: 'paragraph', paragraphProperties: { fontFamily: '$1', fontSize: $2, fontWeight: '$3', alignment: '$4', lineSpacing: $5, direction: '$6', spaceBefore: $7, spaceAfter: $8 } }");

content = content.replace(/heading2: \{\s*fontFamily: '([^']+)',\s*fontSize: (\d+),\s*fontWeight: '([^']+)',\s*alignment: '([^']+)',\s*lineSpacing: ([\d.]+),\s*direction: '([^']+)',\s*spaceBefore: (\d+),\s*spaceAfter: (\d+),\s*\}/g,
  "heading2: { id: 'heading2', name: 'Heading 2', type: 'paragraph', paragraphProperties: { fontFamily: '$1', fontSize: $2, fontWeight: '$3', alignment: '$4', lineSpacing: $5, direction: '$6', spaceBefore: $7, spaceAfter: $8 } }");

content = content.replace(/caption: \{\s*fontFamily: '([^']+)',\s*fontSize: (\d+),\s*alignment: '([^']+)',\s*lineSpacing: ([\d.]+),\s*direction: '([^']+)',\s*\}/g,
  "caption: { id: 'caption', name: 'Caption', type: 'paragraph', paragraphProperties: { fontFamily: '$1', fontSize: $2, alignment: '$3', lineSpacing: $4, direction: '$5' } }");

fs.writeFileSync(path, content, 'utf8');
