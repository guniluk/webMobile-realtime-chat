import { create } from 'zustand';

export interface Participant {
  _id: string;
  username: string;
  profilePic: string;
  name: string;
}

export interface Conversation {
  _id: string;
  participants: Participant[];
  lastMessage: {
    text: string;
    sender: string;
    seen: boolean;
  };
}

export interface Message {
  _id: string;
  conversationId: string;
  sender: string;
  recipient: string;
  text: string;
  image?: string;
  seen: boolean;
  createdAt: string;
}

export interface SelectedConversation {
  conversationId: string;
  userId: string;
  username: string;
  profilePic: string;
}

interface MessageState {
  conversations: Conversation[];
  selectedConversation: SelectedConversation | null;
  messages: Message[];
  setConversations: (conversations: Conversation[] | ((prev: Conversation[]) => Conversation[])) => void;
  setSelectedConversation: (selectedConversation: SelectedConversation | null) => void;
  setMessages: (messages: Message[] | ((prev: Message[]) => Message[])) => void;
}

const useMessageStore = create<MessageState>((set) => ({
  conversations: [],
  selectedConversation: null,
  messages: [],
  setConversations: (conversations) =>
    set((state) => ({
      conversations:
        typeof conversations === 'function'
          ? conversations(state.conversations)
          : conversations,
    })),
  setSelectedConversation: (selectedConversation) => set({ selectedConversation }),
  setMessages: (messages) =>
    set((state) => ({
      messages:
        typeof messages === 'function' ? messages(state.messages) : messages,
    })),
}));

export default useMessageStore;
