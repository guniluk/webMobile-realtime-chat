import { create } from "zustand";
import io from "socket.io-client";

const useSocketStore = create((set, get) => ({
  socket: null,
  onlineUsers: [],

  connectSocket: (userId) => {
    const socketUrl =
      import.meta.env.MODE === "production" ? "/" : "http://localhost:3000";

    // Disconnect existing socket first
    if (get().socket) {
      get().socket.close();
    }

    const socket = io(socketUrl, {
      query: { userId },
    });

    socket.on("getOnlineUsers", (users) => {
      set({ onlineUsers: users });
    });

    set({ socket });
  },

  disconnectSocket: () => {
    if (get().socket) {
      get().socket.close();
      set({ socket: null });
    }
  },
}));

export default useSocketStore;
