import { useEffect, useState, useCallback, useMemo } from 'react';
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
import { formatTimeAgo, triggerHaptic, getAvatarSource } from '../lib/utils';
import { useThemeColors } from '../constants/theme';
import useUserStore from '../store/userStore';
import usePostStore, { Post, Reply } from '../store/postStore';
import { ReplyCard } from '../components/ReplyCard';

interface DetailPost extends Omit<Post, 'postedBy'> {
  postedBy: any;
  ownerUsername?: string;
  ownerAvatar?: string;
}

export default function PostDetailScreen() {
  const router = useRouter();
  const { pid } = useLocalSearchParams();
  const { user } = useUserStore();
  const { updatePostReplies, updatePostLikes, removePost } = usePostStore();
  const colors = useThemeColors();

  const [post, setPost] = useState<DetailPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [replyText, setReplyText] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);

  const fetchSinglePost = useCallback(async () => {
    try {
      const data = await apiFetch(`/api/posts/${pid}`);
      if (data.error) {
        Alert.alert('Error', data.error);
        return;
      }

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
  }, [pid]);

  useEffect(() => {
    if (pid) {
      fetchSinglePost();
    }
  }, [pid, fetchSinglePost]);

  const handleToggleLike = useCallback(async () => {
    if (!post) return;
    triggerHaptic('light');
    const isLiked = post.likes.includes(user?._id || '');

    try {
      const data = await apiFetch(`/api/posts/like/${post._id}`, {
        method: 'PUT',
      });
      if (data.error) return;

      const updatedLikes = isLiked
        ? post.likes.filter((id) => id !== user?._id)
        : [...post.likes, user?._id || ''];

      setPost((prev) => (prev ? { ...prev, likes: updatedLikes } : null));

      if (user?._id) {
        updatePostLikes(post._id, user._id);
      }
    } catch (e) {
      console.log(e);
    }
  }, [post, user?._id, updatePostLikes]);

  const handleAddReply = useCallback(async () => {
    if (!replyText.trim() || !post) return;
    triggerHaptic('light');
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

      const updatedReply: Reply = {
        ...data,
        createdAt: data.createdAt || new Date().toISOString(),
      };

      setPost((prev) => (prev ? { ...prev, replies: [updatedReply, ...prev.replies] } : null));
      updatePostReplies(post._id, updatedReply);
      setReplyText('');
    } catch (err) {
      console.error('Error submitting reply:', err);
      Alert.alert('Error', 'Failed to submit reply.');
    } finally {
      setReplyLoading(false);
    }
  }, [replyText, post, updatePostReplies]);

  const handleDeletePost = useCallback(async () => {
    if (!post) return;
    triggerHaptic('light');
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
            removePost(post._id);
            Alert.alert('Success', 'Post deleted.');
            router.back();
          } catch (e) {
            console.log(e);
          }
        },
      },
    ]);
  }, [post, removePost, router]);

  const renderReplyItem = useCallback(({ item }: { item: Reply }) => <ReplyCard item={item} />, []);

  const sortedReplies = useMemo(() => {
    if (!post || !post.replies) return [];
    return [...post.replies].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [post]);

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!post) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.bg }]}>
        <Text style={{ color: colors.textSubtle }}>Post not found.</Text>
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
      style={[styles.container, { backgroundColor: colors.bg }]}
    >
      <FlatList
        data={sortedReplies}
        renderItem={renderReplyItem}
        keyExtractor={(item, index) => item._id || index.toString()}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={10}
        removeClippedSubviews={Platform.OS === 'android'}
        ListHeaderComponent={
          <View style={[styles.mainPost, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.postHeader}>
              <TouchableOpacity
                onPress={() =>
                  router.push({ pathname: '/user-profile', params: { username: post.ownerUsername } })
                }
                activeOpacity={0.8}
              >
                <Image source={getAvatarSource(post.ownerAvatar)} style={[styles.avatar, { borderColor: colors.borderSub }]} />
              </TouchableOpacity>
              <View style={styles.headerInfo}>
                <TouchableOpacity
                  onPress={() =>
                    router.push({ pathname: '/user-profile', params: { username: post.ownerUsername } })
                  }
                  activeOpacity={0.8}
                  style={styles.usernameRow}
                >
                  <Text style={[styles.username, { color: colors.text }]}>{post.ownerUsername || 'user'}</Text>
                  <Ionicons name="checkmark-circle" size={14} color={colors.primary} />
                </TouchableOpacity>
                <Text style={[styles.timeText, { color: colors.textSubtle }]}>{formatTimeAgo(post.createdAt)}</Text>
              </View>
              {isOwner ? (
                <TouchableOpacity onPress={handleDeletePost} style={[styles.deleteBtn, { backgroundColor: colors.dangerMuted }]} activeOpacity={0.7}>
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </TouchableOpacity>
              ) : null}
            </View>

            <Text style={[styles.content, { color: colors.textSub }]}>{post.content}</Text>

            {post.postImage ? (
              <View style={[styles.postImageContainer, { borderColor: colors.border }]}>
                <Image source={{ uri: post.postImage }} style={styles.postImage} resizeMode="cover" />
              </View>
            ) : null}

            <View style={styles.statsRow}>
              <Text style={[styles.statsText, { color: colors.textSubtle }]}>{post.replies.length} replies</Text>
              <View style={[styles.dot, { backgroundColor: colors.textSubtle }]} />
              <Text style={[styles.statsText, { color: colors.textSubtle }]}>{post.likes.length} likes</Text>
            </View>

            <View style={[styles.actionRow, { borderColor: colors.border }]}>
              <View style={styles.actionBtn}>
                <Ionicons
                  name={isReplied ? 'chatbubble' : 'chatbubble-outline'}
                  size={20}
                  color={isReplied ? colors.primary : colors.textMuted}
                />
                <Text style={[styles.actionText, { color: colors.textMuted }, isReplied && { color: colors.primary }]}>Reply</Text>
              </View>

              <TouchableOpacity onPress={handleToggleLike} style={styles.actionBtn} activeOpacity={0.7}>
                <Ionicons name={isLiked ? 'heart' : 'heart-outline'} size={22} color={isLiked ? colors.danger : colors.textMuted} />
                <Text style={[styles.actionText, { color: colors.textMuted }, isLiked && { color: colors.danger }]}>Like</Text>
              </TouchableOpacity>
            </View>

            <Text style={[styles.repliesTitle, { color: colors.text }]}>Replies ({post.replies.length})</Text>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: colors.textSubtle }]}>No replies yet. Be the first to comment!</Text>
          </View>
        }
      />

      <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TextInput
          style={[styles.textInput, { color: colors.text, backgroundColor: colors.cardSub, borderColor: colors.border }]}
          placeholder="Add a reply..."
          placeholderTextColor={colors.textSubtle}
          value={replyText}
          onChangeText={setReplyText}
          autoCapitalize="none"
        />
        <TouchableOpacity
          style={[styles.postBtn, { backgroundColor: colors.primary }, !replyText.trim() && { backgroundColor: colors.borderSub, opacity: 0.6 }]}
          onPress={handleAddReply}
          disabled={replyLoading || !replyText.trim()}
          activeOpacity={0.8}
        >
          {replyLoading ? (
            <ActivityIndicator color="#FFF" size="small" />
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
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainPost: {
    padding: 18,
    borderBottomWidth: 1,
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
    borderWidth: 1.5,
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
    fontSize: 16,
    fontWeight: '700',
  },
  timeText: {
    fontSize: 12,
    marginTop: 2,
  },
  deleteBtn: {
    padding: 6,
    borderRadius: 12,
  },
  content: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 14,
  },
  postImageContainer: {
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 14,
    borderWidth: 1,
  },
  postImage: {
    width: '100%',
    height: 220,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  statsText: {
    fontSize: 13,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  actionRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderBottomWidth: 1,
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
    fontSize: 14,
    fontWeight: '600',
  },
  repliesTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 14,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderTopWidth: 1,
    gap: 12,
  },
  textInput: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    borderWidth: 1,
  },
  postBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postBtnText: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
