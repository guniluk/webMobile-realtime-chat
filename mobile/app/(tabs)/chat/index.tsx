import { useEffect, useState, useCallback } from 'react';
import { useFocusEffect } from 'expo-router';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch } from '../../../lib/api';
import useUserStore from '../../../store/userStore';
import useSocketStore from '../../../store/socketStore';
import useMessageStore, { Conversation } from '../../../store/messageStore';

export default function ChatListScreen() {
  const router = useRouter();
  const { user } = useUserStore();
  const { socket, onlineUsers } = useSocketStore();
  const {
    conversations,
    setConversations,
    setSelectedConversation,
    setMessages,
  } = useMessageStore();

  // Reset selected conversation whenever this screen comes into focus
  useFocusEffect(
    useCallback(() => {
      setSelectedConversation(null);
      setMessages([]);
    }, [setSelectedConversation, setMessages]),
  );

  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchLoading, setSearchLoading] = useState(false);

  const fetchConversationsList = async () => {
    try {
      const data = await apiFetch('/api/messages/conversations');
      if (data.error) {
        throw new Error(data.error);
      }
      setConversations(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchConversationsList();
    }
  }, [user]);

  // Listen for socket events to update conversations list in real-time
  useEffect(() => {
    if (!socket || !user) return;

    const handleNewMessage = (message: any) => {
      setConversations((prev) => {
        if (!Array.isArray(prev)) return [];
        const hasConv = prev.some((c) => c._id === message.conversationId);
        if (hasConv) {
          return prev.map((conv) => {
            if (conv._id === message.conversationId) {
              return {
                ...conv,
                lastMessage: {
                  text: message.text || 'sent an image',
                  sender: message.sender,
                  seen: false,
                },
              };
            }
            return conv;
          });
        } else {
          fetchConversationsList();
          return prev;
        }
      });
    };

    const handleMessagesSeen = ({ conversationId }: { conversationId: string }) => {
      setConversations((prev) => {
        if (!Array.isArray(prev)) return [];
        return prev.map((conv) => {
          if (conv._id === conversationId) {
            return {
              ...conv,
              lastMessage: {
                ...conv.lastMessage,
                seen: true,
              },
            };
          }
          return conv;
        });
      });
    };

    socket.on('newMessage', handleNewMessage);
    socket.on('messagesSeen', handleMessagesSeen);

    return () => {
      socket.off('newMessage', handleNewMessage);
      socket.off('messagesSeen', handleMessagesSeen);
    };
  }, [socket, user]);

  const handleSearchUser = async () => {
    if (!searchTerm.trim()) return;
    setSearchLoading(true);

    try {
      const searchedUser = await apiFetch(`/api/users/profile/${searchTerm.trim()}`);
      if (searchedUser.error) {
        Alert.alert('Not Found', 'Cannot find user with this username.');
        return;
      }

      if (searchedUser._id === user?._id) {
        Alert.alert('Error', 'You cannot chat with yourself.');
        return;
      }

      // Check if conversation already exists in active list
      const existingConv = conversations.find(
        (c) => c.participants[0]?._id === searchedUser._id,
      );

      if (existingConv) {
        setSelectedConversation({
          conversationId: existingConv._id,
          userId: searchedUser._id,
          username: searchedUser.username,
          profilePic: searchedUser.profilePic,
        });
        setSearchTerm('');
        router.push('/chat-room');
        return;
      }

      // Create dummy temp conversation
      const tempId = `temp-${Date.now()}`;
      const mockConv = {
        _id: tempId,
        participants: [searchedUser],
        lastMessage: {
          text: '',
          sender: '',
          seen: false,
        },
      };

      setConversations([mockConv, ...conversations]);
      setSelectedConversation({
        conversationId: tempId,
        userId: searchedUser._id,
        username: searchedUser.username,
        profilePic: searchedUser.profilePic,
      });
      setSearchTerm('');
      router.push('/chat-room');
    } catch (err) {
      console.error(err);
    } finally {
      setSearchLoading(false);
    }
  };

  const renderConversationItem = ({ item }: { item: Conversation }) => {
    const targetUser = item.participants[0];
    if (!targetUser) return null;

    const isOnline = onlineUsers.includes(targetUser._id);
    const isUnseen =
      item.lastMessage?.sender !== user?._id && !item.lastMessage?.seen;

    return (
      <TouchableOpacity
        style={styles.chatCard}
        activeOpacity={0.8}
        onPress={() => {
          setSelectedConversation({
            conversationId: item._id,
            userId: targetUser._id,
            username: targetUser.username,
            profilePic: targetUser.profilePic,
          });
          router.push('/chat-room');
        }}
      >
        <View style={styles.avatarContainer}>
          <Image source={{ uri: targetUser.profilePic || 'https://via.placeholder.com/150' }} style={styles.avatar} />
          {isOnline && <View style={styles.onlineBadge} />}
        </View>

        <View style={styles.chatDetails}>
          <Text style={styles.name}>{targetUser.username}</Text>
          <Text
            style={[styles.lastMsg, isUnseen && styles.unseenMsg]}
            numberOfLines={1}
          >
            {item.lastMessage?.text || 'Start chatting...'}
          </Text>
        </View>

        {isUnseen && <View style={styles.unseenBadge} />}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Search Block */}
      <View style={styles.searchBox}>
        <TextInput
          style={styles.searchInput}
          placeholder="Enter username to start chat..."
          placeholderTextColor="#718096"
          value={searchTerm}
          onChangeText={setSearchTerm}
          autoCapitalize="none"
        />
        <TouchableOpacity style={styles.searchBtn} onPress={handleSearchUser} disabled={searchLoading}>
          {searchLoading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Ionicons name="search" size={20} color="#fff" />
          )}
        </TouchableOpacity>
      </View>

      {/* Conversations List */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#3182ce" />
        </View>
      ) : (
        <FlatList
          data={conversations}
          renderItem={renderConversationItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No active conversations yet.</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  searchBox: {
    flexDirection: 'row',
    backgroundColor: '#1a1a1a',
    margin: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#2d3748',
    paddingHorizontal: 16,
    alignItems: 'center',
    height: 50,
  },
  searchInput: {
    flex: 1,
    color: '#fff',
    fontSize: 14,
  },
  searchBtn: {
    backgroundColor: '#3182ce',
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContainer: {
    paddingHorizontal: 12,
  },
  chatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderColor: '#2d3748',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: '#4a5568',
  },
  onlineBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 13,
    height: 13,
    borderRadius: 6.5,
    backgroundColor: '#48bb78',
    borderWidth: 2.5,
    borderColor: '#121212',
  },
  chatDetails: {
    flex: 1,
    marginLeft: 14,
  },
  name: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  lastMsg: {
    color: '#718096',
    fontSize: 13,
    marginTop: 4,
  },
  unseenMsg: {
    color: '#fff',
    fontWeight: 'bold',
  },
  unseenBadge: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#e53e3e',
    marginHorizontal: 10,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#718096',
    textAlign: 'center',
    fontSize: 15,
  },
});
