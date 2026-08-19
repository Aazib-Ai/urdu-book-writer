import React, { useState, useRef } from 'react';
import { View, Text, Button, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { ExportService } from '../services/export-service';
import { PageScene } from '../../../domain/pagination/page-scene';
import { PdfExportOptions } from '../services/pdf-serializer';

interface Props {
  scenes: PageScene[];
  onCancel: () => void;
  onSuccess: (uri: string) => void;
}

export const ExportScreen: React.FC<Props> = ({ scenes, onCancel, onSuccess }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleExport = async (quality: 'press' | 'digital') => {
    setIsExporting(true);
    abortControllerRef.current = new AbortController();
    
    const options: PdfExportOptions = {
      quality,
      colorSpace: quality === 'press' ? 'cmyk' : 'rgb',
      includeBleed: quality === 'press',
      includeTrimMarks: quality === 'press',
    };
    
    const service = new ExportService();
    
    try {
      const uri = await service.exportToPdf(
        scenes,
        options,
        (prog) => {
          setProgress(prog.progress);
          setMessage(prog.message || '');
        },
        abortControllerRef.current.signal
      );
      
      onSuccess(uri);
    } catch (e: unknown) {
      const errorMsg = e instanceof Error ? e.message : 'Unknown error';
      if (errorMsg !== 'Export cancelled') {
        Alert.alert('Export Failed', errorMsg);
      }
    } finally {
      setIsExporting(false);
      abortControllerRef.current = null;
    }
  };

  const cancelExport = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    onCancel();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Export PDF</Text>
      
      {isExporting ? (
        <View style={styles.progressContainer}>
          <ActivityIndicator size="large" />
          <Text>{message}</Text>
          <Text>{Math.round(progress * 100)}%</Text>
          <Button title="Cancel" onPress={cancelExport} color="red" />
        </View>
      ) : (
        <View style={styles.optionsContainer}>
          <Text>Select Output Profile:</Text>
          <View style={styles.buttonRow}>
            <Button title="Press Ready (CMYK, Bleeds)" onPress={() => handleExport('press')} />
          </View>
          <View style={styles.buttonRow}>
            <Button title="Digital Sharing (RGB)" onPress={() => handleExport('digital')} />
          </View>
          <Button title="Back" onPress={onCancel} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 24, textAlign: 'center' },
  progressContainer: { alignItems: 'center', gap: 16 },
  optionsContainer: { gap: 16 },
  buttonRow: { marginVertical: 8 }
});
