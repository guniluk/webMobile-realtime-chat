import { useEffect, useState, useRef } from 'react';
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
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch } from '../lib/api';
import useUserStore from '../store/userStore';
import useSocketStore from '../store/socketStore';
import useMessageStore, { Message } from '../store/messageStore';

const formatMessageTime = (createdAt: string) => {
  const messageDate = new Date(createdAt);
  const now = new Date();
  const diffInMs = now.getTime() - messageDate.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInDays >= 1) {
    return `${diffInDays}d`;
  } else {
    return messageDate.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }
};

export default function ChatRoomScreen() {
  const router = useRouter();
  const { user } = useUserStore();
  const { socket } = useSocketStore();
  const {
    selectedConversation,
    messages,
    setMessages,
    setConversations,
  } = useMessageStore();

  const [loading, setLoading] = useState(true);
  const [inputText, setInputText] = useState('');
  const [imageFile, setImageFile] = useState('');
  const [sendLoading, setSendLoading] = useState(false);

  const flatListRef = useRef<FlatList>(null);

  // Trigger Haptics on new messages
  const triggerHaptic = () => {
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      console.log('Haptics not supported or error:', e);
    }
  };

  const fetchChatMessages = async () => {
    if (!selectedConversation) return;
    try {
      const data = await apiFetch(`/api/messages/${selectedConversation.userId}`);
      if (data.error) throw new Error(data.error);

      setMessages(data);

      // Mark seen in database
      await apiFetch(`/api/messages/seen/${selectedConversation.userId}`, {
        method: 'PUT',
      });

      // Update conversations locally
      setConversations((prev) =>
        prev.map((c) => {
          if (c._id === selectedConversation.conversationId) {
            return {
              ...c,
              lastMessage: { ...c.lastMessage, seen: true },
            };
          }
          return c;
        }),
      );
    } finally {
      setLoading(false);
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: false });
      }, 100);
    }
  };

  // Clean up selected conversation and messages when unmounting the chat room
  useEffect(() => {
    return () => {
      setSelectedConversation(null);
      setMessages([]);
    };
  }, [setSelectedConversation, setMessages]);

  useEffect(() => {
    fetchChatMessages();
  }, [selectedConversation]);

  // Listen socket events
  useEffect(() => {
    if (!socket || !selectedConversation) return;

    const handleNewMessage = (message: Message) => {
      if (message.sender === selectedConversation.userId) {
        setMessages((prev) => [...prev, message]);
        triggerHaptic();

        // Mark as seen
        apiFetch(`/api/messages/seen/${selectedConversation.userId}`, {
          method: 'PUT',
        });

        // Update local conversations list
        setConversations((prev) =>
          prev.map((c) => {
            if (c._id === message.conversationId) {
              return {
                ...c,
                lastMessage: {
                  text: message.text || 'sent an image',
                  sender: message.sender,
                  seen: true,
                },
              };
            }
            return c;
          }),
        );
      } else {
        triggerHaptic();
      }
    };

    const handleMessagesSeen = ({ conversationId }: { conversationId: string }) => {
      if (selectedConversation.conversationId === conversationId) {
        setMessages((prev) =>
          prev.map((msg) => (!msg.seen ? { ...msg, seen: true } : msg)),
        );

        // Update local conversations list
        setConversations((prev) =>
          prev.map((c) => {
            if (c._id === conversationId) {
              return {
                ...c,
                lastMessage: {
                  ...c.lastMessage,
                  seen: true,
                },
              };
            }
            return c;
          }),
        );
      }
    };

    socket.on('newMessage', handleNewMessage);
    socket.on('messagesSeen', handleMessagesSeen);

    return () => {
      socket.off('newMessage', handleNewMessage);
      socket.off('messagesSeen', handleMessagesSeen);
    };
  }, [socket, selectedConversation]);

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'Cozy Room needs access to your gallery to send photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setImageFile(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() && !imageFile) return;
    if (!selectedConversation) return;

    setSendLoading(true);
    try {
      const data = await apiFetch('/api/messages', {
        method: 'POST',
        body: {
          recipientId: selectedConversation.userId,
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

      // Update local conversations list
      setConversations((prev) =>
        prev.map((c) => {
          if (c._id === selectedConversation.conversationId || c._id.startsWith('temp-')) {
            return {
              ...c,
              _id: data.conversationId, // Update actual conversation id
              lastMessage: {
                text: data.text || 'sent an image',
                sender: user?._id || '',
                seen: true,
              },
            };
          }
          return c;
        }),
      );

      // Auto update active temp conversation id
      if (selectedConversation.conversationId.startsWith('temp-')) {
        selectedConversation.conversationId = data.conversationId;
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to send message.');
    } finally {
      setSendLoading(false);
    }
  };

  const renderMessageItem = ({ item }: { item: Message }) => {
    const isMe = item.sender === user?._id;
    const timeString = formatMessageTime(item.createdAt);

    return (
      <View style={[styles.msgWrapper, isMe ? styles.myMsgWrapper : styles.theirMsgWrapper]}>
        <View style={[styles.bubble, isMe ? styles.myBubble : styles.theirBubble]}>
          {item.text !== '' && <Text style={[styles.msgText, isMe ? styles.myText : styles.theirText]}>{item.text}</Text>}
          {item.image && (
            <Image source={{ uri: item.image }} style={styles.attachedImage} resizeMode="cover" />
          )}
        </View>
        <View style={styles.msgFooter}>
          <Text style={styles.timeText}>{timeString}</Text>
          {isMe && item.seen && (
            <Ionicons
              name="checkmark-done-sharp"
              size={14}
              color="#3182ce"
              style={{ marginLeft: 2 }}
            />
          )}
        </View>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      style={styles.container}
    >
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#3182ce" />
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessageItem}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.messagesList}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
          />

          {imageFile !== '' && (
            <View style={styles.previewContainer}>
              <Image source={{ uri: imageFile }} style={styles.previewImage} />
              <TouchableOpacity onPress={() => setImageFile('')} style={styles.removePreview}>
                <Ionicons name="close" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          )}

          {/* Footer Input */}
          <View style={styles.inputContainer}>
            <TouchableOpacity onPress={pickImage} style={styles.iconBtn}>
              <Ionicons name="image-outline" size={24} color="#3182ce" />
            </TouchableOpacity>

            <TextInput
              style={styles.textInput}
              placeholder="Type a message..."
              placeholderTextColor="#718096"
              value={inputText}
              onChangeText={setInputText}
              multiline
            />

            <TouchableOpacity
              style={styles.sendBtn}
              onPress={handleSendMessage}
              disabled={sendLoading || (!inputText.trim() && !imageFile)}
            >
              {sendLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Ionicons name="paper-plane" size={20} color="#fff" />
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
    backgroundColor: '#121212',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  myBubble: {
    backgroundColor: '#3182ce',
    borderBottomRightRadius: 2,
  },
  theirBubble: {
    backgroundColor: '#2d3748',
    borderBottomLeftRadius: 2,
  },
  msgText: {
    fontSize: 14,
    lineHeight: 20,
  },
  myText: {
    color: '#fff',
  },
  theirText: {
    color: '#e2e8f0',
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
    color: '#718096',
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
    borderColor: '#4a5568',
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
    backgroundColor: '#1a1a1a',
    borderTopWidth: 1,
    borderColor: '#2d3748',
    gap: 10,
  },
  iconBtn: {
    padding: 4,
  },
  textInput: {
    flex: 1,
    color: '#fff',
    backgroundColor: '#2d3748',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 14,
    maxHeight: 100,
  },
  sendBtn: {
    backgroundColor: '#3182ce',
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
