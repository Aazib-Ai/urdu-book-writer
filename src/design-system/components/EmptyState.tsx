import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Button } from './Button';
import { tokens } from '../tokens';

export interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export const EmptyState = ({
  title,
  description,
  actionLabel,
  onAction,
  icon,
}: EmptyStateProps) => {
  return (
    <View style={styles.container} accessible accessibilityRole="summary">
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.description}>{description}</Text>
      {actionLabel && onAction && (
        <View style={styles.actionContainer}>
          <Button label={actionLabel} onPress={onAction} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: tokens.spacing[32],
    borderRadius: tokens.layout.radius.large,
  },
  iconContainer: {
    marginBottom: tokens.spacing[16],
  },
  title: {
    fontSize: tokens.typography.roles.heading2.fontSize,
    fontWeight: 'bold',
    color: tokens.colors.light.text,
    marginBottom: tokens.spacing[8],
    textAlign: 'center',
  },
  description: {
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.textSecondary,
    textAlign: 'center',
    marginBottom: tokens.spacing[24],
  },
  actionContainer: {
    marginTop: tokens.spacing[8],
  },
});
