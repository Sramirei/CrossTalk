import React, { useState, useRef } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, KeyboardAvoidingView, Platform, Animated } from 'react-native';

/**
 * Componente mejorado para input de chat en mobile
 */
export default function ChatInputBox({ onSend, disabled }) {
  const [text, setText] = useState('');
  const maxChars = 300;
  const isFull = text.length > 280;
  const isNearLimit = text.length > 250;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled || trimmed.length > maxChars) return;

    // Animación de click
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.9, duration: 100, useNativeDriver: true }),
      Animated.timing(scaleAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();

    onSend(trimmed);
    setText('');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <View
        style={[
          styles.container,
          isNearLimit && styles.containerWarning,
        ]}
      >
        <TextInput
          style={styles.input}
          placeholder="Escribe un mensaje..."
          placeholderTextColor="#d1d5db"
          value={text}
          onChangeText={setText}
          maxLength={maxChars}
          multiline
          editable={!disabled}
          scrollEnabled
        />

        {isFull && (
          <Text style={[styles.counter, text.length === maxChars && styles.counterMax]}>
            {text.length}/{maxChars}
          </Text>
        )}

        <Animated.View style={[{ transform: [{ scale: scaleAnim }] }]}>
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!text.trim() || disabled) && styles.sendButtonDisabled,
            ]}
            onPress={handleSend}
            disabled={!text.trim() || disabled}
            activeOpacity={0.7}
          >
            <Text style={styles.sendButtonText}>
              {disabled ? '⟳' : '➤'}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: '#2A2A2A', /* Premium border */
    backgroundColor: '#0B0B0B', /* Premium dark primary */
    minHeight: 48,
  },

  containerWarning: {
    backgroundColor: 'rgba(255, 103, 17, 0.1)', /* Naranja dimmed */
  },

  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#2A2A2A', /* Premium border */
    backgroundColor: '#1A1A1A', /* Premium dark surface */
    color: '#F5F5F5', /* Premium text */
    fontSize: 15,
    maxHeight: 120,
    minHeight: 24,
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto',
    lineHeight: 20,
  },

  counter: {
    color: '#A0A0A0', /* Premium dimmed */
    fontSize: 11,
    marginHorizontal: 4,
    fontWeight: '500',
  },

  counterMax: {
    color: '#FF4444', /* Premium error red */
    fontWeight: '600',
  },

  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },

  sendButtonDisabled: {
    opacity: 0.5,
  },

  sendButtonText: {
    color: '#FF6711', /* Premium naranja */
    fontSize: 18,
    fontWeight: '600',
  },
});
