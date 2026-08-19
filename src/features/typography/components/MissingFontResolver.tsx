import React from 'react';
import { View, Text, StyleSheet, Modal, FlatList } from 'react-native';
import { FontId } from '../../../domain/ids';

interface MissingFontResolverProps {
  visible: boolean;
  missingFonts: FontId[];
  onLocate: (fontId: FontId) => void;
  onReplace: (fontId: FontId) => void;
  onCancel: () => void;
}

export const MissingFontResolver: React.FC<MissingFontResolverProps> = ({
  visible,
  missingFonts,
  onLocate,
  onReplace,
  onCancel,
}) => {
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          <Text style={styles.title}>Missing Fonts Detected</Text>
          <Text style={styles.message}>
            The following fonts are used in this project but are not installed. Please locate the
            font files or replace them with installed fonts.
          </Text>

          <FlatList
            data={missingFonts}
            keyExtractor={(item) => item}
            renderItem={({ item }) => (
              <View style={styles.fontRow}>
                <Text style={styles.fontId}>{item}</Text>
                <View style={styles.actions}>
                  <View style={[styles.button, styles.actionBtn]} onTouchEnd={() => onLocate(item)}>
                    <Text style={styles.btnText}>Locate</Text>
                  </View>
                  <View
                    style={[styles.button, styles.actionBtn]}
                    onTouchEnd={() => onReplace(item)}
                  >
                    <Text style={styles.btnText}>Replace</Text>
                  </View>
                </View>
              </View>
            )}
            style={styles.list}
          />

          <View style={styles.footer}>
            <View style={[styles.button, styles.cancelBtn]} onTouchEnd={onCancel}>
              <Text style={styles.btnText}>Cancel</Text>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  dialog: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 24,
    width: '100%',
    maxHeight: '80%',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333333',
  },
  message: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 16,
  },
  list: {
    maxHeight: 300,
  },
  fontRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  fontId: {
    flex: 1,
    fontSize: 14,
    color: '#333333',
  },
  actions: {
    flexDirection: 'row',
  },
  button: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 4,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 48,
  },
  actionBtn: {
    backgroundColor: '#007AFF',
    marginLeft: 8,
  },
  cancelBtn: {
    backgroundColor: '#6c757d',
    width: '100%',
    marginTop: 16,
  },
  btnText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  footer: {
    marginTop: 16,
  },
});
