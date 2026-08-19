import React, { useState } from 'react';
import { View, FlatList, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { OutlineNode } from '../../../domain/outline';
import { matchesSearchQuery } from '../../../domain/search/text-search';
import { TextField } from '../../../design-system/components/TextField';
import { tokens } from '../../../design-system/tokens';
import { useRTL } from '../../../localization/bidi';

interface OutlineSearchProps {
  nodes: OutlineNode[];
  onNodeSelect: (nodeId: string) => void;
  onCancel: () => void;
}

export const OutlineSearch = ({ nodes, onNodeSelect, onCancel }: OutlineSearchProps) => {
  const [query, setQuery] = useState('');
  const { isRTL } = useRTL();

  const results = query.trim()
    ? nodes.filter(
        (node) => matchesSearchQuery(node.title, query) && node.type !== 'contentBlock'
      )
    : [];

  const renderItem = ({ item }: { item: OutlineNode }) => (
    <TouchableOpacity
      style={styles.resultItem}
      onPress={() => onNodeSelect(item.id)}
      accessibilityRole="button"
      accessibilityLabel={`Go to ${item.title}`}
    >
      <Text style={[styles.resultTitle, { textAlign: isRTL ? 'right' : 'left' }]}>
        {item.title}
      </Text>
      <Text style={[styles.resultType, { textAlign: isRTL ? 'right' : 'left' }]}>
        {item.type}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TextField
          label="تلاش کریں" // "Search"
          value={query}
          onChangeText={setQuery}
          placeholder="عنوان سے تلاش کریں..." // "Search by title..."
          autoFocus
        />
        <TouchableOpacity onPress={onCancel} style={styles.cancelButton}>
          <Text style={styles.cancelText}>منسوخ کریں</Text> 
        </TouchableOpacity>
      </View>
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          query.trim() ? (
            <Text style={[styles.emptyText, { textAlign: isRTL ? 'right' : 'left' }]}>
              کوئی نتیجہ نہیں ملا
            </Text>
          ) : null
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: tokens.colors.light.background,
  },
  header: {
    padding: tokens.spacing[16],
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.light.border,
  },
  cancelButton: {
    alignSelf: 'flex-end',
    marginTop: tokens.spacing[8],
  },
  cancelText: {
    color: tokens.colors.light.primary,
    fontSize: tokens.typography.roles.body.fontSize,
  },
  resultItem: {
    padding: tokens.spacing[16],
    borderBottomWidth: 1,
    borderBottomColor: tokens.colors.light.border,
  },
  resultTitle: {
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.text,
    fontWeight: '500',
  },
  resultType: {
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.textSecondary,
    marginTop: tokens.spacing[4],
  },
  emptyText: {
    padding: tokens.spacing[24],
    color: tokens.colors.light.textSecondary,
    textAlign: 'center',
    fontSize: tokens.typography.roles.body.fontSize,
  },
});
