import React, { useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { FontImportService } from '../services/font-import-service';
import { FontMetadata } from '../../../domain/fonts';
import { FontPreviewCard } from './FontPreviewCard';

interface FontImportScreenProps {
  importService: FontImportService;
  onImportSuccess: (font: FontMetadata) => void;
  onCancel: () => void;
}

export const FontImportScreen: React.FC<FontImportScreenProps> = ({
  importService,
  onImportSuccess,
  onCancel,
}) => {
  const [loading, setLoading] = useState(false);
  const [importedFont, setImportedFont] = useState<FontMetadata | null>(null);

  const handleSelectFile = async () => {
    // In a real implementation, this would use react-native-document-picker
    // For demonstration purposes in this layer, we mock the URI and name
    const mockUri = 'content://com.android.providers.media.documents/document/font.ttf';
    const mockFileName = 'custom-font.ttf';

    setLoading(true);
    try {
      const result = await importService.importFont(mockUri, mockFileName);

      if (result.success) {
        setImportedFont(result.font);
      } else {
        const errorMessage = !result.error.valid ? result.error.error.message : 'Unknown error';
        Alert.alert('Import Failed', errorMessage);
      }
    } catch {
      Alert.alert('Error', 'An unexpected error occurred during import.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = () => {
    if (importedFont) {
      onImportSuccess(importedFont);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Import Custom Font</Text>

      {!importedFont && !loading && (
        <View style={styles.buttonContainer}>
          <View style={styles.button} onTouchEnd={handleSelectFile}>
            <Text style={styles.buttonText}>Select Font File (.ttf, .otf)</Text>
          </View>
        </View>
      )}

      {loading && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#0000ff" />
          <Text style={styles.loadingText}>Validating Font...</Text>
        </View>
      )}

      {importedFont && !loading && (
        <View style={styles.previewContainer}>
          <Text style={styles.successText}>Font Validated Successfully!</Text>
          <FontPreviewCard font={importedFont} />

          <View style={styles.actionButtons}>
            <View style={[styles.button, styles.cancelButton]} onTouchEnd={onCancel}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </View>
            <View style={[styles.button, styles.confirmButton]} onTouchEnd={handleConfirm}>
              <Text style={styles.buttonText}>Confirm Import</Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 24,
    color: '#333333',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: '#666666',
  },
  buttonContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    minHeight: 48,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  previewContainer: {
    flex: 1,
  },
  successText: {
    color: '#28A745',
    fontWeight: 'bold',
    marginBottom: 16,
    fontSize: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#E0E0E0',
    marginRight: 8,
  },
  cancelButtonText: {
    color: '#333333',
    fontWeight: 'bold',
    fontSize: 16,
  },
  confirmButton: {
    flex: 1,
    marginLeft: 8,
  },
});
