import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface User {
  _id: string;
  name: string;
  email: string;
  username: string;
  bio: string;
  profilePic: string;
  followers?: string[];
  following?: string[];
  token?: string;
}

interface UserState {
  user: User | null;
  token: string | null;
  setUser: (user: User | null) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  toggleFollowInStore: (targetUserId: string) => void;
}

const useUserStore = create<UserState>((set, get) => ({
  user: null,
  token: null,
  setUser: async (user) => {
    if (user) {
      const token = user.token || get().token || null;
      const updatedUser = {
        ...user,
        followers: user.followers || [],
        following: user.following || [],
      };
      await AsyncStorage.setItem("user-chat-data", JSON.stringify(updatedUser));
      if (token) {
        await AsyncStorage.setItem("user-chat-token", token);
      }
      set({ user: updatedUser, token: token || null });
    } else {
      await AsyncStorage.removeItem("user-chat-data");
      await AsyncStorage.removeItem("user-chat-token");
      set({ user: null, token: null });
    }
  },
  logout: async () => {
    await AsyncStorage.removeItem("user-chat-data");
    await AsyncStorage.removeItem("user-chat-token");
    set({ user: null, token: null });
  },
  loadUser: async () => {
    try {
      const dataStr = await AsyncStorage.getItem("user-chat-data");
      const token = await AsyncStorage.getItem("user-chat-token");
      if (dataStr) {
        const user = JSON.parse(dataStr);
        set({
          user: {
            ...user,
            followers: user.followers || [],
            following: user.following || [],
          },
          token,
        });
      }
    } catch (e) {
      console.log("Error loading user from storage:", e);
    }
  },
  toggleFollowInStore: (targetUserId: string) => {
    const currentUser = get().user;
    if (!currentUser) return;

    const following = currentUser.following || [];
    const isFollowing = following.includes(targetUserId);

    const updatedFollowing = isFollowing
      ? following.filter((id) => id !== targetUserId)
      : [...following, targetUserId];

    const updatedUser = {
      ...currentUser,
      following: updatedFollowing,
    };

    set({ user: updatedUser });
    AsyncStorage.setItem("user-chat-data", JSON.stringify(updatedUser)).catch(
      (e) => console.log("Error saving updated user following:", e),
    );
  },
}));

export default useUserStore;
