import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

/**
 * Componente Avatar para React Native
 */
export default function Avatar({
  name = '?',
  size = 'md',
}) {
  const sizes = {
    xs: { width: 24, height: 24, fontSize: 10 },
    sm: { width: 32, height: 32, fontSize: 12 },
    md: { width: 48, height: 48, fontSize: 16 },
    lg: { width: 64, height: 64, fontSize: 20 },
    xl: { width: 80, height: 80, fontSize: 24 },
  };

  const sizeStyle = sizes[size];

  // Colores del design system CrossTalk
  const colors = [
    '#3b82f6',    // Blue
    '#10b981',    // Emerald (primary)
    '#8b5cf6',    // Violet
    '#ec4899',    // Pink
    '#f97316',    // Orange
    '#ef4444',    // Red
    '#06b6d4',    // Cyan
    '#6366f1',    // Indigo
  ];

  const initials = name
    .split(' ')
    .slice(0, 2)
    .map(n => n[0])
    .join('')
    .toUpperCase();

  const hashColor = initials
    .split('')
    .reduce((acc, char) => acc + char.charCodeAt(0), 0) % colors.length;

  return (
    <View
      style={[
        styles.avatar,
        {
          width: sizeStyle.width,
          height: sizeStyle.height,
          borderRadius: sizeStyle.width / 2,
          backgroundColor: colors[hashColor],
        },
      ]}
    >
      <Text style={[styles.text, { fontSize: sizeStyle.fontSize }]}>
        {initials}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    justifyContent: 'center',
    alignItems: 'center',
  },

  text: {
    fontWeight: '700',
    color: '#fff',
  },
});
