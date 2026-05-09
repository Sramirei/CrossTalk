# CrossTalk Web

App web del sistema de mensajeria.

## Setup

```bash
cd web
cp .env.example .env       # editar SUPABASE_URL y SUPABASE_ANON_KEY
npm install
npm run dev                # http://localhost:3000
```

## Stack
- React 18 + Vite
- @tanstack/react-query
- @supabase/supabase-js
- react-router-dom

## Estructura
```
src/
├── lib/supabase.js
├── services/chatService.js
├── hooks/chat/{useChatRooms,useChatMessages,useSendMessage,useBatchMarkAsRead,useMessageSounds}.js
├── components/chat/{MessageSimple,MemoizedMessageGroup}.jsx
├── screens/
│   ├── Auth/LoginScreen.jsx
│   └── Chat/{ChatScreen,ChatRoomScreen}.jsx + components/InputChatBox.jsx
├── context/SessionContext.jsx
├── Navigation/MessagesStack.jsx
└── utils/{logger,cache}.js
```
