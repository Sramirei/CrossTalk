import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import Avatar from '../ui/Avatar';

/**
 * Componente ChatItem mejorado para mobile
 */
export default function ChatItem({
  name,
  lastMessage,
  lastTime,
  unreadCount,
  onPress,
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.container}
      activeOpacity={0.6}
    >
      <Avatar name={name} size="md" />

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
          <Text style={styles.time}>{lastTime}</Text>
        </View>

        <View style={styles.footer}>
          <Text style={styles.preview} numberOfLines={1}>
            {lastMessage || '📨 Sin mensajes aún'}
          </Text>
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount}</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 8,
    marginHorizontal: 4,
    marginVertical: 2,
    borderRadius: 8,
    gap: 12,
    alignItems: 'center',
    backgroundColor: 'transparent',
  },

  containerActive: {
    backgroundColor: 'rgba(255, 103, 17, 0.1)', /* Premium naranja dimmed */
    borderLeftWidth: 4,
    borderLeftColor: '#FF6711', /* Premium naranja */
    paddingLeft: 5,
  },

  content: {
    flex: 1,
    gap: 4,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },

  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F5F5F5', /* Premium light text */
    flex: 1,
  },

  time: {
    fontSize: 12,
    color: '#A0A0A0', /* Premium dimmed */
    marginLeft: 8,
  },

  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  preview: {
    fontSize: 14,
    color: '#D0D0D0', /* Premium secondary text */
    flex: 1,
  },

  badge: {
    backgroundColor: '#FF6711', /* Premium naranja */
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 8,
    minWidth: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },

  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
});
