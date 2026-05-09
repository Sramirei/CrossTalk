import { memo } from 'react';
import MessageBubblePremium from './MessageBubblePremium.jsx';

function fmtDate(d) {
  const today = new Date(); today.setHours(0,0,0,0);
  const date = new Date(d);  date.setHours(0,0,0,0);
  const diff = (today - date) / 86400000;
  if (diff === 0) return 'Hoy';
  if (diff === 1) return 'Ayer';
  return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function MemoizedMessageGroup({ group, currentUserId, onDelete }) {
  return (
    <div className="msg-group">
      <div className="msg-date-sep"><span>{fmtDate(group.date_trunc)}</span></div>
      {group.mensajes_list.map(m => (
        <MessageBubblePremium
          key={m.id}
          text={m.msg_type === 0 ? '🗑️ Mensaje eliminado' : m.body}
          isMine={m.remitente === currentUserId}
          timestamp={formatTime(m.created_at)}
          onDelete={m.msg_type !== 0 ? () => onDelete?.(m.id) : undefined}
          reactions={m.reactions || []}
        />
      ))}
    </div>
  );
}

export default memo(MemoizedMessageGroup, (prev, next) =>
  prev.group.date_trunc === next.group.date_trunc &&
  prev.group.mensajes_list.length === next.group.mensajes_list.length &&
  prev.group.mensajes_list[prev.group.mensajes_list.length - 1]?.id ===
    next.group.mensajes_list[next.group.mensajes_list.length - 1]?.id &&
  prev.currentUserId === next.currentUserId
);
