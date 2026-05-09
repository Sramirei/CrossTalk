import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MessageBubblePremium from './MessageBubblePremium';

function fmtDate(d) {
  const today = new Date(); today.setHours(0,0,0,0);
  const date  = new Date(d); date.setHours(0,0,0,0);
  const diff = (today - date) / 86400000;
  if (diff === 0) return 'Hoy';
  if (diff === 1) return 'Ayer';
  return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
}

function MemoizedMessageGroup({ group, currentUserId, onLongPress }) {
  return (
    <View style={styles.group}>
      <View style={styles.dateRow}>
        <Text style={styles.dateTxt}>{fmtDate(group.date_trunc)}</Text>
      </View>
      {group.mensajes_list.map(m => (
        <MessageBubblePremium
          key={m.id}
          message={m}
          isMine={m.remitente === currentUserId}
          onLongPress={onLongPress}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    paddingVertical: 8,
  },
  dateRow: {
    alignItems: 'center',
    marginVertical: 12,
  },
  dateTxt: {
    color: '#707070', /* Dimmed gray premium */
    fontSize: 12,
    backgroundColor: '#1A1A1A', /* Dark surface premium */
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    fontWeight: '500',
    borderWidth: 1,
    borderColor: '#2A2A2A', /* Border premium */
  },
});

export default memo(MemoizedMessageGroup, (prev, next) =>
  prev.group.date_trunc === next.group.date_trunc &&
  prev.group.mensajes_list.length === next.group.mensajes_list.length &&
  prev.group.mensajes_list[prev.group.mensajes_list.length - 1]?.id ===
    next.group.mensajes_list[next.group.mensajes_list.length - 1]?.id &&
  prev.currentUserId === next.currentUserId
);
