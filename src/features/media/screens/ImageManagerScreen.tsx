import React, { useState } from 'react';
import { View, Text, FlatList, Button, StyleSheet, Alert } from 'react-native';
import { AssetEntry } from '../../../domain/assets';
import { ImageService } from '../services/image-service';
import { ContentBlock } from '../../../domain/content';
import { Units } from '../../../domain/units';

interface ImageManagerScreenProps {
  projectAssets: AssetEntry[];
  contentBlocks: ContentBlock[];
  onImportImage: () => void;
  onDeleteImage: (assetId: string) => void;
  onSelectImage?: (assetId: string) => void;
}

export const ImageManagerScreen: React.FC<ImageManagerScreenProps> = ({
  projectAssets,
  contentBlocks,
  onImportImage,
  onDeleteImage,
  onSelectImage,
}) => {
  const [imageService] = useState(() => new ImageService());
  const images = projectAssets.filter((a) => a.type === 'image');

  const handleDelete = (assetId: string) => {
    const isOrphaned = imageService.isImageOrphaned(assetId, contentBlocks);
    if (!isOrphaned) {
      Alert.alert(
        'Image in Use',
        'This image is used in the manuscript. Are you sure you want to delete it?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete', style: 'destructive', onPress: () => onDeleteImage(assetId) },
        ],
      );
    } else {
      Alert.alert('Delete Image', 'Are you sure you want to delete this orphaned image?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => onDeleteImage(assetId) },
      ]);
    }
  };

  const renderItem = ({ item }: { item: AssetEntry }) => {
    const sizeInMB = (item.fileSize / (1024 * 1024)).toFixed(2);
    // Mock effective DPI warning calculation based on arbitrary 4x6 inch placement
    const widthPt = Units.pt(4 * 72);
    const heightPt = Units.pt(6 * 72);
    let warning = null;

    if (item.dimensions) {
      const dpi = imageService.calculateEffectiveDpi(
        item.dimensions.width,
        item.dimensions.height,
        widthPt,
        heightPt,
      );
      if (dpi > 0 && dpi < 300) {
        warning = `Low DPI (${Math.round(dpi)}) for 4x6 print.`;
      }
    }

    return (
      <View style={styles.imageCard}>
        <View style={styles.thumbnailPlaceholder}>
          <Text>Thumb</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.filename}>{item.filename}</Text>
          <Text>
            {item.dimensions?.width}x{item.dimensions?.height} px, {sizeInMB} MB
          </Text>
          {warning && <Text style={styles.warning}>{warning}</Text>}
        </View>
        <View style={styles.actions}>
          {onSelectImage && <Button title="Insert" onPress={() => onSelectImage(item.id)} />}
          <Button title="Delete" color="red" onPress={() => handleDelete(item.id)} />
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Image Manager</Text>
      <Button title="Import New Image" onPress={onImportImage} />
      <FlatList
        data={images}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  list: {
    paddingBottom: 24,
  },
  imageCard: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderColor: '#eee',
    alignItems: 'center',
  },
  thumbnailPlaceholder: {
    width: 60,
    height: 60,
    backgroundColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  filename: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  warning: {
    color: 'orange',
    fontSize: 12,
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
});
