export default function EmptyChat() {
  return (
    <div className="empty-state">
      <div className="empty-state-icon" style={{ fontSize: '64px', opacity: 0.15 }}>✦</div>
      <h2>CrossTalk</h2>
      <p>Selecciona una conversación para comenzar a chatear.</p>
    </div>
  );
}
