import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

/**
 * Message Bubble Premium para React Native
 * - Colores premium: Naranja (#FF6711), Dark (#0B0B0B)
 * - Soporte para mensajes eliminados
 * - Metadata con timestamp y checkmark
 */

function fmtTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function MessageBubblePremium({ message, isMine, onLongPress }) {
  const deleted = message.msg_type === 0;

  return (
    <TouchableOpacity
      onLongPress={isMine && !deleted ? () => onLongPress?.(message) : undefined}
      style={[styles.row, isMine ? styles.rowMine : styles.rowTheirs]}
      activeOpacity={0.85}
    >
      <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleTheirs]}>
        {deleted ? (
          <Text style={styles.deleted}>🗑️ Mensaje eliminado</Text>
        ) : (
          <>
            <Text style={[styles.body, isMine && styles.bodyMine]}>
              {message.body}
            </Text>
            <View style={styles.meta}>
              <Text style={[styles.metaTxt, isMine && styles.metaTxtMine]}>
                {fmtTime(message.created_at)}
              </Text>
              {isMine && (
                <Text style={[styles.metaTxt, isMine && styles.metaTxtMine]}>
                  {message.is_leido ? '  ✓✓' : '  ✓'}
                </Text>
              )}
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
  /* Mensaje enviado - Naranja Premium #FF6711 */
  bubbleMine: {
    backgroundColor: '#FF6711',
    borderBottomRightRadius: 4,
    shadowColor: '#FF6711',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  /* Mensaje recibido - Dark Surface #1A1A1A */
  bubbleTheirs: {
    backgroundColor: '#1A1A1A',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#2A2A2A',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  /* Cuerpo del mensaje */
  body: {
    color: '#F5F5F5', /* Texto claro para contraste máximo */
    fontSize: 15,
    lineHeight: 20,
    fontFamily: 'System',
  },
  bodyMine: {
    color: '#FFFFFF', /* Blanco puro para naranja */
  },
  /* Mensaje eliminado */
  deleted: {
    color: '#A0A0A0', /* Dimmed gray */
    fontStyle: 'italic',
    fontSize: 13,
  },
  /* Metadata - Timestamp y checkmark */
  meta: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 2,
    gap: 2,
  },
  metaTxt: {
    color: '#A0A0A0', /* Dimmed para recibidos */
    fontSize: 11,
    fontFamily: 'Courier New',
  },
  metaTxtMine: {
    color: 'rgba(255, 255, 255, 0.8)', /* Blanco dimmed para enviados */
  },
});

export default memo(MessageBubblePremium);
