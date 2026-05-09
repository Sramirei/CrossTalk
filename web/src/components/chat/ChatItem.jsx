import React from 'react';
import Avatar from '../ui/Avatar';
import Badge from '../ui/Badge';

/**
 * Componente ChatItem mejorado
 * Mostrada en la lista de chats
 */
export default function ChatItem({
  name,
  lastMessage,
  lastTime,
  unreadCount,
  onClick,
  isActive = false,
}) {
  return (
    <button
      onClick={onClick}
      className={`
        w-full text-left
        px-3 py-2 mx-1 my-1
        rounded-lg
        transition-all duration-200
        hover:bg-gray-100
        ${isActive ? 'bg-primary-100 border-l-4 border-primary pl-2' : ''}
        focus:outline-none focus:ring-2 focus:ring-primary
      `}
    >
      <div className="flex gap-3 items-center">
        <Avatar name={name} size="md" />

        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-center gap-2 mb-1">
            <h3 className="font-semibold text-gray-900 truncate">
              {name}
            </h3>
            <span className="text-xs text-gray-500 whitespace-nowrap">
              {lastTime}
            </span>
          </div>

          <div className="flex justify-between items-center gap-2">
            <p className="text-sm text-gray-600 truncate">
              {lastMessage || '📨 Sin mensajes aún'}
            </p>
            {unreadCount > 0 && (
              <Badge variant="default" className="ml-auto">
                {unreadCount}
              </Badge>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
