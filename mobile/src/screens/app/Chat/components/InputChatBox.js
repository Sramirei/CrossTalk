import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';

export default function InputChatBox({ onSend, disabled }) {
  const [text, setText] = useState('');
  const isFull = text.length > 280;

  const submit = () => {
    const v = text.trim();
    if (!v || disabled || v.length > 300) return;
    onSend(v);
    setText('');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={80}
    >
      <View style={styles.wrap}>
        <TextInput
          style={styles.input}
          placeholder="Escribe un mensaje..."
          placeholderTextColor="#d1d5db"
          value={text}
          onChangeText={setText}
          maxLength={300}
          multiline
          editable={!disabled}
        />
        {isFull && <Text style={styles.counter}>{text.length}/300</Text>}
        <TouchableOpacity
          style={[styles.send, (!text.trim() || disabled) && styles.sendDisabled]}
          onPress={submit}
          disabled={!text.trim() || disabled}
        >
          <Text style={styles.sendTxt}>✓</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: '#2A2A2A', /* Premium border */
    backgroundColor: '#0B0B0B', /* Premium dark primary */
    gap: 8,
  },
  input: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#2A2A2A', /* Premium border */
    backgroundColor: '#1A1A1A', /* Premium dark surface */
    color: '#F5F5F5', /* Premium light text */
    maxHeight: 100,
    fontSize: 15,
  },
  counter: {
    color: '#A0A0A0', /* Premium dimmed */
    fontSize: 11,
    marginHorizontal: 4,
  },
  send: {
    backgroundColor: 'transparent',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: {
    opacity: 0.5,
  },
  sendTxt: {
    color: '#FF6711', /* Premium naranja */
    fontWeight: '600',
    fontSize: 16,
  },
});
