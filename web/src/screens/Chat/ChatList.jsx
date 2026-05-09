import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useChatRooms } from '../../hooks/chat/useChatRooms.js';

const FILTERS = [
  { key: 'all',    label: 'Todos'    },
  { key: 'unread', label: 'Sin leer' },
  { key: 'read',   label: 'Leidos'   },
];

function fmtRelative(iso) {
  const d = new Date(iso);
  const now = new Date();
  if (d.toDateString() === now.toDateString())
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString();
}

export default function ChatList() {
  const { data: rooms = [], isLoading, refetch, isFetching } = useChatRooms();
  const navigate = useNavigate();
  const { friendId: activeId } = useParams();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const filtered = useMemo(() => {
    return rooms
      .filter(r => filter === 'all'
        ? true
        : filter === 'unread'
          ? r.unread_count > 0
          : r.unread_count === 0)
      .filter(r => r.friend_name?.toLowerCase().includes(search.toLowerCase()));
  }, [rooms, search, filter]);

  return (
    <div className="chat-list">
      <div className="chat-list-toolbar">
        <input
          className="chat-list-search"
          placeholder="Buscar..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button
          className="icon-btn"
          onClick={() => refetch()}
          disabled={isFetching}
          title="Refrescar"
        >↻</button>
      </div>

      <div className="chat-list-filters">
        {FILTERS.map(f => (
          <button
            key={f.key}
            className={`chip ${filter === f.key ? 'chip-active' : ''}`}
            onClick={() => setFilter(f.key)}
          >{f.label}</button>
        ))}
      </div>

      <ul className="chat-list-items">
        {isLoading && <li className="empty">Cargando...</li>}
        {!isLoading && filtered.length === 0 && <li className="empty">Sin chats</li>}
        {filtered.map(r => (
          <li
            key={r.chatroom_id}
            className={`chat-list-item ${activeId === r.friend_id ? 'active' : ''}`}
            onClick={() => navigate(`/chat/${r.friend_id}`, { state: { friendName: r.friend_name } })}
          >
            <div className="avatar">{r.friend_name?.[0] ?? '?'}</div>
            <div className="chat-list-body">
              <div className="row">
                <strong className="name">{r.friend_name}</strong>
                <span className="time">{fmtRelative(r.last_at)}</span>
              </div>
              <div className="row">
                <span className="preview">{r.last_message || 'sin mensajes'}</span>
                {r.unread_count > 0 && <span className="badge">{r.unread_count}</span>}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
