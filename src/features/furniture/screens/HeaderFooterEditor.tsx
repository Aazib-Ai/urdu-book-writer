import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { HeaderFooterTemplate } from '../../../domain/page-furniture';

interface HeaderFooterEditorProps {
  initialTemplate?: HeaderFooterTemplate;
  onSave: (template: HeaderFooterTemplate) => void;
  onCancel: () => void;
}

export const HeaderFooterEditor: React.FC<HeaderFooterEditorProps> = ({
  initialTemplate,
  onSave,
  onCancel,
}) => {
  const [template, setTemplate] = useState<HeaderFooterTemplate>(initialTemplate || { fields: {} });

  // Simplified UI for MVP
  const setField = (key: keyof HeaderFooterTemplate['fields'], value: string) => {
    setTemplate({
      ...template,
      fields: {
        ...template.fields,
        [key]: value,
      },
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Header/Footer Editor</Text>

      <ScrollView style={styles.scroll}>
        <View style={styles.section}>
          <Text style={styles.label}>Book Title Format (e.g. {`{bookTitle}`})</Text>
          <TouchableOpacity
            onPress={() => setField('bookTitle', '{bookTitle}')}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Insert Book Title</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Chapter Title Format</Text>
          <TouchableOpacity
            onPress={() => setField('chapterTitle', '{chapterTitle}')}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Insert Chapter Title</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.label}>Page Number Format</Text>
          <TouchableOpacity
            onPress={() => setField('pageNumber', '{pageNumber}')}
            style={styles.button}
          >
            <Text style={styles.buttonText}>Insert Page Number</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.preview}>
          <Text style={styles.previewText}>
            Preview Header (Verso): {template.fields.chapterTitle}
          </Text>
          <Text style={styles.previewText}>
            Preview Header (Recto): {template.fields.bookTitle}
          </Text>
          <Text style={styles.previewText}>Preview Footer: {template.fields.pageNumber}</Text>
        </View>
      </ScrollView>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
          <Text style={styles.cancelText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saveBtn} onPress={() => onSave(template)}>
          <Text style={styles.saveText}>Save</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  scroll: {
    flex: 1,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
  },
  button: {
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    minHeight: 48,
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 16,
    color: '#333',
  },
  preview: {
    marginTop: 32,
    padding: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#eee',
  },
  previewText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 16,
  },
  cancelBtn: {
    padding: 12,
    marginRight: 12,
    minHeight: 48,
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: 16,
    color: '#666',
  },
  saveBtn: {
    backgroundColor: '#0066cc',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    minHeight: 48,
    justifyContent: 'center',
  },
  saveText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
});
