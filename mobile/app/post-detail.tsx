import { useEffect, useState } from 'react';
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
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch } from '../lib/api';
import useUserStore from '../store/userStore';
import { Post, Reply } from '../store/postStore';

interface DetailPost extends Omit<Post, 'postedBy'> {
  postedBy: any;
  ownerUsername?: string;
  ownerAvatar?: string;
}

export default function PostDetailScreen() {
  const router = useRouter();
  const { pid } = useLocalSearchParams();
  const { user } = useUserStore();

  const [post, setPost] = useState<DetailPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);

  const fetchSinglePost = async () => {
    try {
      const data = await apiFetch(`/api/posts/${pid}`);
      if (data.error) {
        Alert.alert('Error', data.error);
        return;
      }

      // Fetch owner metadata
      if (typeof data.postedBy === 'object' && data.postedBy !== null) {
        data.ownerUsername = data.postedBy.username;
        data.ownerAvatar = data.postedBy.profilePic;
      } else {
        const owner = await apiFetch(`/api/users/profile/${data.postedBy}`);
        if (!owner.error) {
          data.ownerUsername = owner.username;
          data.ownerAvatar = owner.profilePic;
        }
      }

      setPost(data);
    } catch (e) {
      console.log('Error fetching post detail:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (pid) {
      fetchSinglePost();
    }
  }, [pid]);

  const handleToggleLike = async () => {
    if (!post) return;
    const isLiked = post.likes.includes(user?._id || '');

    try {
      const data = await apiFetch(`/api/posts/like/${post._id}`, {
        method: 'PUT',
      });
      if (data.error) return;

      setPost({
        ...post,
        likes: isLiked
          ? post.likes.filter((id) => id !== user?._id)
          : [...post.likes, user?._id || ''],
      });
    } catch (e) {
      console.log(e);
    }
  };

  const handleAddReply = async () => {
    if (!replyText.trim() || !post) return;
    setReplyLoading(true);

    try {
      const data = await apiFetch(`/api/posts/reply/${post._id}`, {
        method: 'PUT',
        body: { text: replyText.trim() },
      });

      if (data.error) {
        Alert.alert('Error', data.error);
        return;
      }

      setPost({
        ...post,
        replies: [...post.replies, data],
      });
      setReplyText('');
    } catch (e) {
      Alert.alert('Error', 'Failed to reply.');
    } finally {
      setReplyLoading(false);
    }
  };

  const handleDeletePost = async () => {
    if (!post) return;
    Alert.alert('Delete Post', 'Are you sure you want to delete this post?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const data = await apiFetch(`/api/posts/${post._id}`, {
              method: 'DELETE',
            });
            if (data.error) {
              Alert.alert('Error', data.error);
              return;
            }
            Alert.alert('Success', 'Post deleted.');
            router.back();
          } catch (e) {
            console.log(e);
          }
        },
      },
    ]);
  };

  const renderReplyItem = ({ item }: { item: Reply }) => {
    return (
      <View style={styles.replyCard}>
        <Image source={{ uri: item.userProfilePic || 'https://via.placeholder.com/150' }} style={styles.replyAvatar} />
        <View style={styles.replyContent}>
          <View style={styles.replyHeader}>
            <Text style={styles.replyUsername}>{item.username}</Text>
            <Text style={styles.replyTime}>{new Date(item.createdAt).toLocaleDateString()}</Text>
          </View>
          <Text style={styles.replyText}>{item.text}</Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3182ce" />
      </View>
    );
  }

  if (!post) {
    return (
      <View style={styles.centerContainer}>
        <Text style={{ color: '#718096' }}>Post not found.</Text>
      </View>
    );
  }

  const isLiked = post.likes.includes(user?._id || '');
  const isOwner = user?._id === (post.postedBy?._id || post.postedBy);
  const isReplied = post.replies && post.replies.some(r => r.userId === user?._id || r.username === user?.username);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      style={styles.container}
    >
      <FlatList
        data={post.replies}
        renderItem={renderReplyItem}
        keyExtractor={(item, index) => item._id || index.toString()}
        ListHeaderComponent={
          <View style={styles.mainPost}>
            {/* Header User info */}
            <View style={styles.postHeader}>
              <TouchableOpacity
                onPress={() =>
                  router.push({ pathname: '/user-profile', params: { username: post.ownerUsername } })
                }
              >
                <Image source={{ uri: post.ownerAvatar || 'https://via.placeholder.com/150' }} style={styles.avatar} />
              </TouchableOpacity>
              <View style={styles.headerInfo}>
                <View style={styles.usernameRow}>
                  <Text style={styles.username}>{post.ownerUsername || 'user'}</Text>
                  <Image source={{ uri: 'https://cdn-icons-png.flaticon.com/512/12713/12713804.png' }} style={styles.verifyIcon} />
                </View>
                <Text style={styles.timeText}>{new Date(post.createdAt).toLocaleDateString()}</Text>
              </View>
              {isOwner && (
                <TouchableOpacity onPress={handleDeletePost} style={styles.deleteBtn}>
                  <Ionicons name="trash-outline" size={20} color="#e53e3e" />
                </TouchableOpacity>
              )}
            </View>

            {/* Post Content */}
            <Text style={styles.content}>{post.content}</Text>

            {post.postImage && (
              <Image source={{ uri: post.postImage }} style={styles.postImage} resizeMode="cover" />
            )}

            {/* Stats and Action Row */}
            <View style={styles.statsRow}>
              <Text style={styles.statsText}>{post.replies.length} replies</Text>
              <View style={styles.dot} />
              <Text style={styles.statsText}>{post.likes.length} likes</Text>
            </View>

            <View style={styles.actionRow}>
              <View style={styles.actionBtn}>
                <Ionicons
                  name={isReplied ? 'chatbubble' : 'chatbubble-outline'}
                  size={22}
                  color={isReplied ? '#3182ce' : '#a0aec0'}
                />
                <Text style={[styles.actionText, isReplied && { color: '#3182ce' }]}>Reply</Text>
              </View>

              <TouchableOpacity onPress={handleToggleLike} style={styles.actionBtn}>
                <Ionicons name={isLiked ? 'heart' : 'heart-outline'} size={24} color={isLiked ? '#e53e3e' : '#a0aec0'} />
                <Text style={[styles.actionText, isLiked && { color: '#e53e3e' }]}>Like</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.repliesTitle}>Replies</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No replies yet. Be the first to comment!</Text>
          </View>
        }
      />

      {/* Reply input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          placeholder="Add a reply..."
          placeholderTextColor="#718096"
          value={replyText}
          onChangeText={setReplyText}
        />
        <TouchableOpacity
          style={styles.postBtn}
          onPress={handleAddReply}
          disabled={replyLoading || !replyText.trim()}
        >
          {replyLoading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.postBtnText}>Reply</Text>
          )}
        </TouchableOpacity>
      </View>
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
  mainPost: {
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderBottomWidth: 1,
    borderColor: '#2d3748',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: '#4a5568',
  },
  headerInfo: {
    flex: 1,
  },
  usernameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  username: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  verifyIcon: {
    width: 14,
    height: 14,
  },
  timeText: {
    color: '#718096',
    fontSize: 12,
    marginTop: 2,
  },
  deleteBtn: {
    padding: 4,
  },
  content: {
    color: '#e2e8f0',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 14,
  },
  postImage: {
    width: '100%',
    height: 220,
    borderRadius: 14,
    marginBottom: 14,
    borderWidth: 0.5,
    borderColor: '#2d3748',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  statsText: {
    color: '#718096',
    fontSize: 13,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#718096',
  },
  actionRow: {
    flexDirection: 'row',
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: '#2d3748',
    paddingVertical: 12,
    marginBottom: 16,
    gap: 24,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionText: {
    color: '#a0aec0',
    fontSize: 14,
    fontWeight: '600',
  },
  repliesTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  replyCard: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 0.5,
    borderColor: '#2d3748',
    gap: 12,
  },
  replyAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  replyContent: {
    flex: 1,
  },
  replyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  replyUsername: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  replyTime: {
    color: '#718096',
    fontSize: 11,
  },
  replyText: {
    color: '#cbd5e0',
    fontSize: 14,
    lineHeight: 20,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#718096',
    textAlign: 'center',
    fontSize: 14,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#1a1a1a',
    borderTopWidth: 1,
    borderColor: '#2d3748',
    gap: 12,
  },
  textInput: {
    flex: 1,
    color: '#fff',
    backgroundColor: '#2d3748',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
  },
  postBtn: {
    backgroundColor: '#3182ce',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
  },
});
