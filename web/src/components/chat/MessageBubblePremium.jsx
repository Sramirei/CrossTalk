import React, { useState } from 'react';
import './MessageBubblePremium.css';

/**
 * Message Bubble Premium con Motion Design
 * - Animación de entrada suave (slideInUp + fadeIn)
 * - Hover effects cinematográficos
 * - Timestamps discretos
 * - Reacciones animadas
 */
export default function MessageBubblePremium({
  text,
  isMine = false,
  timestamp = '',
  reactions = [],
  onReact,
  onDelete,
}) {
  const [showReactions, setShowReactions] = useState(false);
  const [hovering, setHovering] = useState(false);

  const bubbleClass = isMine ? 'msg-bubble-mine' : 'msg-bubble-theirs';

  return (
    <div className={`msg-bubble-container ${isMine ? 'mine' : 'theirs'}`}>
      <div
        className={`msg-bubble ${bubbleClass}`}
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
      >
        {/* Contenido del mensaje */}
        <div className="msg-content">
          <p className="msg-text">{text}</p>
        </div>

        {/* Metadata (timestamp + checkmark) */}
        <div className={`msg-meta ${hovering ? 'visible' : ''}`}>
          <time className="msg-time">{timestamp}</time>
          {isMine && <span className="msg-check">✓</span>}
        </div>

        {/* Botones de acción (Delete) */}
        {isMine && hovering && (
          <button
            className="msg-action-btn msg-delete"
            onClick={onDelete}
            title="Eliminar mensaje"
          >
            ×
          </button>
        )}
      </div>

      {/* Reacciones Emoji */}
      {reactions.length > 0 && (
        <div className="msg-reactions">
          {reactions.map((reaction, idx) => (
            <span
              key={idx}
              className="reaction-emoji"
              title={reaction.user}
            >
              {reaction.emoji}
            </span>
          ))}
        </div>
      )}

      {/* Botón para agregar reacción */}
      {hovering && (
        <button
          className="msg-reaction-btn"
          onClick={() => setShowReactions(!showReactions)}
          title="Agregar reacción"
        >
          😀
        </button>
      )}

      {/* Selector de reacciones */}
      {showReactions && (
        <div className="reaction-picker">
          {['😀', '😂', '😍', '😮', '😢', '🔥', '👍', '❤️'].map((emoji) => (
            <button
              key={emoji}
              className="reaction-option"
              onClick={() => {
                onReact?.(emoji);
                setShowReactions(false);
              }}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
