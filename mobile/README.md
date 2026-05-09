# CrossTalk Mobile

App mobile (Expo + React Native).

## Setup

```bash
cd mobile
cp .env.example .env             # editar SUPABASE_URL y SUPABASE_ANON_KEY
# o editar app.json -> expo.extra
npm install
npm start                        # abre Expo dev
```

## Stack
- Expo SDK 51 + React Native 0.74
- @tanstack/react-query
- @supabase/supabase-js
- @react-navigation/stack
- @react-native-async-storage/async-storage

## Estructura
```
src/
├── lib/supabase.js
├── services/chatService.js
├── hooks/chat/{useChatRooms,useChatMessages,useSendMessage,useBatchMarkAsRead,useMessageSounds}.js
├── components/chat/{MessageSimple,MemoizedMessageGroup}.js
├── screens/
│   ├── auth/LoginScreen.js
│   └── app/Chat/{ChatScreen,ChatRoomScreen}.js + components/InputChatBox.js
├── context/SessionContext.js
├── Navigation/MessagesStack.js
└── utils/{logger,cache}.js
```
