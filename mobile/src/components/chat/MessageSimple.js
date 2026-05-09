import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

function fmtTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function MessageSimple({ message, isMine, onLongPress }) {
  const deleted = message.msg_type === 0;
  return (
    <TouchableOpacity
      onLongPress={isMine && !deleted ? () => onLongPress?.(message) : undefined}
      style={[styles.row, isMine ? styles.rowMine : styles.rowTheirs]}
      activeOpacity={0.85}
    >
      <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleTheirs]}>
        {deleted ? (
          <Text style={styles.deleted}>mensaje eliminado</Text>
        ) : (
          <>
            <Text style={[styles.body, isMine && styles.bodyMine]}>{message.body}</Text>
            <View style={styles.meta}>
              <Text style={[styles.metaTxt, isMine && styles.metaTxtMine]}>{fmtTime(message.created_at)}</Text>
              {isMine && <Text style={[styles.metaTxt, isMine && styles.metaTxtMine]}>{message.is_leido ? '  ✓✓' : '  ✓'}</Text>}
            </View>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: 12,
    marginVertical: 4,
  },
  rowMine: {
    alignItems: 'flex-end',
  },
  rowTheirs: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
  },
  bubbleMine: {
    backgroundColor: '#25a329',
    borderBottomRightRadius: 4,
  },
  bubbleTheirs: {
    backgroundColor: '#e5e7eb',
    borderBottomLeftRadius: 4,
  },
  body: {
    color: '#111827',
    fontSize: 15,
    lineHeight: 20,
  },
  bodyMine: {
    color: '#fff',
  },
  deleted: {
    color: '#9ca3af',
    fontStyle: 'italic',
    fontSize: 13,
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 2,
    gap: 2,
  },
  metaTxt: {
    color: 'rgba(17,24,39,0.5)',
    fontSize: 11,
  },
  metaTxtMine: {
    color: 'rgba(255,255,255,0.7)',
  },
});

export default memo(MessageSimple);
