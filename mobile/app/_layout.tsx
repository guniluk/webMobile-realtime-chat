import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import useUserStore from '../store/userStore';
import useSocketStore from '../store/socketStore';

export default function RootLayout() {
  const { user, loadUser } = useUserStore();
  const { connectSocket, disconnectSocket } = useSocketStore();
  const [loading, setLoading] = useState(true);

  // Initialize Auth state
  useEffect(() => {
    const initAuth = async () => {
      await loadUser();
      setLoading(false);
    };
    initAuth();
  }, [loadUser]);

  // Connect socket on user changes
  useEffect(() => {
    if (user) {
      connectSocket(user._id);
    } else {
      disconnectSocket();
    }
    return () => {
      disconnectSocket();
    };
  }, [user, connectSocket, disconnectSocket]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#121212' }}>
        <ActivityIndicator size="large" color="#3182ce" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {user ? (
        <>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="chat-room" options={{ title: 'Chat', headerShown: true, headerStyle: { backgroundColor: '#1a202c' }, headerTintColor: '#fff' }} />
          <Stack.Screen name="post-detail" options={{ title: 'Post Details', headerShown: true, headerStyle: { backgroundColor: '#1a202c' }, headerTintColor: '#fff' }} />
          <Stack.Screen name="user-profile" options={{ title: 'Profile', headerShown: true, headerStyle: { backgroundColor: '#1a202c' }, headerTintColor: '#fff' }} />
        </>
      ) : (
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      )}
    </Stack>
  );
}
