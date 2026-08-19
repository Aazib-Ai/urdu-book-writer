import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { OutlineNode } from '../../../domain/outline';
import { tokens } from '../../../design-system/tokens';
import { useRTL } from '../../../localization/bidi';

interface ReorderModeProps {
  node: OutlineNode;
  onMoveUp: (nodeId: string) => void;
  onMoveDown: (nodeId: string) => void;
  onIndent: (nodeId: string) => void;
  onOutdent: (nodeId: string) => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
  canIndent: boolean;
  canOutdent: boolean;
}

export const ReorderMode = ({
  node,
  onMoveUp,
  onMoveDown,
  onIndent,
  onOutdent,
  canMoveUp,
  canMoveDown,
  canIndent,
  canOutdent,
}: ReorderModeProps) => {
  const { isRTL } = useRTL();

  return (
    <View style={[styles.container, { flexDirection: isRTL ? 'row-reverse' : 'row' }]}>
      <TouchableOpacity
        style={[styles.button, !canMoveUp && styles.disabled]}
        disabled={!canMoveUp}
        onPress={() => onMoveUp(node.id)}
        accessibilityLabel="Move up"
      >
        <Text style={styles.icon}>↑</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.button, !canMoveDown && styles.disabled]}
        disabled={!canMoveDown}
        onPress={() => onMoveDown(node.id)}
        accessibilityLabel="Move down"
      >
        <Text style={styles.icon}>↓</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.button, !canIndent && styles.disabled]}
        disabled={!canIndent}
        onPress={() => onIndent(node.id)}
        accessibilityLabel="Indent"
      >
        <Text style={styles.icon}>{isRTL ? '←' : '→'}</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.button, !canOutdent && styles.disabled]}
        disabled={!canOutdent}
        onPress={() => onOutdent(node.id)}
        accessibilityLabel="Outdent"
      >
        <Text style={styles.icon}>{isRTL ? '→' : '←'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: tokens.spacing[8],
  },
  button: {
    padding: tokens.spacing[12],
    minWidth: tokens.layout.touchTarget.min,
    minHeight: tokens.layout.touchTarget.min,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: tokens.colors.light.surface,
    borderRadius: tokens.layout.radius.small,
    marginHorizontal: tokens.spacing[4],
  },
  disabled: {
    opacity: 0.5,
  },
  icon: {
    fontSize: 20,
    color: tokens.colors.light.primary,
  },
});
