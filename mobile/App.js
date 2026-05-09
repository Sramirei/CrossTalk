import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionProvider, useSession } from './src/context/SessionContext';
import MessagesStack from './src/Navigation/MessagesStack';
import LoginScreen from './src/screens/auth/LoginScreen';
import { View, ActivityIndicator } from 'react-native';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } },
});

function Root() {
  const { session, loading } = useSession();
  if (loading) return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0e1420' }}>
      <ActivityIndicator color="#94a3b8" />
    </View>
  );
  return session ? <MessagesStack /> : <LoginScreen />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <SessionProvider>
          <NavigationContainer theme={{
            dark: true,
            colors: {
              primary: '#2563eb', background: '#0e1420', card: '#111827',
              text: '#e6edf3', border: '#1f2937', notification: '#ef4444',
            },
          }}>
            <Root />
            <StatusBar style="light" />
          </NavigationContainer>
        </SessionProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
