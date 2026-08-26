import React from 'react';
import { View, StyleSheet } from 'react-native';
import { PageBorderStyle, generateBorderVectors } from '../../../domain/pagination/page-borders';
import { BoundingBox } from '../../../domain/pagination/page-scene';

export interface PageBorderRendererProps {
  style: PageBorderStyle;
  trimBox: BoundingBox;
  scale: number;
  color?: string;
}

export const PageBorderRenderer: React.FC<PageBorderRendererProps> = ({
  style,
  trimBox,
  scale,
  color = '#000',
}) => {
  if (style === 'none') return null;

  const vectors = generateBorderVectors(style, trimBox, color);
  const scaledValue = (val: number) => val * scale;

  return (
    <View style={StyleSheet.absoluteFill}>
      {vectors.lines.map((line, index) => {
        const x = Math.min(line.x1, line.x2);
        const y = Math.min(line.y1, line.y2);
        const w = Math.max(Math.abs(line.x2 - line.x1), line.width);
        const h = Math.max(Math.abs(line.y2 - line.y1), line.width);

        return (
          <View
            key={`line-${index}`}
            style={{
              position: 'absolute',
              left: scaledValue(x),
              top: scaledValue(y),
              width: scaledValue(w),
              height: scaledValue(h),
              backgroundColor: line.color || color,
            }}
          />
        );
      })}
      {vectors.shapes.map((shape, index) => {
        const cx = scaledValue(shape.cx);
        const cy = scaledValue(shape.cy);
        const r = scaledValue(shape.radius);

        if (shape.type === 'circle') {
          return (
            <View
              key={`shape-${index}`}
              style={{
                position: 'absolute',
                left: cx - r,
                top: cy - r,
                width: r * 2,
                height: r * 2,
                borderRadius: r,
                borderWidth: scaledValue(shape.strokeWidth || 1),
                borderColor: shape.color || color,
              }}
            />
          );
        } else if (shape.type === 'star') {
          // A simple 8-point star representation using squares
          return (
            <View
              key={`shape-${index}`}
              style={{
                position: 'absolute',
                left: cx - r,
                top: cy - r,
                width: r * 2,
                height: r * 2,
              }}
            >
              <View
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: r * 2,
                  height: r * 2,
                  borderWidth: scaledValue(shape.strokeWidth || 1),
                  borderColor: shape.color || color,
                }}
              />
              <View
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: r * 2,
                  height: r * 2,
                  borderWidth: scaledValue(shape.strokeWidth || 1),
                  borderColor: shape.color || color,
                  transform: [{ rotate: '45deg' }],
                }}
              />
            </View>
          );
        } else if (shape.type === 'arch') {
          return (
            <View
              key={`shape-${index}`}
              style={{
                position: 'absolute',
                left: cx - r,
                top: cy - r,
                width: r * 2,
                height: r * 2,
                borderTopLeftRadius: r,
                borderTopRightRadius: r,
                borderTopWidth: scaledValue(shape.strokeWidth || 1),
                borderLeftWidth: scaledValue(shape.strokeWidth || 1),
                borderRightWidth: scaledValue(shape.strokeWidth || 1),
                borderColor: shape.color || color,
              }}
            />
          );
        }
        return null;
      })}
    </View>
  );
};
