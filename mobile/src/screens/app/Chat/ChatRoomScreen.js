import React, { useEffect, useMemo, useRef, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useChatMessages } from '../../../hooks/chat/useChatMessages';
import { useSendMessage } from '../../../hooks/chat/useSendMessage';
import { useMessageSounds } from '../../../hooks/chat/useMessageSounds';
import { useSession } from '../../../context/SessionContext';
import { chatService } from '../../../services/chatService';
import MemoizedMessageGroup from '../../../components/chat/MemoizedMessageGroup';
import InputChatBox from './components/InputChatBox';
import { logger } from '../../../utils/logger';

export default function ChatRoomScreen({ route, navigation }) {
  const { friendId, friendName } = route.params;
  const { session } = useSession();
  const { data: groups = [], isLoading, refetch } = useChatMessages(friendId);
  const sendMutation = useSendMessage();
  const { playSendSound, playReceiveSound } = useMessageSounds();

  const listRef    = useRef(null);
  const lastIdRef  = useRef(null);

  const flat = useMemo(() => groups.flatMap(g => g.mensajes_list ?? []), [groups]);

  // auto scroll al final
  useEffect(() => {
    if (!listRef.current) return;
    const t = setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);
    return () => clearTimeout(t);
  }, [flat.length]);

  // detectar mensaje nuevo recibido
  useEffect(() => {
    if (!flat.length) return;
    const last = flat[flat.length - 1];
    if (lastIdRef.current === last.id) return;
    if (lastIdRef.current && last.remitente !== session?.user?.id) {
      playReceiveSound();
    }
    lastIdRef.current = last.id;
  }, [flat, session?.user?.id, playReceiveSound]);

  const handleSend = useCallback(async (body) => {
    try {
      await sendMutation.mutateAsync({
        destinatario: friendId,
        body,
        msg_type: 1,
        msg_extra_data: {},
      });
      playSendSound();
    } catch (err) {
      logger.error('handleSend', err);
      Alert.alert('Error', 'No se pudo enviar el mensaje');
    }
  }, [friendId, sendMutation, playSendSound]);

  const handleLongPress = useCallback((message) => {
    Alert.alert(
      'Eliminar mensaje',
      '¿Estas seguro?',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar',  style: 'destructive', onPress: async () => {
            try { await chatService.deleteMessage(message.id); refetch(); }
            catch (e) { logger.error('deleteMessage', e); }
        }},
      ]
    );
  }, [refetch]);

  useEffect(() => {
    navigation.setOptions({
      title: friendName ?? 'Chat',
      headerTitleStyle: {
        color: '#F5F5F5', /* Premium light text */
        fontWeight: '600',
        fontSize: 16,
      },
      headerStyle: {
        backgroundColor: '#0B0B0B', /* Premium dark primary */
        borderBottomWidth: 1,
        borderBottomColor: '#2A2A2A', /* Premium border */
      },
      headerTintColor: '#FF6711', /* Premium naranja */
    });
  }, [navigation, friendName]);

  return (
    <View style={styles.screen}>
      <FlatList
        ref={listRef}
        data={groups}
        keyExtractor={(g) => String(g.date_trunc)}
        renderItem={({ item }) => (
          <MemoizedMessageGroup
            group={item}
            currentUserId={session?.user?.id}
            onLongPress={handleLongPress}
          />
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>{isLoading ? '⏳ Cargando mensajes...' : '📭 No hay mensajes aún'}</Text>
            {!isLoading && <Text style={styles.emptySubtext}>¡Envía el primer mensaje!</Text>}
          </View>
        )}
        initialNumToRender={8}
        maxToRenderPerBatch={5}
        windowSize={15}
        removeClippedSubviews
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
      />
      <InputChatBox onSend={handleSend} disabled={sendMutation.isPending} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0B0B0B', /* Premium dark primary */
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    color: '#A0A0A0', /* Premium dimmed */
    textAlign: 'center',
    fontSize: 16,
    fontWeight: '500',
  },
  emptySubtext: {
    color: '#707070', /* Premium muted */
    textAlign: 'center',
    fontSize: 13,
    marginTop: 8,
  },
});
