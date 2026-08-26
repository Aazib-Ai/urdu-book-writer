import React from 'react';
import { Text } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { tokens } from '../tokens';

export type IconFamily = 'ionicons' | 'material';

export interface IconProps {
  name: any;
  family?: IconFamily;
  size?: number;
  color?: string;
  accessibilityLabel?: string;
  style?: any;
}

export const Icon = ({
  name,
  family = 'ionicons',
  size = 24,
  color = tokens.colors.light.text,
  accessibilityLabel,
  style,
}: IconProps) => {
  const props = {
    name,
    size,
    color,
    style,
    accessible: !!accessibilityLabel,
    accessibilityLabel,
  };

  const renderFallback = () => (
    <Text
      style={[
        { color, fontSize: size, width: size, height: size, textAlign: 'center', lineHeight: size },
        style,
      ]}
      accessibilityLabel={accessibilityLabel}
    >
      ?
    </Text>
  );

  if (family === 'material') {
    // @ts-ignore
    if (MaterialCommunityIcons.glyphMap && !MaterialCommunityIcons.glyphMap[name]) {
      return renderFallback();
    }
    return <MaterialCommunityIcons {...props} />;
  }

  // @ts-ignore
  if (Ionicons.glyphMap && !Ionicons.glyphMap[name]) {
    return renderFallback();
  }
  return <Ionicons {...props} />;
};
