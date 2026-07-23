import { useEffect, useState, useRef, useCallback, memo } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useNavigation } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch } from '../lib/api';
import { formatMessageTime, triggerHaptic } from '../lib/utils';
import { useThemeColors } from '../constants/theme';
import useUserStore from '../store/userStore';
import useSocketStore from '../store/socketStore';
import useMessageStore, { Message } from '../store/messageStore';

interface MessageBubbleProps {
  item: Message;
  currentUserId?: string;
}

const MessageBubble = memo(({ item, currentUserId }: MessageBubbleProps) => {
  const colors = useThemeColors();

  const senderId =
    typeof item.sender === 'object' && item.sender !== null
      ? String((item.sender as any)._id || '')
      : String(item.sender || '');

  const isMe = Boolean(currentUserId) && String(senderId) === String(currentUserId);
  const timeString = formatMessageTime(item.createdAt);

  return (
    <View style={[styles.msgWrapper, isMe ? styles.myMsgWrapper : styles.theirMsgWrapper]}>
      <View
        style={[
          styles.bubble,
          isMe
            ? { backgroundColor: colors.primary }
            : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
        ]}
      >
        {Boolean(item.text) ? (
          <Text style={[styles.msgText, isMe ? { color: '#FFF' } : { color: colors.textSub }]}>
            {item.text}
          </Text>
        ) : null}
        {Boolean(item.image) ? (
          <Image source={{ uri: item.image }} style={styles.attachedImage} resizeMode="cover" />
        ) : null}
      </View>
      <View style={styles.msgFooter}>
        <Text style={[styles.timeText, { color: colors.textSubtle }]}>{timeString}</Text>
        {isMe && Boolean(item.seen) ? (
          <Ionicons
            name="checkmark-done-sharp"
            size={14}
            color={colors.primary}
            style={{ marginLeft: 2 }}
          />
        ) : null}
      </View>
    </View>
  );
});

MessageBubble.displayName = 'MessageBubble';

const getSingleParam = (param?: string | string[]): string => {
  if (Array.isArray(param)) return param[0] || '';
  return param || '';
};

export default function ChatRoomScreen() {
  const params = useLocalSearchParams<{
    conversationId?: string;
    userId?: string;
    username?: string;
    profilePic?: string;
  }>();
  const navigation = useNavigation();

  const { user } = useUserStore();
  const { socket } = useSocketStore();
  const {
    selectedConversation,
    setSelectedConversation,
    messages,
    setMessages,
    setConversations,
  } = useMessageStore();
  const colors = useThemeColors();

  const targetUserId = getSingleParam(params.userId) || selectedConversation?.userId || '';
  const conversationId = getSingleParam(params.conversationId) || selectedConversation?.conversationId || '';
  const targetUsername = getSingleParam(params.username) || selectedConversation?.username || 'Chat';

  useEffect(() => {
    if (targetUsername) {
      navigation.setOptions({ title: targetUsername });
    }
  }, [targetUsername, navigation]);

  const [loading, setLoading] = useState(true);
  const [inputText, setInputText] = useState('');
  const [imageFile, setImageFile] = useState('');
  const [sendLoading, setSendLoading] = useState(false);

  const flatListRef = useRef<FlatList<Message>>(null);

  const scrollToBottom = useCallback((animated = true) => {
    setTimeout(() => {
      if (flatListRef.current) {
        try {
          flatListRef.current.scrollToEnd({ animated });
        } catch {
          // Ignore scroll errors
        }
      }
    }, 100);
  }, []);

  // Fetch Chat Messages when entering or targetUserId changes
  useEffect(() => {
    let isCancelled = false;

    const loadChatMessages = async () => {
      if (!targetUserId) {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const data = await apiFetch(`/api/messages/${targetUserId}`);
        if (!isCancelled) {
          if (Array.isArray(data)) {
            setMessages(data);
          } else {
            console.warn('API returned non-array for messages:', data);
            setMessages([]);
          }
        }

        // Non-blocking call to mark messages as seen
        apiFetch(`/api/messages/seen/${targetUserId}`, { method: 'PUT' })
          .then(() => {
            if (!isCancelled && conversationId) {
              setConversations((prev) =>
                prev.map((c) => {
                  if (c._id === conversationId) {
                    return {
                      ...c,
                      lastMessage: { ...c.lastMessage, seen: true },
                    };
                  }
                  return c;
                })
              );
            }
          })
          .catch((e) => console.log('Mark seen error:', e));
      } catch (e) {
        console.error('Error fetching chat messages:', e);
        if (!isCancelled) setMessages([]);
      } finally {
        if (!isCancelled) {
          setLoading(false);
          scrollToBottom(false);
        }
      }
    };

    loadChatMessages();

    return () => {
      isCancelled = true;
    };
  }, [targetUserId, conversationId, setMessages, setConversations, scrollToBottom]);

  // Socket listeners for real-time messages
  useEffect(() => {
    if (!socket || !targetUserId) return;

    const handleNewMessage = (message: Message) => {
      const msgSenderId =
        typeof message.sender === 'object' && message.sender !== null
          ? String((message.sender as any)._id || '')
          : String(message.sender || '');

      if (String(msgSenderId) === String(targetUserId)) {
        setMessages((prev) => {
          if (prev.some((m) => m._id === message._id)) return prev;
          return [...prev, message];
        });
        triggerHaptic('success');
        scrollToBottom(true);

        apiFetch(`/api/messages/seen/${targetUserId}`, { method: 'PUT' }).catch(() => {});

        setConversations((prev) =>
          prev.map((c) => {
            if (c._id === message.conversationId) {
              return {
                ...c,
                lastMessage: {
                  text: message.text || '📷 Sent an image',
                  sender: String(msgSenderId),
                  seen: true,
                },
              };
            }
            return c;
          })
        );
      } else {
        triggerHaptic('light');
      }
    };

    const handleMessagesSeen = ({ conversationId: seenConvId }: { conversationId: string }) => {
      if (conversationId === seenConvId) {
        setMessages((prev) =>
          prev.map((msg) => (!msg.seen ? { ...msg, seen: true } : msg))
        );

        setConversations((prev) =>
          prev.map((c) => {
            if (c._id === seenConvId) {
              return {
                ...c,
                lastMessage: {
                  ...c.lastMessage,
                  seen: true,
                },
              };
            }
            return c;
          })
        );
      }
    };

    socket.on('newMessage', handleNewMessage);
    socket.on('messagesSeen', handleMessagesSeen);

    return () => {
      socket.off('newMessage', handleNewMessage);
      socket.off('messagesSeen', handleMessagesSeen);
    };
  }, [socket, targetUserId, conversationId, setMessages, setConversations, scrollToBottom]);

  const pickImage = useCallback(async () => {
    triggerHaptic('light');
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'App needs access to your gallery to send photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets && result.assets[0].base64) {
      setImageFile(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  }, []);

  const handleSendMessage = useCallback(async () => {
    if (!inputText.trim() && !imageFile) return;
    if (!targetUserId) return;

    triggerHaptic('light');
    setSendLoading(true);
    try {
      const data = await apiFetch('/api/messages', {
        method: 'POST',
        body: {
          recipientId: targetUserId,
          message: inputText.trim(),
          img: imageFile,
        },
      });

      if (data.error) {
        Alert.alert('Error', data.error);
        return;
      }

      setMessages((prev) => [...prev, data]);
      setInputText('');
      setImageFile('');
      scrollToBottom(true);

      setConversations((prev) =>
        prev.map((c) => {
          if (c._id === conversationId || c._id.startsWith('temp-')) {
            return {
              ...c,
              _id: data.conversationId,
              lastMessage: {
                text: data.text || '📷 Sent an image',
                sender: user?._id || '',
                seen: true,
              },
            };
          }
          return c;
        })
      );

      if (conversationId.startsWith('temp-')) {
        setSelectedConversation({
          conversationId: data.conversationId,
          userId: targetUserId,
          username: targetUsername,
          profilePic: getSingleParam(params.profilePic) || selectedConversation?.profilePic || '',
        });
      }
    } catch (err) {
      console.error('Error sending message:', err);
      Alert.alert('Error', 'Failed to send message.');
    } finally {
      setSendLoading(false);
    }
  }, [
    inputText,
    imageFile,
    targetUserId,
    conversationId,
    targetUsername,
    user?._id,
    params.profilePic,
    selectedConversation,
    setMessages,
    setConversations,
    setSelectedConversation,
    scrollToBottom,
  ]);

  const renderMessageItem = useCallback(
    ({ item }: { item: Message }) => (
      <MessageBubble item={item} currentUserId={user?._id} />
    ),
    [user?._id]
  );

  const keyExtractor = useCallback(
    (item: Message, index: number) => item._id || `msg-${index}`,
    []
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      style={[styles.container, { backgroundColor: colors.bg }]}
    >
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <View style={styles.chatArea}>
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessageItem}
            keyExtractor={keyExtractor}
            contentContainerStyle={styles.messagesList}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={15}
            maxToRenderPerBatch={15}
            windowSize={10}
            removeClippedSubviews={Platform.OS === 'android'}
            onContentSizeChange={() => scrollToBottom(true)}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Ionicons name="chatbubbles-outline" size={48} color={colors.textSubtle} />
                <Text style={[styles.emptyText, { color: colors.textSubtle }]}>
                  No messages yet. Send a message to start conversation!
                </Text>
              </View>
            }
          />

          {Boolean(imageFile) ? (
            <View style={[styles.previewContainer, { borderColor: colors.borderSub }]}>
              <Image source={{ uri: imageFile }} style={styles.previewImage} />
              <TouchableOpacity onPress={() => setImageFile('')} style={styles.removePreview}>
                <Ionicons name="close" size={16} color="#FFF" />
              </TouchableOpacity>
            </View>
          ) : null}

          <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TouchableOpacity onPress={pickImage} style={styles.iconBtn} activeOpacity={0.7}>
              <Ionicons name="image-outline" size={24} color={colors.primary} />
            </TouchableOpacity>

            <TextInput
              style={[
                styles.textInput,
                { color: colors.text, backgroundColor: colors.cardSub, borderColor: colors.border },
              ]}
              placeholder="Type a message..."
              placeholderTextColor={colors.textSubtle}
              value={inputText}
              onChangeText={setInputText}
              multiline
              autoCapitalize="none"
            />

            <TouchableOpacity
              style={[styles.sendBtn, { backgroundColor: colors.primary }]}
              onPress={handleSendMessage}
              disabled={sendLoading || (!inputText.trim() && !imageFile)}
              activeOpacity={0.8}
            >
              {sendLoading ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                <Ionicons name="paper-plane" size={18} color="#FFF" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    paddingVertical: 60,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
  chatArea: {
    flex: 1,
  },
  messagesList: {
    padding: 16,
    paddingBottom: 24,
  },
  msgWrapper: {
    marginVertical: 6,
    maxWidth: '75%',
  },
  myMsgWrapper: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  theirMsgWrapper: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    elevation: 1,
  },
  msgText: {
    fontSize: 14,
    lineHeight: 20,
  },
  attachedImage: {
    width: 200,
    height: 150,
    borderRadius: 10,
    marginTop: 6,
  },
  msgFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  timeText: {
    fontSize: 10,
  },
  previewContainer: {
    position: 'relative',
    height: 100,
    width: 100,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  removePreview: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.6)',
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderTopWidth: 1,
    gap: 10,
  },
  iconBtn: {
    padding: 4,
  },
  textInput: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 14,
    maxHeight: 100,
    borderWidth: 1,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
