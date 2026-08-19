import React, { useEffect, useState } from 'react';
import { View, FlatList, StyleSheet, ActivityIndicator, Text } from 'react-native';
import { FontMetadata } from '../../../domain/fonts';
import { FontRegistryService } from '../services/font-registry-service';
import { FontPreviewCard } from './FontPreviewCard';

interface FontListScreenProps {
  registryService: FontRegistryService;
  onImportPress: () => void;
}

export const FontListScreen: React.FC<FontListScreenProps> = ({
  registryService,
  onImportPress,
}) => {
  const [fonts, setFonts] = useState<FontMetadata[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFonts = React.useCallback(async () => {
    setLoading(true);
    try {
      const allFonts = await registryService.listAllFonts();
      setFonts(allFonts);
    } catch (error) {
      console.error('Failed to load fonts', error);
    } finally {
      setLoading(false);
    }
  }, [registryService]);

  useEffect(() => {
    loadFonts();
  }, [loadFonts]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Registered Fonts</Text>
        <View onTouchEnd={onImportPress} style={styles.importButton}>
          <Text style={styles.importButtonText}>Import Font</Text>
        </View>
      </View>
      <FlatList
        data={fonts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <FontPreviewCard font={item} />}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F0F0',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333333',
  },
  importButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    minHeight: 48, // Minimum touch target 48dp
    justifyContent: 'center',
  },
  importButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  listContent: {
    padding: 16,
  },
});
