import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { useProjects } from '../../features/projects/context/ProjectContext';
import { EditorScreen } from '../../features/editor/screens/EditorScreen';
import { ContentDocument } from '../../domain/content';
import { EmptyState } from '../../design-system/components/EmptyState';
import { NodeId, ProjectId, generateId } from '../../domain/ids';

export default function WriteTab() {
  const { projects, activeProjectId, setActiveProjectId, projectService } = useProjects();
  const router = useRouter();
  const [doc, setDoc] = useState<ContentDocument | null>(null);
  const [loading, setLoading] = useState(true);

  const effectiveProjectId = activeProjectId || (projects.length > 0 ? projects[0]?.id : null);
  const activeProject = projects.find((p) => p.id === effectiveProjectId);

  useEffect(() => {
    let isMounted = true;
    const loadContent = async () => {
      if (!effectiveProjectId) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        let loadedDoc = await projectService.contentRepo.loadDocument(effectiveProjectId as unknown as NodeId);
        if (!isMounted) return;

        if (!loadedDoc) {
          loadedDoc = {
            id: generateId(),
            nodeId: effectiveProjectId as unknown as NodeId,
            revision: 1 as any,
            blocks: [
              {
                type: 'Heading',
                id: generateId() as any,
                level: 1,
                textRun: {
                  text: 'پہلا باب',
                  spans: [],
                },
              },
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
          await projectService.contentRepo.saveDocument(loadedDoc);
        }

        setDoc(loadedDoc);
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
  }, [effectiveProjectId, projectService]);

  const handleSelectProject = (projId: string) => {
    setActiveProjectId(projId as ProjectId);
  };

  const handleSave = useCallback(
    async (updatedDoc: ContentDocument) => {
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
    },
    [projectService],
  );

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

  if (!doc) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.text}>دستاویز تیار کی جا رہی ہے...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <EditorScreen
        nodeId={effectiveProjectId}
        initialDocument={doc}
        onSave={handleSave}
        chapterTitle={activeProject?.title || 'کتاب'}
        bookTitle={activeProject?.title}
        projects={projects}
        activeProjectId={effectiveProjectId}
        onSelectProject={handleSelectProject}
        onCreateNewProject={() => router.push('/')}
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

