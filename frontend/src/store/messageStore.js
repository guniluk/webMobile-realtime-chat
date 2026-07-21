import { create } from "zustand";

const useMessageStore = create((set) => ({
  conversations: [],
  selectedConversation: null, // { _id, userId, username, profilePic }
  messages: [],
  setConversations: (conversations) =>
    set((state) => ({
      conversations:
        typeof conversations === "function"
          ? conversations(state.conversations)
          : conversations,
    })),
  setSelectedConversation: (selectedConversation) =>
    set({ selectedConversation }),
  setMessages: (messages) =>
    set((state) => ({
      messages:
        typeof messages === "function" ? messages(state.messages) : messages,
    })),
  fetchConversations: async () => {
    try {
      const res = await fetch("/api/messages/conversations");
      const data = await res.json();
      if (!data.error && Array.isArray(data)) {
        set({ conversations: data });
      }
    } catch (error) {
      console.error(error);
    }
  },
}));

export default useMessageStore;
