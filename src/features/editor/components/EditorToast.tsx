import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface EditorToastProps {
  message: string | null;
  onDismiss: () => void;
}

// Renders a minimal toast message at the top of the screen
export const EditorToast = ({ message, onDismiss }: EditorToastProps) => {
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        onDismiss();
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [message, onDismiss]);

  if (!message) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      <Text style={styles.text}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 8,
    left: 20,
    right: 20,
    backgroundColor: '#163E2B',
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    zIndex: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'Noto Nastaliq Urdu',
    textAlign: 'center',
  },
});
