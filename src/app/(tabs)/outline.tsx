import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useProjects } from '../../features/projects/context/ProjectContext';
import { OutlineScreen } from '../../features/outline/screens/OutlineScreen';
import { OutlineNode } from '../../domain/outline';
import { useRouter } from 'expo-router';
import { tokens } from '../../design-system/tokens';

export default function OutlineTab() {
  const { activeProjectId, projectService } = useProjects();
  const router = useRouter();
  
  const [nodes, setNodes] = useState<OutlineNode[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadOutline = async () => {
      if (!activeProjectId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        // We use type assertion to bypass any if property is missing but we know the service implementation has outlineRepo.
        const service = projectService as unknown as { outlineRepo?: { loadTree: (id: string) => Promise<OutlineNode[]> } }; 
        if (service.outlineRepo) {
          const loadedNodes = await service.outlineRepo.loadTree(activeProjectId as string);
          if (isMounted) setNodes(loadedNodes);
        }
      } catch (err) {
        console.error('Failed to load outline', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    
    loadOutline();
    return () => { isMounted = false; };
  }, [activeProjectId, projectService]);

  const handleSave = async (newNodes: OutlineNode[]) => {
    if (!activeProjectId) return;
    try {
      const service = projectService as unknown as { outlineRepo?: { saveTree: (id: string, nodes: OutlineNode[]) => Promise<void> } }; 
      if (service.outlineRepo) {
        await service.outlineRepo.saveTree(activeProjectId as string, newNodes);
      }
    } catch (err) {
      console.error('Failed to save outline', err);
    }
  };

  const handleNavigate = (nodeId: string) => {
    router.push({
      pathname: '/write',
      params: { nodeId }
    });
  };

  if (!activeProjectId) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.text}>کوئی پروجیکٹ منتخب نہیں کیا گیا</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color={tokens.colors.light.primary} />
      </View>
    );
  }

  if (nodes.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.text}>Outline is empty.</Text>
      </View>
    );
  }

  return (
    <OutlineScreen 
      initialNodes={nodes}
      onSave={handleSave}
      onNavigateToNode={handleNavigate}
    />
  );
}

const styles = StyleSheet.create({
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  text: { fontSize: 18, color: tokens.colors.light.textSecondary },
});
