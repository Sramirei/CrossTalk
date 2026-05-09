import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../components/Layout.jsx';
import EmptyChat from '../screens/Chat/EmptyChat.jsx';
import ChatRoomScreen from '../screens/Chat/ChatRoomScreen.jsx';

export default function MessagesStack() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index               element={<EmptyChat />} />
        <Route path="chat/:friendId" element={<ChatRoomScreen />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
