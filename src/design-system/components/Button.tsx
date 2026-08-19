import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { tokens } from '../tokens';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  loading?: boolean;
  accessibilityHint?: string;
  testID?: string;
}

export const Button = ({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  accessibilityHint,
  testID,
}: ButtonProps) => {
  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';

  const getBackgroundColor = () => {
    if (disabled) return tokens.colors.light.border;
    if (isPrimary) return tokens.colors.light.primary;
    if (isSecondary) return tokens.colors.light.surface;
    return 'transparent';
  };

  const getTextColor = () => {
    if (disabled) return tokens.colors.light.textSecondary;
    if (isPrimary) return tokens.colors.light.onPrimary;
    return tokens.colors.light.primary;
  };

  return (
    <TouchableOpacity
      testID={testID}
      onPress={onPress}
      disabled={disabled || loading}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled, busy: loading }}
      style={[styles.container, { backgroundColor: getBackgroundColor() }]}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <Text style={[styles.text, { color: getTextColor() }]}>{label}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    minHeight: tokens.layout.touchTarget.min,
    minWidth: tokens.layout.touchTarget.min,
    paddingHorizontal: tokens.spacing[24],
    paddingVertical: tokens.spacing[12],
    borderRadius: tokens.layout.radius.medium,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  text: {
    fontSize: tokens.typography.roles.label.fontSize,
    lineHeight: tokens.typography.roles.label.lineHeight,
    fontWeight: tokens.typography.roles.label.fontWeight as '500',
  },
});
