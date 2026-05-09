import { memo } from 'react';

function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function MessageSimple({ message, isMine, onDelete }) {
  const deleted = message.msg_type === 0;

  return (
    <div className={`msg-row ${isMine ? 'mine' : 'theirs'}`}>
      <div
        className={`
          msg-bubble
          ${isMine ? 'mine' : 'theirs'}
          ${deleted ? 'deleted' : ''}
          animate-slide-in-up
        `}
      >
        {deleted ? (
          <div className="text-gray-400 italic text-sm">
            🗑️ Mensaje eliminado
          </div>
        ) : (
          <>
            <div className="msg-body whitespace-pre-wrap break-words">
              {message.body}
            </div>

            <div className="msg-meta flex justify-end items-center gap-1 mt-1 text-xs opacity-70">
              <time dateTime={message.created_at}>
                {formatTime(message.created_at)}
              </time>
              {isMine && (
                <span className="msg-tick" title={message.is_leido ? 'Leído' : 'Enviado'}>
                  {message.is_leido ? '✓✓' : '✓'}
                </span>
              )}
            </div>

            {isMine && (
              <button
                className="msg-del absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center text-sm opacity-0 hover:opacity-100 transition-opacity duration-200"
                title="Eliminar mensaje"
                onClick={() => onDelete?.(message.id)}
                type="button"
              >
                ×
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default memo(MessageSimple);
