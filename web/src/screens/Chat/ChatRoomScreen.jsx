import { useEffect, useMemo, useRef } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useChatMessages } from '../../hooks/chat/useChatMessages.js';
import { useSendMessage } from '../../hooks/chat/useSendMessage.js';
import { useMessageSounds } from '../../hooks/chat/useMessageSounds.js';
import { useSession } from '../../context/SessionContext.jsx';
import { chatService } from '../../services/chatService.js';
import MemoizedMessageGroup from '../../components/chat/MemoizedMessageGroup.jsx';
import InputChatBox from './components/InputChatBox.jsx';
import { logger } from '../../utils/logger.js';

export default function ChatRoomScreen() {
  const { friendId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const friendName = location.state?.friendName ?? 'Chat';
  const { session } = useSession();
  const { data: groups = [], isLoading, refetch } = useChatMessages(friendId);
  const sendMutation = useSendMessage();
  const { playSendSound, playReceiveSound } = useMessageSounds();

  const listRef   = useRef(null);
  const lastIdRef = useRef(null);

  const flatMessages = useMemo(
    () => groups.flatMap(g => g.mensajes_list ?? []),
    [groups]
  );

  useEffect(() => {
    if (!listRef.current) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [flatMessages.length]);

  useEffect(() => {
    if (!flatMessages.length) return;
    const last = flatMessages[flatMessages.length - 1];
    if (lastIdRef.current === last.id) return;
    if (lastIdRef.current && last.remitente !== session?.user?.id) {
      playReceiveSound();
      try { navigator.vibrate?.(30); } catch { /**/ }
    }
    lastIdRef.current = last.id;
  }, [flatMessages, session?.user?.id, playReceiveSound]);

  const handleSend = async (body) => {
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
      alert('No se pudo enviar el mensaje');
    }
  };

  const handleDelete = async (id) => {
    try {
      await chatService.deleteMessage(id);
      refetch();
    } catch (err) {
      logger.error('handleDelete', err);
    }
  };

  return (
    <div className="chat-room">
      <header className="chat-room-header">
        <button className="back" onClick={() => navigate('/')} title="Volver a chats">
          ← Volver
        </button>
        <div className="avatar">{friendName?.[0]?.toUpperCase() ?? '?'}</div>
        <div className="chat-room-title">
          <strong>{friendName ?? 'Chat'}</strong>
          <small>
            {sendMutation.isPending ? 'escribiendo...' : 'disponible'}
          </small>
        </div>
      </header>

      <div className="chat-room-list" ref={listRef}>
        {isLoading && <div className="empty">⏳ Cargando mensajes...</div>}
        {!isLoading && groups.length === 0 && <div className="empty">📭 No hay mensajes aún<br/><small style={{fontSize: '12px', marginTop: '8px'}}>¡Envía el primer mensaje!</small></div>}
        {groups.map(g => (
          <MemoizedMessageGroup
            key={g.date_trunc}
            group={g}
            currentUserId={session?.user?.id}
            onDelete={handleDelete}
          />
        ))}
      </div>

      <InputChatBox onSend={handleSend} disabled={sendMutation.isPending} />
    </div>
  );
}
