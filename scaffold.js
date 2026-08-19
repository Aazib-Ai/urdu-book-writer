const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src', 'domain');
const outlineDir = path.join(srcDir, 'outline');
const contentDir = path.join(srcDir, 'content');
const stylesDir = path.join(srcDir, 'styles');
const serializationDir = path.join(srcDir, 'serialization');
const operationsDir = path.join(srcDir, 'operations');
const testsDir = path.join(srcDir, '__tests__');

[srcDir, outlineDir, contentDir, stylesDir, serializationDir, operationsDir, testsDir].forEach(dir => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

// ids.ts
fs.writeFileSync(path.join(srcDir, 'ids.ts'), `
export type ProjectId = string & { readonly _brand: 'ProjectId' };
export type ChapterId = string & { readonly _brand: 'ChapterId' };
export type SectionId = string & { readonly _brand: 'SectionId' };
export type BlockId = string & { readonly _brand: 'BlockId' };
export type StyleId = string & { readonly _brand: 'StyleId' };
export type AssetId = string & { readonly _brand: 'AssetId' };
export type FontId = string & { readonly _brand: 'FontId' };
export type NodeId = string & { readonly _brand: 'NodeId' };
export type RevisionNumber = number & { readonly _brand: 'RevisionNumber' };

export function generateId<T extends string>(): T {
    return crypto.randomUUID() as unknown as T;
}
`);

// units.ts
fs.writeFileSync(path.join(srcDir, 'units.ts'), `
export type Points = number & { readonly _brand: 'Points' };
export type Millimeters = number & { readonly _brand: 'Millimeters' };
export type Micrometers = number & { readonly _brand: 'Micrometers' };
export type Pixels = number & { readonly _brand: 'Pixels' };

export const Units = {
    mmToPoints(mm: Millimeters): Points {
        return (mm * 2.83465) as Points;
    },
    pointsToMm(pt: Points): Millimeters {
        return (pt / 2.83465) as Millimeters;
    },
    pt(val: number): Points {
        if (!Number.isFinite(val) || val < 0) throw new Error('Invalid Points');
        return val as Points;
    }
};
`);

// project-manifest.ts
fs.writeFileSync(path.join(srcDir, 'project-manifest.ts'), `
import { ProjectId, StyleId } from './ids';

export interface ProjectManifest {
    id: ProjectId;
    title: string;
    author: string;
    description: string;
    locale: string;
    schemaVersion: number;
    createdAt: number;
    updatedAt: number;
    styleSheetId?: StyleId;
    pageConfigurationId?: string;
    unknownFields?: Record<string, unknown>;
}

export function createProjectManifest(id: ProjectId, title: string, author: string): ProjectManifest {
    return {
        id, title, author, description: '', locale: 'ur', schemaVersion: 1,
        createdAt: Date.now(), updatedAt: Date.now()
    };
}
`);

// page-config.ts
fs.writeFileSync(path.join(srcDir, 'page-config.ts'), `
import { Points } from './units';

export interface PageConfiguration {
    trimWidth: Points;
    trimHeight: Points;
    marginTop: Points;
    marginBottom: Points;
    marginInner: Points;
    marginOuter: Points;
    bleed: Points;
    columns: number;
    gutterWidth: Points;
    headerHeight: Points;
    footerHeight: Points;
}
`);

// assets.ts
fs.writeFileSync(path.join(srcDir, 'assets.ts'), `
import { AssetId, FontId } from './ids';

export interface AssetEntry {
    id: AssetId | FontId;
    type: 'image' | 'font';
    filename: string;
    checksum: string;
    mimeType: string;
    dimensions?: { width: number; height: number };
    fileSize: number;
    licensingInfo?: string;
    embeddingPermission?: boolean;
}
`);

// page-furniture.ts
fs.writeFileSync(path.join(srcDir, 'page-furniture.ts'), `
export interface HeaderFooterTemplate {
    fields: {
        bookTitle?: string;
        chapterTitle?: string;
        sectionTitle?: string;
        author?: string;
        pageNumber?: string;
    };
}
`);

// recovery.ts
fs.writeFileSync(path.join(srcDir, 'recovery.ts'), `
export interface JournalEntry {
    id: string;
    timestamp: number;
    operationType: string;
    aggregateId: string;
    preState: unknown;
    postState: unknown;
}
`);

// outline/index.ts
fs.writeFileSync(path.join(outlineDir, 'index.ts'), `
import { NodeId } from '../ids';

export interface OutlineNode {
    id: NodeId;
    parentId?: NodeId;
    type: 'part' | 'chapter' | 'section' | 'frontMatter' | 'backMatter' | 'specialPage' | 'contentBlock';
    title: string;
    children: NodeId[];
    includeInExport: boolean;
    numberingOverride?: string;
}

export interface OutlineTree {
    rootId: NodeId;
    nodes: Record<string, OutlineNode>;
}

export function addChild(tree: OutlineTree, parentId: NodeId, child: OutlineNode): OutlineTree {
    return {
        ...tree,
        nodes: {
            ...tree.nodes,
            [parentId]: {
                ...tree.nodes[parentId as string],
                children: [...tree.nodes[parentId as string].children, child.id]
            },
            [child.id as string]: child
        }
    };
}
`);

// content/index.ts
fs.writeFileSync(path.join(contentDir, 'index.ts'), `
import { NodeId, BlockId, RevisionNumber, StyleId } from '../ids';

export interface AttributedSpan {
    start: number;
    end: number;
    attributes: {
        bold?: boolean;
        italic?: boolean;
        fontSize?: number;
        fontId?: string;
        color?: string;
        scriptHint?: string;
        footnoteRef?: string;
    };
}

export interface TextRun {
    text: string;
    spans: AttributedSpan[];
}

export type ContentBlock = 
    | { type: 'Paragraph'; id: BlockId; textRun: TextRun }
    | { type: 'Heading'; id: BlockId; textRun: TextRun; level: number }
    | { type: 'PageBreak'; id: BlockId };

export interface ContentDocument {
    id: string;
    nodeId: NodeId;
    revision: RevisionNumber;
    blocks: ContentBlock[];
}
`);

// styles/index.ts
fs.writeFileSync(path.join(stylesDir, 'index.ts'), `
import { StyleId } from '../ids';

export interface ParagraphStyle {
    fontFamily?: string;
    fontSize?: number;
    fontWeight?: string;
    fontStyle?: string;
    textColor?: string;
    backgroundColor?: string;
    alignment?: 'right' | 'left' | 'center' | 'justified';
    lineSpacing?: number;
    spaceBefore?: number;
    spaceAfter?: number;
    firstLineIndent?: number;
    direction?: 'rtl' | 'ltr';
}

export interface CharacterStyle {
    fontFamily?: string;
    fontSize?: number;
    fontWeight?: string;
    fontStyle?: string;
    textColor?: string;
    backgroundColor?: string;
    letterSpacing?: number;
    scriptHint?: string;
}

export interface StyleSheet {
    id: string;
    styles: Record<string, ParagraphStyle | CharacterStyle>;
}
`);

// serialization/index.ts
fs.writeFileSync(path.join(serializationDir, 'index.ts'), `
export function serialize<T>(data: T): string {
    return JSON.stringify(data);
}
export function deserialize<T>(data: string): T {
    return JSON.parse(data);
}
`);

// operations/index.ts
fs.writeFileSync(path.join(operationsDir, 'index.ts'), `
export interface Command {
    type: string;
}
`);

// __tests__/domain.test.ts
fs.writeFileSync(path.join(testsDir, 'domain.test.ts'), `
import { Units } from '../units';
import { generateId, ProjectId } from '../ids';

describe('Domain', () => {
    it('unit conversions work', () => {
        expect(Units.mmToPoints(10 as any)).toBeCloseTo(28.3465);
    });
    
    it('generates IDs', () => {
        const id = generateId<ProjectId>();
        expect(id).toBeDefined();
    });
});
`);

console.log('Domain scaffolding complete.');
