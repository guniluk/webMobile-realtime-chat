import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import useUserStore from "../store/userStore";
import useSocketStore from "../store/socketStore";
import { useThemeColors } from "../constants/theme";
import ThemeToggleButton from "../components/ThemeToggleButton";

export default function RootLayout() {
  const { user, loadUser } = useUserStore();
  const { connectSocket, disconnectSocket } = useSocketStore();
  const [loading, setLoading] = useState(true);
  const colors = useThemeColors();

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
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: colors.bg,
        }}
      >
        <StatusBar style={colors.statusBarStyle} />
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={colors.statusBarStyle} />
      <Stack
        screenOptions={{
          headerShown: false,
          headerBackTitle: "Back",
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen
          name="chat-room"
          options={{
            title: "Chat",
            headerShown: true,
            headerBackTitle: "Back",
            headerStyle: { backgroundColor: colors.card },
            headerTintColor: colors.text,
            headerRight: () => <ThemeToggleButton style={{ marginRight: 8 }} />,
          }}
        />
        <Stack.Screen
          name="post-detail"
          options={{
            title: "Post Details",
            headerShown: true,
            headerBackTitle: "Back",
            headerStyle: { backgroundColor: colors.card },
            headerTintColor: colors.text,
            headerRight: () => <ThemeToggleButton style={{ marginRight: 8 }} />,
          }}
        />
        <Stack.Screen
          name="user-profile"
          options={{
            title: "Profile",
            headerShown: true,
            headerBackTitle: "Back",
            headerStyle: { backgroundColor: colors.card },
            headerTintColor: colors.text,
            headerRight: () => <ThemeToggleButton style={{ marginRight: 8 }} />,
          }}
        />
      </Stack>
    </>
  );
}
