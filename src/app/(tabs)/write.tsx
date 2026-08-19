import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useProjects } from '../../features/projects/context/ProjectContext';
import { EditorScreen } from '../../features/editor/screens/EditorScreen';
import { ContentDocument } from '../../domain/content';
import { tokens } from '../../design-system/tokens';

export default function WriteTab() {
  const { activeProjectId, projectService } = useProjects();
  const { nodeId: paramNodeId } = useLocalSearchParams<{ nodeId?: string }>();
  const [targetNodeId, setTargetNodeId] = useState<string | null>(null);
  const [doc, setDoc] = useState<ContentDocument | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadContent = async () => {
      if (!activeProjectId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        let nId = paramNodeId;
        if (!nId) {
          const nodes = await projectService.outlineRepo.loadTree(activeProjectId);
          if (nodes.length > 0 && nodes[0]) {
            nId = nodes[0].id;
          }
        }
        if (nId) {
          setTargetNodeId(nId);
          const loadedDoc = await projectService.contentRepo.loadDocument(nId as any);
          if (isMounted) setDoc(loadedDoc);
        }
      } catch (err) {
        console.error('Failed to load document in WriteTab', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadContent();
    return () => {
      isMounted = false;
    };
  }, [activeProjectId, paramNodeId, projectService]);

  const handleSave = async (updatedDoc: ContentDocument) => {
    try {
      await projectService.contentRepo.saveDocument(updatedDoc);
    } catch (err) {
      console.error('Failed to save document in WriteTab', err);
    }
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

  if (!doc || !targetNodeId) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.text}>دستاویز نہیں ملی</Text>
      </View>
    );
  }

  return <EditorScreen nodeId={targetNodeId} initialDocument={doc} onSave={handleSave} />;
}

const styles = StyleSheet.create({
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  text: { fontSize: 18, color: tokens.colors.light.textSecondary },
});
