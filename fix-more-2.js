const fs = require('fs');

function replace(file, search, replacement) {
    if (!fs.existsSync(file)) return;
    let content = fs.readFileSync(file, 'utf8');
    content = content.split(search).join(replacement);
    fs.writeFileSync(file, content, 'utf8');
}

// missing font detector
replace('E:/Coding projects/Urdu Book writing/src/features/typography/__tests__/missing-font-detector.test.ts',
    `styles: {
        body: { fontFamily: 'MissingFont' },
        heading: { fontFamily: 'Jameel Noori Nastaleeq' },
      },`,
    `styles: {
        body: { id: 'body', name: 'body', type: 'paragraph', paragraphProperties: { fontFamily: 'MissingFont' } },
        heading: { id: 'heading', name: 'heading', type: 'paragraph', paragraphProperties: { fontFamily: 'Jameel Noori Nastaleeq' } },
      },`);

replace('E:/Coding projects/Urdu Book writing/src/features/search/components/ReplacePanel.tsx', 'tokens.typography.roles.h2', 'tokens.typography.roles.heading2');
replace('E:/Coding projects/Urdu Book writing/src/features/search/components/ReplacePanel.tsx', 'paddingVertical: tokens.spacing[10],', 'paddingVertical: tokens.spacing[12],');
replace('E:/Coding projects/Urdu Book writing/src/features/search/components/ReplacePanel.tsx', 'marginBottom: tokens.spacing[6],', 'marginBottom: tokens.spacing[8],');

replace('E:/Coding projects/Urdu Book writing/src/features/search/components/StatsPanel.tsx', 'tokens.typography.roles.h2', 'tokens.typography.roles.heading2');
replace('E:/Coding projects/Urdu Book writing/src/features/search/components/StatsPanel.tsx', 'tokens.typography.roles.h3', 'tokens.typography.roles.heading3');
replace('E:/Coding projects/Urdu Book writing/src/features/search/components/StatsPanel.tsx', 'marginBottom: tokens.spacing[6],', 'marginBottom: tokens.spacing[8],');

replace('E:/Coding projects/Urdu Book writing/src/features/styles/screens/StyleManagerScreen.tsx', 'styles.header', 'styles.heading1');
