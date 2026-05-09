import { useState, useRef, useEffect } from 'react';

export default function ChatInputBox({ onSend, disabled }) {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);
  const maxChars = 300;
  const isNearLimit = text.length > 250;
  const isAtLimit   = text.length >= maxChars;

  useEffect(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = 'auto';
    textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
  }, [text]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSubmit = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled || trimmed.length > maxChars) return;
    onSend(trimmed);
    setText('');
    if (textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.style.height = 'auto';
    }
  };

  return (
    <form
      className="input-chat"
      onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}
    >
      <div className="input-chat-wrap">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={maxChars}
          disabled={disabled}
          placeholder="Escribe un mensaje..."
          className="input-chat-field"
        />
        {isNearLimit && (
          <span className={`input-chat-counter${isAtLimit ? ' at-limit' : ''}`}>
            {text.length}/{maxChars}
          </span>
        )}
      </div>

      <button
        type="submit"
        className="input-chat-send"
        disabled={disabled || !text.trim() || isAtLimit}
        title="Enviar (Enter)"
      >
        {disabled ? <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>⟳</span> : '➤'}
      </button>
    </form>
  );
}
