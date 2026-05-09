import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useChatRooms } from '../../hooks/chat/useChatRooms.js';
import { useSession } from '../../context/SessionContext.jsx';

const FILTERS = [
  { key: 'all',    label: 'Todos' },
  { key: 'unread', label: 'Sin leer' },
  { key: 'read',   label: 'Leidos' },
];

function fmtRelative(iso) {
  const d = new Date(iso);
  const now = new Date();
  if (d.toDateString() === now.toDateString())
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString();
}

export default function ChatScreen() {
  const { data: rooms = [], isLoading, refetch, isFetching } = useChatRooms();
  const { session } = useSession();
  const navigate = useNavigate();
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
    <div className="screen chat-list">
      <header className="sidebar-header" style={{ padding: '12px 16px' }}>
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: '800', color: 'var(--primary)' }}>CrossTalk</h1>
        <button onClick={() => refetch()} disabled={isFetching} className="icon-btn" title="Actualizar">
          <span style={{ opacity: isFetching ? 0.5 : 1, transition: 'all 0.3s' }}>⟳</span>
        </button>
      </header>

      <div className="chat-list-toolbar">
        <input
          className="chat-list-search"
          placeholder="Buscar contacto..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="chat-list-filters">
        {FILTERS.map(f => (
          <button
            key={f.key}
            className={`chip ${filter === f.key ? 'chip-active' : ''}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading && <div className="empty">⏳ Cargando chats...</div>}
      {!isLoading && filtered.length === 0 && <div className="empty">📭 No hay chats aún</div>}

      <ul className="chat-list-items">
        {filtered.map(r => (
          <li
            key={r.chatroom_id}
            className="chat-list-item"
            onClick={() => navigate(`/chat/${r.friend_id}`, { state: { friendName: r.friend_name } })}
            role="button"
            tabIndex={0}
            onKeyPress={(e) => e.key === 'Enter' && navigate(`/chat/${r.friend_id}`, { state: { friendName: r.friend_name } })}
          >
            <div className="avatar">{r.friend_name?.[0] ?? '?'}</div>
            <div className="chat-list-body">
              <div className="row">
                <strong className="name">{r.friend_name}</strong>
                <span className="time">{fmtRelative(r.last_at)}</span>
              </div>
              <div className="row">
                <span className="preview">{r.last_message || '📨 Sin mensajes aún'}</span>
                {r.unread_count > 0 && <span className="badge">{r.unread_count}</span>}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
