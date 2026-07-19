import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  _id: string;
  name: string;
  email: string;
  username: string;
  bio: string;
  profilePic: string;
  token?: string;
}

interface UserState {
  user: User | null;
  token: string | null;
  setUser: (user: User | null) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
}

const useUserStore = create<UserState>((set) => ({
  user: null,
  token: null,
  setUser: async (user) => {
    if (user) {
      const token = user.token || null;
      await AsyncStorage.setItem('user-chat-data', JSON.stringify(user));
      if (token) {
        await AsyncStorage.setItem('user-chat-token', token);
      }
      set({ user, token: token || null });
    } else {
      await AsyncStorage.removeItem('user-chat-data');
      await AsyncStorage.removeItem('user-chat-token');
      set({ user: null, token: null });
    }
  },
  logout: async () => {
    await AsyncStorage.removeItem('user-chat-data');
    await AsyncStorage.removeItem('user-chat-token');
    set({ user: null, token: null });
  },
  loadUser: async () => {
    try {
      const dataStr = await AsyncStorage.getItem('user-chat-data');
      const token = await AsyncStorage.getItem('user-chat-token');
      if (dataStr) {
        const user = JSON.parse(dataStr);
        set({ user, token });
      }
    } catch (e) {
      console.log('Error loading user from storage:', e);
    }
  },
}));

export default useUserStore;
