import { create } from "zustand";
import { io, Socket } from "socket.io-client";
import { SOCKET_URL } from "../constants/api";

interface SocketState {
  socket: Socket | null;
  onlineUsers: string[];
  connectSocket: (userId: string) => void;
  disconnectSocket: () => void;
}

const useSocketStore = create<SocketState>((set, get) => ({
  socket: null,
  onlineUsers: [],
  connectSocket: (userId) => {
    // Disconnect existing socket first
    if (get().socket) {
      get().socket?.close();
    }

    const socket = io(SOCKET_URL, {
      query: { userId },
    });

    socket.on("getOnlineUsers", (users: string[]) => {
      set({ onlineUsers: users });
    });

    set({ socket });
  },
  disconnectSocket: () => {
    if (get().socket) {
      get().socket?.close();
      set({ socket: null });
    }
  },
}));

export default useSocketStore;
