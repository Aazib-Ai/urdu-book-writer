const fs = require('fs');

function replaceInFile(path) {
  let content = fs.readFileSync(path, 'utf8');
  
  // Convert { fontFamily: ... } inside styles to { type: 'paragraph', paragraphProperties: { fontFamily: ... } }
  // This is a bit too naive.
  // Instead, let's just do it manually via a quick script or string replace.
  content = content.replace(/body: \{\s*fontFamily: '([^']+)'\s*\}/g, "body: { id: 'body', name: 'Body', type: 'paragraph', paragraphProperties: { fontFamily: '$1' } }");
  content = content.replace(/heading: \{\s*fontFamily: '([^']+)'\s*\}/g, "heading: { id: 'heading', name: 'Heading', type: 'paragraph', paragraphProperties: { fontFamily: '$1' } }");
  content = content.replace(/caption: \{\s*fontFamily: '([^']+)'\s*\}/g, "caption: { id: 'caption', name: 'Caption', type: 'paragraph', paragraphProperties: { fontFamily: '$1' } }");
  
  // also style.fontFamily to style.paragraphProperties?.fontFamily
  content = content.replace(/Object\.values\(project\.styleSheet\.styles\)/g, "Object.values(project.styleSheet.styles)");
  content = content.replace(/\.fontFamily/g, ".paragraphProperties?.fontFamily");

  fs.writeFileSync(path, content, 'utf8');
}

replaceInFile('E:/Coding projects/Urdu Book writing/src/features/backup/__tests__/backup-service.test.ts');
replaceInFile('E:/Coding projects/Urdu Book writing/src/features/backup/__tests__/restore-service.test.ts');
replaceInFile('E:/Coding projects/Urdu Book writing/src/features/backup/services/backup-service.ts');
replaceInFile('E:/Coding projects/Urdu Book writing/src/features/backup/services/restore-service.ts');
replaceInFile('E:/Coding projects/Urdu Book writing/src/features/typography/__tests__/missing-font-detector.test.ts');
