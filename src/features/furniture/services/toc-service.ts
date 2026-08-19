import { OutlineTree, flattenTree } from '../../../domain/outline';
import { PageScene } from '../../../domain/pagination/page-scene';

export interface TocEntry {
  title: string;
  pageNumber: number;
  level: number;
}

export class TocService {
  public generateTocEntries(
    outline: OutlineTree,
    pageScenes: PageScene[],
    nodeIdToPageNumber: Map<string, number>,
    maxLevel: number = 3
  ): TocEntry[] {
    const nodes = flattenTree(outline);
    const entries: TocEntry[] = [];

    const getLevel = (nodeId: string): number => {
      let level = 0;
      let curr = outline.nodes[nodeId];
      while (curr && curr.parentId) {
        level++;
        curr = outline.nodes[curr.parentId as string];
      }
      return level;
    };

    for (const node of nodes) {
      if (!node.includeInExport) continue;
      
      const level = getLevel(node.id as string);
      if (level > maxLevel) continue;

      const pageNum = nodeIdToPageNumber.get(node.id as string);
      if (pageNum !== undefined) {
        entries.push({
          title: node.title,
          pageNumber: pageNum,
          level
        });
      }
    }

    return entries;
  }
}
