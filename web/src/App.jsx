import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider, useSession } from './context/SessionContext.jsx';
import MessagesStack from './Navigation/MessagesStack.jsx';
import LoginScreen from './screens/Auth/LoginScreen.jsx';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: 1 },
  },
});

function Shell() {
  const { session, loading } = useSession();
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!session) return <LoginScreen />;
  return <MessagesStack />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider>
        <BrowserRouter>
          <Shell />
        </BrowserRouter>
      </SessionProvider>
    </QueryClientProvider>
  );
}
