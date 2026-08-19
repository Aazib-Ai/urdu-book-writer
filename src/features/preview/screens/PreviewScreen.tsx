import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PageScene } from '../../../domain/pagination/page-scene';
import { PageRenderer } from '../components/PageRenderer';

export const PreviewScreen: React.FC = () => {
  // Mock pages for now, ideally fetched from PaginationService
  const mockPages: PageScene[] = [
    {
      pageNumber: 1,
      logicalPageNumber: 1,
      side: 'recto',
      trimBox: { x: 0 as any, y: 0 as any, width: 400 as any, height: 600 as any },
      bleedBox: { x: -10 as any, y: -10 as any, width: 420 as any, height: 620 as any },
      contentArea: { x: 40 as any, y: 40 as any, width: 320 as any, height: 520 as any },
      elements: [
        { type: 'TextRun', x: 50 as any, y: 50 as any, text: 'This is a test page', fontFamily: 'Arial', fontSize: 16 as any, direction: 'ltr' },
      ],
    },
    {
      pageNumber: 2,
      logicalPageNumber: 2,
      side: 'verso',
      trimBox: { x: 0 as any, y: 0 as any, width: 400 as any, height: 600 as any },
      bleedBox: { x: -10 as any, y: -10 as any, width: 420 as any, height: 620 as any },
      contentArea: { x: 40 as any, y: 40 as any, width: 320 as any, height: 520 as any },
      elements: [
        { type: 'TextRun', x: 50 as any, y: 50 as any, text: 'This is page 2', fontFamily: 'Arial', fontSize: 16 as any, direction: 'ltr' },
      ],
    }
  ];

  const [scale, setScale] = useState(1);
  const [showGuides, setShowGuides] = useState(false);
  const [isSpreadView, setIsSpreadView] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);

  const pages = mockPages; // from service

  const zoomIn = () => setScale(s => Math.min(s + 0.25, 3));
  const zoomOut = () => setScale(s => Math.max(s - 0.25, 0.25));
  const resetZoom = () => setScale(1);

  const totalPages = pages.length;

  const renderPages = () => {
    if (pages.length === 0) {
      return <Text>No pages to display</Text>;
    }

    if (isSpreadView) {
      // RTL spread logic: Verso (left logic) on right, Recto (right logic) on left
      const verso = pages[currentPage];
      const recto = pages[currentPage + 1];
      
      return (
        <View style={styles.spreadContainer}>
           {recto ? <PageRenderer page={recto as PageScene} scale={scale} showGuides={showGuides} /> : null}
           {verso ? <PageRenderer page={verso as PageScene} scale={scale} showGuides={showGuides} /> : null}
        </View>
      );
    }

    const currentPageScene = pages[currentPage];
    if (!currentPageScene) return null;
    return <PageRenderer page={currentPageScene} scale={scale} showGuides={showGuides} />;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.toolbar}>
        <TouchableOpacity onPress={zoomOut} style={styles.button}><Text>-</Text></TouchableOpacity>
        <TouchableOpacity onPress={resetZoom} style={styles.button}><Text>{Math.round(scale * 100)}%</Text></TouchableOpacity>
        <TouchableOpacity onPress={zoomIn} style={styles.button}><Text>+</Text></TouchableOpacity>

        <View style={styles.toggleContainer}>
          <Text style={styles.label}>Guides</Text>
          <Switch value={showGuides} onValueChange={setShowGuides} />
        </View>

        <View style={styles.toggleContainer}>
          <Text style={styles.label}>Spread</Text>
          <Switch value={isSpreadView} onValueChange={setIsSpreadView} />
        </View>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        maximumZoomScale={3}
        minimumZoomScale={0.5}
      >
        {renderPages()}
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity 
          disabled={currentPage === 0} 
          onPress={() => setCurrentPage(c => Math.max(0, isSpreadView ? c - 2 : c - 1))}
          style={styles.button}
        >
          <Text>Prev</Text>
        </TouchableOpacity>
        <Text>Page {currentPage + 1} of {totalPages}</Text>
        <TouchableOpacity 
          disabled={isSpreadView ? currentPage >= totalPages - 2 : currentPage >= totalPages - 1} 
          onPress={() => setCurrentPage(c => Math.min(totalPages - 1, isSpreadView ? c + 2 : c + 1))}
          style={styles.button}
        >
          <Text>Next</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  toolbar: {
    flexDirection: 'row',
    padding: 8,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  button: {
    padding: 8,
    marginHorizontal: 4,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
  },
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 16,
  },
  label: {
    marginRight: 8,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  spreadContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomBar: {
    flexDirection: 'row',
    padding: 16,
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#ccc',
  },
});
