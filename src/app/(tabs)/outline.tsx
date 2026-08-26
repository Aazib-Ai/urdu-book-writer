import React, { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useProjects } from '../../features/projects/context/ProjectContext';
import { OutlineScreen } from '../../features/outline/screens/OutlineScreen';
import { OutlineNode } from '../../domain/outline';
import { extractHeadingsFromDocument, DocumentHeading } from '../../domain/content';
import { useRouter } from 'expo-router';
import { EmptyState } from '../../design-system/components/EmptyState';

export default function OutlineTab() {
  const { projects, activeProjectId, projectService } = useProjects();
  const router = useRouter();

  const [nodes, setNodes] = useState<OutlineNode[]>([]);
  const [wordCounts, setWordCounts] = useState<Record<string, number>>({});
  const [nodeHeadings, setNodeHeadings] = useState<Record<string, DocumentHeading[]>>({});
  const [loading, setLoading] = useState(true);

  const effectiveProjectId = activeProjectId || (projects.length > 0 ? projects[0]?.id : null);
  const activeProject = projects.find((p) => p.id === effectiveProjectId);

  useFocusEffect(
    useCallback(() => {
      let isMounted = true;
      const loadData = async () => {
        if (!effectiveProjectId) {
          setLoading(false);
          return;
        }
        setLoading(true);
        try {
          if (projectService.outlineRepo) {
            const loadedNodes = await projectService.outlineRepo.loadTree(effectiveProjectId);
            if (!isMounted) return;
            setNodes(loadedNodes);

            if (projectService.contentRepo) {
              const counts: Record<string, number> = {};
              const headingsMap: Record<string, DocumentHeading[]> = {};
              for (const node of loadedNodes) {
                const doc = await projectService.contentRepo.loadDocument(node.id);
                if (doc) {
                  const wc = doc.blocks.reduce((acc, block) => {
                    if ('textRun' in block && block.textRun) {
                      return acc + block.textRun.text.split(/\s+/).filter((w) => w.length > 0).length;
                    }
                    return acc;
                  }, 0);
                  counts[node.id] = wc;
                  headingsMap[node.id] = extractHeadingsFromDocument(doc);
                } else {
                  counts[node.id] = 0;
                  headingsMap[node.id] = [];
                }
              }
              if (isMounted) {
                setWordCounts(counts);
                setNodeHeadings(headingsMap);
              }
            }
          }
        } catch (err) {
          console.error('Failed to load outline data', err);
        } finally {
          if (isMounted) setLoading(false);
        }
      };

      loadData();
      return () => {
        isMounted = false;
      };
    }, [effectiveProjectId, projectService])
  );

  const handleSave = async (newNodes: OutlineNode[]) => {
    if (!effectiveProjectId) return;
    try {
      if (projectService.outlineRepo) {
        await projectService.outlineRepo.saveTree(effectiveProjectId, newNodes);
      }
    } catch (err) {
      console.error('Failed to save outline', err);
    }
  };

  const handleNavigate = (nodeId: string, blockId?: string, offset?: number) => {
    router.push({
      pathname: '/write',
      params: {
        nodeId,
        ...(blockId ? { blockId } : {}),
        ...(offset !== undefined ? { offset: String(offset) } : {}),
      },
    });
  };

  if (!effectiveProjectId) {
    return (
      <View style={styles.centerContainer}>
        <EmptyState
          title="کوئی کتاب موجود نہیں"
          description="خاکہ دیکھنے کے لیے پہلے کتب خانہ سے کتاب بنائیں۔"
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

  return (
    <OutlineScreen
      initialNodes={nodes}
      onSave={handleSave}
      onNavigateToNode={handleNavigate}
      bookTitle={activeProject?.title}
      bookAuthor={activeProject?.author}
      wordCounts={wordCounts}
      nodeHeadings={nodeHeadings}
    />
  );
}

const styles = StyleSheet.create({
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
