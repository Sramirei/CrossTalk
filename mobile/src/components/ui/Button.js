import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

/**
 * Componente Button para React Native
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  onPress,
  disabled = false,
  loading = false,
  style = {},
}) {
  const baseStyle = [
    styles.btn,
    styles[`btn_${variant}`],
    styles[`btn_${size}`],
    disabled && styles.btnDisabled,
  ];

  const textStyle = [
    styles.btnText,
    styles[`btnText_${variant}`],
  ];

  return (
    <TouchableOpacity
      style={[...baseStyle, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      <Text style={textStyle}>
        {loading ? '⟳ ' : ''}{children}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  btn_primary: {
    backgroundColor: '#25a329',
  },

  btn_secondary: {
    backgroundColor: '#f0f2f5',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },

  btn_ghost: {
    backgroundColor: 'transparent',
  },

  btn_sm: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },

  btn_lg: {
    paddingVertical: 12,
    paddingHorizontal: 20,
  },

  btnDisabled: {
    opacity: 0.5,
  },

  btnText: {
    fontWeight: '600',
    fontSize: 15,
  },

  btnText_primary: {
    color: '#fff',
  },

  btnText_secondary: {
    color: '#111827',
  },

  btnText_ghost: {
    color: '#25a329',
  },
});
