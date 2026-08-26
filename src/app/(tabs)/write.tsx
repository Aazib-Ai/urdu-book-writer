import React, { useEffect, useState, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useProjects } from '../../features/projects/context/ProjectContext';
import { EditorScreen } from '../../features/editor/screens/EditorScreen';
import { ContentDocument } from '../../domain/content';
import { EmptyState } from '../../design-system/components/EmptyState';
import { OutlineNode, buildTree, addChild, flattenTree } from '../../domain/outline';
import { NodeId, ProjectId, generateId } from '../../domain/ids';

export default function WriteTab() {
  const { projects, activeProjectId, setActiveProjectId, projectService } = useProjects();
  const { nodeId: paramNodeId, blockId: paramBlockId, offset: paramOffset } = useLocalSearchParams<{
    nodeId?: string;
    blockId?: string;
    offset?: string;
  }>();
  const router = useRouter();
  const [targetNodeId, setTargetNodeId] = useState<string | null>(null);
  const [outlineNodes, setOutlineNodes] = useState<OutlineNode[]>([]);
  const [doc, setDoc] = useState<ContentDocument | null>(null);
  const [chapterName, setChapterName] = useState<string>('پہلا باب');
  const [loading, setLoading] = useState(true);

  const effectiveProjectId = activeProjectId || (projects.length > 0 ? projects[0]?.id : null);
  const activeProject = projects.find((p) => p.id === effectiveProjectId);

  const outlineNodesRef = useRef<OutlineNode[]>([]);
  outlineNodesRef.current = outlineNodes;

  const loadDocumentForNode = useCallback(
    async (nId: string, currentNodes?: OutlineNode[]) => {
      setLoading(true);
      try {
        setTargetNodeId(nId);
        let loadedDoc = await projectService.contentRepo.loadDocument(nId as any);
        if (!loadedDoc) {
          loadedDoc = {
            id: generateId() as any,
            nodeId: nId as any,
            revision: 1 as any,
            blocks: [
              {
                type: 'Paragraph',
                id: generateId() as any,
                textRun: {
                  text: '',
                  spans: [],
                },
              },
            ],
          };
        }

        const nodesToSearch = currentNodes || outlineNodesRef.current;
        let cName = 'پہلا باب';
        const traverse = (nodes: OutlineNode[]): boolean => {
          for (const n of nodes) {
            if (n.id === nId) {
              cName = n.title;
              return true;
            }
            if (n.children && n.children.length > 0) {
              const children = nodesToSearch.filter((child) => n.children.includes(child.id));
              if (traverse(children)) return true;
            }
          }
          return false;
        };
        traverse(nodesToSearch);
        setChapterName(cName);
        setDoc(loadedDoc);
      } catch (err) {
        console.error('Failed to load document for node in WriteTab', err);
      } finally {
        setLoading(false);
      }
    },
    [projectService],
  );

  useEffect(() => {
    let isMounted = true;
    const loadContent = async () => {
      if (!effectiveProjectId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        let nodes = await projectService.outlineRepo.loadTree(effectiveProjectId);
        if (!isMounted) return;

        let nId = paramNodeId;
        if (!nodes || nodes.length === 0) {
          const rootId = generateId<NodeId>();
          const defaultNode: OutlineNode = {
            id: rootId,
            title: 'پہلا باب',
            type: 'chapter',
            children: [],
            includeInExport: true,
          };
          await projectService.outlineRepo.saveTree(effectiveProjectId, [defaultNode]);
          nodes = [defaultNode];
          nId = rootId;
        } else if (!nId && nodes[0]) {
          nId = nodes[0].id;
        }

        setOutlineNodes(nodes);
        if (nId) {
          await loadDocumentForNode(nId, nodes);
        }
      } catch (err) {
        console.error('Failed to load outline in WriteTab', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadContent();
    return () => {
      isMounted = false;
    };
  }, [effectiveProjectId, paramNodeId, projectService]);

  const handleSelectChapter = async (nodeId: string) => {
    await loadDocumentForNode(nodeId);
  };

  const handleSelectProject = (projId: string) => {
    setActiveProjectId(projId as ProjectId);
  };

  const handleCreateChapter = async (title: string, parentId?: string) => {
    if (!effectiveProjectId) return;
    try {
      const currentNodes = await projectService.outlineRepo.loadTree(effectiveProjectId);
      const tree = buildTree(currentNodes);
      const targetParent = (parentId || tree.rootId) as NodeId;
      const newId = generateId<NodeId>();
      const newNode: OutlineNode = {
        id: newId,
        type: 'chapter',
        title,
        children: [],
        includeInExport: true,
      };

      const updatedTree = addChild(tree, targetParent, newNode);
      const flattened = flattenTree(updatedTree);
      await projectService.outlineRepo.saveTree(effectiveProjectId, flattened);
      setOutlineNodes(flattened);

      // Immediately switch to the new chapter
      await loadDocumentForNode(newId, flattened);
    } catch (err) {
      console.error('Failed to create chapter in WriteTab', err);
    }
  };

  const handlePromoteHeading = async (headingText: string) => {
    await handleCreateChapter(headingText);
  };

  const handleSave = async (updatedDoc: ContentDocument) => {
    try {
      const existing = await projectService.contentRepo.loadDocument(updatedDoc.nodeId);
      const nextRev = existing
        ? Math.max(
            ((existing.revision as number) || 0) + 1,
            ((updatedDoc.revision as number) || 0) + 1,
          )
        : Math.max(1, (updatedDoc.revision as number) || 1);
      const docToSave: ContentDocument = {
        ...updatedDoc,
        revision: nextRev as any,
      };
      await projectService.contentRepo.saveDocument(docToSave);
    } catch (err) {
      console.error('Failed to save document in WriteTab', err);
    }
  };

  if (!effectiveProjectId) {
    return (
      <View style={styles.centerContainer}>
        <EmptyState
          title="کوئی کتاب موجود نہیں"
          description="تحریر شروع کرنے کے لیے پہلے کتب خانہ سے نئی کتاب بنائیں۔"
          actionLabel="کتب خانہ پر جائیں"
          onAction={() => router.push('/')}
        />
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#163E2B" />
      </View>
    );
  }

  if (!doc || !targetNodeId) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.text}>دستاویز تیار کی جا رہی ہے...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <EditorScreen
        nodeId={targetNodeId}
        initialDocument={doc}
        onSave={handleSave}
        chapterTitle={chapterName}
        bookTitle={activeProject?.title}
        projects={projects}
        activeProjectId={effectiveProjectId}
        onSelectProject={handleSelectProject}
        onCreateNewProject={() => router.push('/')}
        outlineNodes={outlineNodes}
        onSelectChapter={handleSelectChapter}
        onCreateChapter={handleCreateChapter}
        onPromoteHeadingToOutline={handlePromoteHeading}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EDF1E8',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EDF1E8',
    padding: 20,
  },
  text: {
    fontSize: 16,
    color: '#5D6D65',
    fontFamily: 'Noto Nastaliq Urdu',
  },
});
