import { Outlet, useParams } from 'react-router-dom';
import { useSession } from '../context/SessionContext.jsx';
import { supabase } from '../lib/supabase.js';
import ChatList from '../screens/Chat/ChatList.jsx';

export default function Layout() {
  const { friendId } = useParams();
  const { session } = useSession();

  return (
    <div className={`app-shell ${friendId ? 'has-room' : ''}`}>
      <aside className="sidebar">
        <header className="sidebar-header">
          <div className="brand">
            <div className="brand-mark">CT</div>
            <div>
              <h1>CrossTalk</h1>
              <small>{session?.user?.email}</small>
            </div>
          </div>
          <button className="icon-btn" onClick={() => supabase.auth.signOut()} title="Cerrar sesion">
            ⏻
          </button>
        </header>
        <ChatList />
      </aside>

      <main className="main-pane">
        <Outlet />
      </main>
    </div>
  );
}
