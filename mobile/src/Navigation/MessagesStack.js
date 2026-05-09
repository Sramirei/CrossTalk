import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import ChatScreen from '../screens/app/Chat/ChatScreen';
import ChatRoomScreen from '../screens/app/Chat/ChatRoomScreen';

const Stack = createStackNavigator();

export default function MessagesStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#0B0B0B',
          borderBottomWidth: 1,
          borderBottomColor: '#2A2A2A',
          elevation: 0,
          shadowOpacity: 0,
        },
        headerTintColor: '#FF6711',
        headerTitleStyle: {
          fontWeight: '700',
          color: '#F5F5F5',
          fontSize: 17,
        },
        headerBackTitleVisible: false,
        cardStyle: { backgroundColor: '#0B0B0B' },
      }}
    >
      <Stack.Screen name="ChatList" component={ChatScreen}     options={{ headerShown: false }} />
      <Stack.Screen name="ChatRoom" component={ChatRoomScreen} options={{ title: 'Chat' }} />
    </Stack.Navigator>
  );
}
