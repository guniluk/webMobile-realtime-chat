import { useEffect, useState, useCallback } from "react";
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
  RefreshControl,
  Platform,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { apiFetch } from "../../../lib/api";
import { triggerHaptic, getAvatarSource } from "../../../lib/utils";
import { useThemeColors } from "../../../constants/theme";
import useUserStore from "../../../store/userStore";
import useSocketStore from "../../../store/socketStore";
import useMessageStore, { Conversation } from "../../../store/messageStore";
import { ChatItem } from "../../../components/ChatItem";

export default function ChatListScreen() {
  const router = useRouter();
  const { user } = useUserStore();
  const { socket, onlineUsers } = useSocketStore();
  const { conversations, setConversations, setSelectedConversation } =
    useMessageStore();
  const colors = useThemeColors();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);

  const fetchConversationsList = useCallback(async () => {
    try {
      const data = await apiFetch("/api/messages/conversations");
      if (data.error) {
        throw new Error(data.error);
      }
      setConversations(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [setConversations]);

  useFocusEffect(
    useCallback(() => {
      if (user) {
        fetchConversationsList();
      }
    }, [user, fetchConversationsList]),
  );

  useEffect(() => {
    if (user) {
      fetchConversationsList();
    }
  }, [user, fetchConversationsList]);

  // Live search users when input query length >= 3
  useEffect(() => {
    const query = searchTerm.trim();
    if (query.length < 3) {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }

    setSearchLoading(true);
    const timer = setTimeout(async () => {
      try {
        const results = await apiFetch(
          `/api/users/search?query=${encodeURIComponent(query)}`,
        );
        if (Array.isArray(results)) {
          setSearchResults(results);
        } else {
          setSearchResults([]);
        }
      } catch (err) {
        console.error("Error searching users:", err);
        setSearchResults([]);
      } finally {
        setSearchLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleRefresh = useCallback(() => {
    triggerHaptic("light");
    setRefreshing(true);
    fetchConversationsList();
  }, [fetchConversationsList]);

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
                  text: message.text || "📷 Sent an image",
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

    const handleMessagesSeen = ({
      conversationId,
    }: {
      conversationId: string;
    }) => {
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

    socket.on("newMessage", handleNewMessage);
    socket.on("messagesSeen", handleMessagesSeen);

    return () => {
      socket.off("newMessage", handleNewMessage);
      socket.off("messagesSeen", handleMessagesSeen);
    };
  }, [socket, user, fetchConversationsList, setConversations]);

  const handleSelectSearchedUser = useCallback(
    (targetUser: any) => {
      triggerHaptic("light");
      if (targetUser._id === user?._id) {
        Alert.alert("Notice", "You cannot open a chat room with yourself.");
        return;
      }

      const existingConv = conversations.find(
        (c) => c.participants[0]?._id === targetUser._id,
      );

      if (existingConv) {
        setSelectedConversation({
          conversationId: existingConv._id,
          userId: targetUser._id,
          username: targetUser.username,
          profilePic: targetUser.profilePic,
        });
        setSearchTerm("");
        setSearchResults([]);
        router.push({
          pathname: "/chat-room",
          params: {
            conversationId: existingConv._id,
            userId: targetUser._id,
            username: targetUser.username,
            profilePic: targetUser.profilePic,
          },
        });
        return;
      }

      const tempId = `temp-${Date.now()}`;
      const mockConv = {
        _id: tempId,
        participants: [targetUser],
        lastMessage: {
          text: "",
          sender: "",
          seen: false,
        },
      };

      setConversations([mockConv, ...conversations]);
      setSelectedConversation({
        conversationId: tempId,
        userId: targetUser._id,
        username: targetUser.username,
        profilePic: targetUser.profilePic,
      });
      setSearchTerm("");
      setSearchResults([]);
      router.push({
        pathname: "/chat-room",
        params: {
          conversationId: tempId,
          userId: targetUser._id,
          username: targetUser.username,
          profilePic: targetUser.profilePic,
        },
      });
    },
    [
      user?._id,
      conversations,
      setSelectedConversation,
      setConversations,
      router,
    ],
  );

  const handleSelectConversation = useCallback(
    (item: Conversation) => {
      const targetUser = item.participants[0];
      if (!targetUser) return;
      setSelectedConversation({
        conversationId: item._id,
        userId: targetUser._id,
        username: targetUser.username,
        profilePic: targetUser.profilePic,
      });
      router.push({
        pathname: "/chat-room",
        params: {
          conversationId: item._id,
          userId: targetUser._id,
          username: targetUser.username,
          profilePic: targetUser.profilePic,
        },
      });
    },
    [setSelectedConversation, router],
  );

  const renderConversationItem = useCallback(
    ({ item }: { item: Conversation }) => {
      const targetUser = item.participants[0];
      const isOnline = targetUser
        ? onlineUsers.includes(targetUser._id)
        : false;
      return (
        <ChatItem
          item={item}
          currentUserId={user?._id}
          isOnline={isOnline}
          onSelect={handleSelectConversation}
        />
      );
    },
    [onlineUsers, user?._id, handleSelectConversation],
  );

  const isSearchActive = searchTerm.trim().length >= 3;

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View
        style={[
          styles.searchBox,
          { backgroundColor: colors.card, borderColor: colors.border },
        ]}
      >
        <Ionicons
          name="search-outline"
          size={20}
          color={colors.textSubtle}
          style={{ marginRight: 8 }}
        />
        <TextInput
          style={[styles.searchInput, { color: colors.text }]}
          placeholder="Search user (min. 3 characters)..."
          placeholderTextColor={colors.textSubtle}
          value={searchTerm}
          onChangeText={setSearchTerm}
          autoCapitalize="none"
        />
        {searchTerm ? (
          <TouchableOpacity
            onPress={() => {
              setSearchTerm("");
              setSearchResults([]);
            }}
            style={{ padding: 4 }}
          >
            <Ionicons name="close-circle" size={18} color={colors.textSubtle} />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Show Realtime Search Results when query >= 3 */}
      {isSearchActive ? (
        <View style={styles.searchResultsSection}>
          <Text
            style={[styles.searchResultsTitle, { color: colors.textMuted }]}
          >
            Matching Users ({searchResults.length})
          </Text>
          {searchLoading ? (
            <ActivityIndicator
              color={colors.primary}
              style={{ marginVertical: 20 }}
            />
          ) : searchResults.length === 0 ? (
            <View style={styles.emptySearchResult}>
              <Text
                style={[styles.emptySearchText, { color: colors.textSubtle }]}
              >
                {`No users found matching "${searchTerm.trim()}".`}
              </Text>
            </View>
          ) : (
            <FlatList
              data={searchResults}
              keyExtractor={(item) => item._id}
              contentContainerStyle={{
                paddingHorizontal: 16,
                paddingBottom: 24,
              }}
              renderItem={({ item }) => {
                const isOnline = onlineUsers.includes(item._id);
                return (
                  <TouchableOpacity
                    style={[
                      styles.searchCard,
                      {
                        backgroundColor: colors.card,
                        borderColor: colors.border,
                      },
                    ]}
                    activeOpacity={0.8}
                    onPress={() => handleSelectSearchedUser(item)}
                  >
                    <View style={styles.avatarContainer}>
                      <Image
                        source={getAvatarSource(item.profilePic)}
                        style={[
                          styles.searchAvatar,
                          { borderColor: colors.borderSub },
                        ]}
                      />
                      {isOnline ? (
                        <View
                          style={[
                            styles.onlineBadge,
                            {
                              backgroundColor: colors.success,
                              borderColor: colors.card,
                            },
                          ]}
                        />
                      ) : null}
                    </View>
                    <View style={styles.searchInfo}>
                      <Text
                        style={[styles.searchUsername, { color: colors.text }]}
                      >
                        @{item.username}
                      </Text>
                      <Text
                        style={[styles.searchName, { color: colors.textMuted }]}
                      >
                        {item.name}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.startChatBadge,
                        { backgroundColor: colors.primaryMuted },
                      ]}
                    >
                      <Ionicons
                        name="chatbubble-ellipses"
                        size={16}
                        color={colors.primary}
                      />
                      <Text
                        style={[
                          styles.startChatText,
                          { color: colors.primary },
                        ]}
                      >
                        Chat
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </View>
      ) : /* Regular Conversations List */
      loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={conversations}
          renderItem={renderConversationItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContainer}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={10}
          removeClippedSubviews={Platform.OS === "android"}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <View
                style={[
                  styles.emptyIconCircle,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Ionicons
                  name="chatbubbles-outline"
                  size={40}
                  color={colors.textSubtle}
                />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No Conversations Yet
              </Text>
              <Text style={[styles.emptySubtext, { color: colors.textSubtle }]}>
                Type 3 or more characters in the search box above to find people
                and start chatting!
              </Text>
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
  },
  searchBox: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 16,
    alignItems: "center",
    height: 48,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  searchResultsSection: {
    flex: 1,
  },
  searchResultsTitle: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 10,
  },
  emptySearchResult: {
    padding: 30,
    alignItems: "center",
  },
  emptySearchText: {
    fontSize: 14,
    textAlign: "center",
  },
  searchCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 18,
    marginVertical: 4,
    borderWidth: 1,
    gap: 12,
  },
  searchAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
  },
  searchInfo: {
    flex: 1,
  },
  searchUsername: {
    fontSize: 15,
    fontWeight: "700",
  },
  searchName: {
    fontSize: 12,
    marginTop: 2,
  },
  startChatBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 14,
  },
  startChatText: {
    fontSize: 13,
    fontWeight: "700",
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  avatarContainer: {
    position: "relative",
  },
  onlineBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2.5,
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    padding: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    borderWidth: 1,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginBottom: 6,
  },
  emptySubtext: {
    textAlign: "center",
    fontSize: 14,
    lineHeight: 20,
  },
});
