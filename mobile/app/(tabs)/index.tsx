import { useEffect, useState, useCallback } from 'react';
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
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch } from '../../lib/api';
import useUserStore from '../../store/userStore';
import usePostStore, { Post } from '../../store/postStore';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useUserStore();
  const { posts, setPosts, fetchFeedPosts } = usePostStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [feedType, setFeedType] = useState('all'); // 'all' or 'following'

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [fetchingMore, setFetchingMore] = useState(false);

  // Post creation states
  const [content, setContent] = useState('');
  const [postImage, setPostImage] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  // Suggested Users states
  const [suggestedUsers, setSuggestedUsers] = useState<any[]>([]);
  const [loadingSuggested, setLoadingSuggested] = useState(true);

  const fetchSuggested = async () => {
    try {
      const data = await apiFetch('/api/users/suggested');
      if (Array.isArray(data)) {
        setSuggestedUsers(data.map((u: any) => ({ ...u, following: false })));
      }
    } catch (err) {
      console.log('Error fetching suggested users:', err);
    } finally {
      setLoadingSuggested(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchSuggested();
    }
  }, [user]);

  const handleFollowUnfollow = async (userId: string) => {
    try {
      const data = await apiFetch(`/api/users/follow/${userId}`, {
        method: 'PUT',
      });
      if (data.error) {
        Alert.alert('Error', data.error);
        return;
      }

      setSuggestedUsers((prev) =>
        prev.map((u) => {
          if (u._id === userId) {
            return { ...u, following: !u.following };
          }
          return u;
        })
      );

      Alert.alert('Success', data.message || 'Follow status updated');
    } catch (err) {
      Alert.alert('Error', 'Failed to update follow status.');
    }
  };

  const getFeed = useCallback(async (type = feedType) => {
    try {
      setPage(1);
      const data = await fetchFeedPosts(type, 1);
      if (Array.isArray(data)) {
        setHasMore(data.length === 20);
      }
    } catch (e) {
      console.log('Error getting feed:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [fetchFeedPosts, feedType]);

  useEffect(() => {
    setLoading(true);
    getFeed(feedType);
  }, [feedType, getFeed]);

  const loadMorePosts = async () => {
    if (fetchingMore || !hasMore) return;
    setFetchingMore(true);
    try {
      const nextPage = page + 1;
      const data = await fetchFeedPosts(feedType, nextPage);
      if (Array.isArray(data)) {
        setPage(nextPage);
        setHasMore(data.length === 20);
      }
    } catch (e) {
      console.log('Error loading more:', e);
    } finally {
      setFetchingMore(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    getFeed(feedType);
  };

  // Image attachment
  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'Cozy Room needs access to your gallery to attach photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setPostImage(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const handleCreatePost = async () => {
    if (!content.trim() && !postImage) return;
    if (content.length > 500) {
      Alert.alert('Limit Exceeded', 'Post text cannot exceed 500 characters.');
      return;
    }

    setCreateLoading(true);
    try {
      const data = await apiFetch('/api/posts/create', {
        method: 'POST',
        body: {
          postedBy: user?._id,
          content: content.trim(),
          postImage,
        },
      });

      if (data.error) {
        Alert.alert('Error', data.error);
        return;
      }

      Alert.alert('Success', 'Post published!');
      
      // Prepend to feed
      // Ensure postedBy object matches expected structure
      const newPostWithUser = {
        ...data,
        postedBy: {
          _id: user?._id || '',
          username: user?.username || 'user',
          profilePic: user?.profilePic || '',
        },
      };

      setPosts([newPostWithUser, ...posts]);
      setContent('');
      setPostImage('');
    } catch (e) {
      Alert.alert('Error', 'Failed to create post.');
    } finally {
      setCreateLoading(false);
    }
  };

  const handleToggleLike = async (postId: string) => {
    try {
      const data = await apiFetch(`/api/posts/like/${postId}`, {
        method: 'PUT',
      });
      if (data.error) return;

      // Update locally
      setPosts(
        posts.map((p: Post) => {
          if (p._id === postId) {
            const isLiked = p.likes.includes(user?._id || '');
            return {
              ...p,
              likes: isLiked
                ? p.likes.filter((id: string) => id !== user?._id)
                : [...p.likes, user?._id || ''],
            };
          }
          return p;
        }),
      );
    } catch (e) {
      console.log('Error toggling like:', e);
    }
  };

  const handleDeletePost = async (postId: string) => {
    Alert.alert('Delete Post', 'Are you sure you want to delete this post?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const data = await apiFetch(`/api/posts/${postId}`, {
              method: 'DELETE',
            });
            if (data.error) {
              Alert.alert('Error', data.error);
              return;
            }
            setPosts(posts.filter((p: Post) => p._id !== postId));
          } catch (e) {
            console.log(e);
          }
        },
      },
    ]);
  };

  const renderPostItem = ({ item }: { item: Post }) => {
    const postedByUser = typeof item.postedBy === 'object' ? item.postedBy : null;
    const ownerName = postedByUser?.username || 'user';
    const ownerAvatar = postedByUser?.profilePic || '';
    const ownerId = postedByUser?._id || '';

    const isLiked = item.likes.includes(user?._id || '');
    const isOwner = user?._id === ownerId;
    const isReplied = item.replies && item.replies.some(r => r.userId === user?._id || r.username === user?.username);

    return (
      <TouchableOpacity
        style={styles.postCard}
        activeOpacity={0.9}
        onPress={() => router.push({ pathname: '/post-detail', params: { pid: item._id } })}
      >
        <View style={styles.postHeader}>
          <TouchableOpacity
            onPress={() =>
              router.push({ pathname: '/user-profile', params: { username: ownerName } })
            }
          >
            <Image source={{ uri: ownerAvatar || 'https://via.placeholder.com/150' }} style={styles.avatar} />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <View style={styles.usernameRow}>
              <Text style={styles.username}>{ownerName}</Text>
              <Image source={{ uri: 'https://cdn-icons-png.flaticon.com/512/12713/12713804.png' }} style={styles.verifyIcon} />
            </View>
            <Text style={styles.timeText}>{new Date(item.createdAt).toLocaleDateString()}</Text>
          </View>
          {isOwner && (
            <TouchableOpacity onPress={() => handleDeletePost(item._id)} style={styles.deleteBtn}>
              <Ionicons name="trash-outline" size={20} color="#e53e3e" />
            </TouchableOpacity>
          )}
        </View>

        <Text style={styles.content}>{item.content}</Text>

        {item.postImage && (
          <Image source={{ uri: item.postImage }} style={styles.postImage} resizeMode="cover" />
        )}

        <View style={styles.actionRow}>
          <TouchableOpacity
            onPress={() => router.push({ pathname: '/post-detail', params: { pid: item._id } })}
            style={styles.actionBtn}
          >
            <Ionicons
              name={isReplied ? 'chatbubble' : 'chatbubble-outline'}
              size={20}
              color={isReplied ? '#3182ce' : '#a0aec0'}
            />
            <Text style={[styles.actionText, isReplied && { color: '#3182ce' }]}>
              {item.replies.length}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => handleToggleLike(item._id)} style={styles.actionBtn}>
            <Ionicons name={isLiked ? 'heart' : 'heart-outline'} size={22} color={isLiked ? '#e53e3e' : '#a0aec0'} />
            <Text style={[styles.actionText, isLiked && { color: '#e53e3e' }]}>
              {item.likes.length}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Create Post Header */}
      <View style={styles.composer}>
        <View style={styles.composerRow}>
          <Image source={{ uri: user?.profilePic || 'https://via.placeholder.com/150' }} style={styles.avatar} />
          <TextInput
            style={styles.input}
            placeholder="Share your thoughts... (Max 500 chars)"
            placeholderTextColor="#718096"
            value={content}
            onChangeText={setContent}
            maxLength={500}
            multiline
          />
        </View>

        {postImage && (
          <View style={styles.previewContainer}>
            <Image source={{ uri: postImage }} style={styles.previewImage} />
            <TouchableOpacity onPress={() => setPostImage('')} style={styles.removePreview}>
              <Ionicons name="close" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.composerFooter}>
          <TouchableOpacity onPress={pickImage} style={styles.attachBtn}>
            <Ionicons name="image-outline" size={22} color="#3182ce" />
            <Text style={styles.attachText}>Photo</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.postBtn}
            onPress={handleCreatePost}
            disabled={createLoading || (!content.trim() && !postImage)}
          >
            {createLoading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.postBtnText}>Post</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Suggested Users Section (Horizontal Scroll) */}
      {!loadingSuggested && suggestedUsers.length > 0 && (
        <View style={styles.suggestedContainer}>
          <Text style={styles.suggestedTitle}>Suggested for you</Text>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={suggestedUsers}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.suggestedList}
            renderItem={({ item }) => (
              <View style={styles.suggestedCard}>
                <TouchableOpacity
                  onPress={() =>
                    router.push({ pathname: '/user-profile', params: { username: item.username } })
                  }
                  style={styles.suggestedUserLink}
                >
                  <Image
                    source={{ uri: item.profilePic || 'https://via.placeholder.com/150' }}
                    style={styles.suggestedAvatar}
                  />
                  <Text style={styles.suggestedUsername} numberOfLines={1}>
                    {item.username}
                  </Text>
                  <Text style={styles.suggestedName} numberOfLines={1}>
                    {item.name}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.suggestedFollowBtn,
                    item.following && styles.suggestedFollowingBtn,
                  ]}
                  onPress={() => handleFollowUnfollow(item._id)}
                >
                  <Text
                    style={[
                      styles.suggestedFollowText,
                      item.following && styles.suggestedFollowingText,
                    ]}
                  >
                    {item.following ? 'Unfollow' : 'Follow'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          />
        </View>
      )}

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, feedType === 'following' && styles.activeTab]}
          onPress={() => setFeedType('following')}
        >
          <Text style={[styles.tabText, feedType === 'following' && styles.activeTabText]}>
            Feed posts
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, feedType === 'all' && styles.activeTab]}
          onPress={() => setFeedType('all')}
        >
          <Text style={[styles.tabText, feedType === 'all' && styles.activeTabText]}>
            All posts
          </Text>
        </TouchableOpacity>
      </View>

      {/* Feed List */}
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#3182ce" />
        </View>
      ) : (
        <FlatList
          data={posts}
          renderItem={renderPostItem}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContainer}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons
                name="document-text-outline"
                size={48}
                color="#718096"
                style={{ marginBottom: 12 }}
              />
              <Text style={styles.emptyText}>
                {feedType === 'following'
                  ? 'Your feed is empty. Start following users!'
                  : 'No posts yet. Be the first to post!'}
              </Text>
            </View>
          }
          ListFooterComponent={
            hasMore ? (
              <TouchableOpacity
                style={styles.loadMoreBtn}
                onPress={loadMorePosts}
                disabled={fetchingMore}
              >
                {fetchingMore ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.loadMoreText}>Load More</Text>
                )}
              </TouchableOpacity>
            ) : null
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
  composer: {
    backgroundColor: '#1a1a1a',
    padding: 16,
    borderBottomWidth: 1,
    borderColor: '#2d3748',
  },
  composerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: '#4a5568',
  },
  input: {
    flex: 1,
    color: '#fff',
    fontSize: 15,
    paddingTop: 8,
    minHeight: 48,
  },
  previewContainer: {
    position: 'relative',
    marginTop: 12,
    borderRadius: 12,
    overflow: 'hidden',
    maxHeight: 180,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  removePreview: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  composerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 0.5,
    borderColor: '#2d3748',
  },
  attachBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  attachText: {
    color: '#3182ce',
    fontSize: 14,
    fontWeight: '600',
  },
  postBtn: {
    backgroundColor: '#3182ce',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  postBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  listContainer: {
    paddingVertical: 12,
  },
  postCard: {
    backgroundColor: '#1a1a1a',
    marginHorizontal: 12,
    marginVertical: 6,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#2d3748',
  },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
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
    fontSize: 15,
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
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 12,
  },
  postImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: '#2d3748',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 20,
    borderTopWidth: 0.5,
    borderColor: '#2d3748',
    paddingTop: 10,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionText: {
    color: '#a0aec0',
    fontSize: 13,
    fontWeight: '600',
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
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#2d3748',
    backgroundColor: '#121212',
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: '#fff',
  },
  tabText: {
    color: '#718096',
    fontSize: 14,
    fontWeight: 'bold',
  },
  activeTabText: {
    color: '#fff',
  },
  loadMoreBtn: {
    backgroundColor: '#2d3748',
    paddingVertical: 12,
    marginHorizontal: 16,
    marginVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadMoreText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  suggestedContainer: {
    backgroundColor: '#1a1a1a',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: '#2d3748',
  },
  suggestedTitle: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginBottom: 10,
  },
  suggestedList: {
    paddingHorizontal: 12,
    gap: 10,
  },
  suggestedCard: {
    backgroundColor: '#2d3748',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    width: 110,
    borderWidth: 1,
    borderColor: '#4a5568',
  },
  suggestedUserLink: {
    alignItems: 'center',
    marginBottom: 8,
  },
  suggestedAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#718096',
  },
  suggestedUsername: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'center',
    width: '100%',
  },
  suggestedName: {
    color: '#a0aec0',
    fontSize: 9,
    textAlign: 'center',
    width: '100%',
    marginTop: 1,
  },
  suggestedFollowBtn: {
    backgroundColor: '#3182ce',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
  },
  suggestedFollowingBtn: {
    backgroundColor: '#4a5568',
  },
  suggestedFollowText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  suggestedFollowingText: {
    color: '#cbd5e0',
  },
});
