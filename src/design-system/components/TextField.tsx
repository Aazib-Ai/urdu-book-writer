import React from 'react';
import { View, TextInput, Text, StyleSheet, TextInputProps } from 'react-native';
import { tokens } from '../tokens';
import { useRTL } from '../../localization/bidi';

export interface TextFieldProps extends Omit<TextInputProps, 'onChangeText'> {
  label?: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string;
  helperText?: string;
}

export const TextField = ({
  label,
  value,
  onChangeText,
  error,
  helperText,
  placeholderTextColor,
  ...rest
}: TextFieldProps) => {
  const { isRTL } = useRTL();

  return (
    <View style={styles.container}>
      {Boolean(label) && (
        <Text style={[styles.label, { textAlign: isRTL ? 'right' : 'left' }]}>{label}</Text>
      )}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={placeholderTextColor ?? tokens.colors.light.textSecondary}
        spellCheck={false}
        autoCorrect={false}
        autoCapitalize="none"
        {...rest}
        style={[
          styles.input,
          {
            textAlign: isRTL ? 'right' : 'left',
            writingDirection: isRTL ? 'rtl' : 'ltr',
            fontFamily: 'Noto Nastaliq Urdu',
          },
          error ? styles.inputError : null,
          rest.style,
        ]}
        accessibilityLabel={label || rest.placeholder}
        accessibilityHint={error || helperText}
      />
      {(error || helperText) && (
        <Text
          accessibilityLiveRegion="polite"
          style={[
            styles.helperText,
            error ? styles.errorText : null,
            { textAlign: isRTL ? 'right' : 'left' },
          ]}
        >
          {error || helperText}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: tokens.spacing[16],
  },
  label: {
    fontSize: tokens.typography.roles.label.fontSize,
    color: tokens.colors.light.text,
    marginBottom: tokens.spacing[8],
    fontWeight: '600',
  },
  input: {
    minHeight: tokens.layout.touchTarget.min,
    borderWidth: 1,
    borderColor: tokens.colors.light.border,
    borderRadius: tokens.layout.radius.large,
    paddingHorizontal: tokens.spacing[16],
    paddingVertical: tokens.spacing[8],
    fontSize: tokens.typography.roles.body.fontSize,
    color: tokens.colors.light.text,
    backgroundColor: tokens.colors.light.surface,
    fontFamily: 'Noto Nastaliq Urdu',
  },
  inputError: {
    borderColor: tokens.colors.light.error,
    borderWidth: 2,
  },
  helperText: {
    marginTop: tokens.spacing[4],
    fontSize: tokens.typography.roles.caption.fontSize,
    color: tokens.colors.light.textSecondary,
  },
  errorText: {
    color: tokens.colors.light.error,
  },
});
