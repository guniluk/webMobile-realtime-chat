import { useEffect, useState, useCallback, memo } from 'react';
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
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch } from '../../lib/api';
import { triggerHaptic, getAvatarSource } from '../../lib/utils';
import { useThemeColors } from '../../constants/theme';
import useUserStore from '../../store/userStore';
import usePostStore, { Post } from '../../store/postStore';
import { PostCard } from '../../components/PostCard';

// Memoized Header component
const FeedHeader = memo(({
  user,
  content,
  setContent,
  postImage,
  setPostImage,
  isComposerFocused,
  setIsComposerFocused,
  pickImage,
  handleCreatePost,
  createLoading,
  suggestedUsers,
  loadingSuggested,
  handleFollowUnfollow,
  feedType,
  setFeedType,
  router,
  colors,
}: any) => {
  return (
    <View style={styles.headerContainer}>
      <View style={[styles.composer, { backgroundColor: colors.card, borderColor: colors.border }, isComposerFocused && { borderColor: colors.primary }]}>
        <View style={styles.composerRow}>
          <Image source={getAvatarSource(user?.profilePic)} style={[styles.composerAvatar, { borderColor: colors.borderSub }]} />
          <TextInput
            style={[styles.input, { color: colors.text }]}
            placeholder="Share your thoughts..."
            placeholderTextColor={colors.textSubtle}
            value={content}
            onChangeText={setContent}
            onFocus={() => setIsComposerFocused(true)}
            onBlur={() => setIsComposerFocused(false)}
            maxLength={500}
            multiline
            autoCapitalize="none"
          />
        </View>

        {postImage ? (
          <View style={[styles.previewContainer, { borderColor: colors.borderSub }]}>
            <Image source={{ uri: postImage }} style={styles.previewImage} />
            <TouchableOpacity onPress={() => setPostImage('')} style={styles.removePreview}>
              <Ionicons name="close" size={16} color="#FFF" />
            </TouchableOpacity>
          </View>
        ) : null}

        <View style={[styles.composerFooter, { borderColor: colors.border }]}>
          <TouchableOpacity onPress={pickImage} style={[styles.attachBtn, { backgroundColor: colors.primaryMuted }]} activeOpacity={0.7}>
            <Ionicons name="image-outline" size={20} color={colors.primary} />
            <Text style={[styles.attachText, { color: colors.primary }]}>Photo</Text>
          </TouchableOpacity>

          <View style={styles.composerRightFooter}>
            <Text style={[styles.charCount, { color: colors.textSubtle }, content.length > 450 && { color: colors.danger }]}>
              {content.length}/500
            </Text>
            <TouchableOpacity
              style={[
                styles.postBtn,
                { backgroundColor: colors.primary },
                (!content.trim() && !postImage) && { backgroundColor: colors.borderSub, opacity: 0.6 },
              ]}
              onPress={handleCreatePost}
              disabled={createLoading || (!content.trim() && !postImage)}
              activeOpacity={0.8}
            >
              {createLoading ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                <Text style={styles.postBtnText}>Post</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {!loadingSuggested && suggestedUsers.length > 0 ? (
        <View style={[styles.suggestedSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.suggestedHeaderRow}>
            <Ionicons name="people" size={16} color={colors.accent} />
            <Text style={[styles.suggestedTitle, { color: colors.text }]}>Suggested for you</Text>
          </View>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={suggestedUsers}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.suggestedList}
            renderItem={({ item }) => (
              <View style={[styles.suggestedCard, { backgroundColor: colors.cardSub, borderColor: colors.border }]}>
                <TouchableOpacity
                  onPress={() =>
                    router.push({ pathname: '/user-profile', params: { username: item.username } })
                  }
                  style={styles.suggestedUserLink}
                  activeOpacity={0.8}
                >
                  <Image
                    source={getAvatarSource(item.profilePic)}
                    style={[styles.suggestedAvatar, { borderColor: colors.borderSub }]}
                  />
                  <Text style={[styles.suggestedUsername, { color: colors.text }]} numberOfLines={1}>
                    {item.username}
                  </Text>
                  <Text style={[styles.suggestedName, { color: colors.textMuted }]} numberOfLines={1}>
                    {item.name}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.suggestedFollowBtn,
                    { backgroundColor: colors.primary },
                    item.following && { backgroundColor: colors.borderSub },
                  ]}
                  onPress={() => handleFollowUnfollow(item._id)}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.suggestedFollowText,
                      item.following && { color: colors.textMuted },
                    ]}
                  >
                    {item.following ? 'Following' : 'Follow'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          />
        </View>
      ) : null}

      <View style={[styles.tabContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TouchableOpacity
          style={[styles.tab, feedType === 'all' && { backgroundColor: colors.cardSub }]}
          onPress={() => {
            triggerHaptic('light');
            setFeedType('all');
          }}
          activeOpacity={0.8}
        >
          <Ionicons
            name="globe-outline"
            size={16}
            color={feedType === 'all' ? colors.primary : colors.textSubtle}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.tabText, { color: colors.textSubtle }, feedType === 'all' && { color: colors.text, fontWeight: '700' }]}>
            All Posts
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, feedType === 'following' && { backgroundColor: colors.cardSub }]}
          onPress={() => {
            triggerHaptic('light');
            setFeedType('following');
          }}
          activeOpacity={0.8}
        >
          <Ionicons
            name="people-outline"
            size={16}
            color={feedType === 'following' ? colors.primary : colors.textSubtle}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.tabText, { color: colors.textSubtle }, feedType === 'following' && { color: colors.text, fontWeight: '700' }]}>
            Following
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});
FeedHeader.displayName = 'FeedHeader';

export default function HomeScreen() {
  const router = useRouter();
  const { user, toggleFollowInStore } = useUserStore();
  const { posts, setPosts, fetchFeedPosts } = usePostStore();
  const colors = useThemeColors();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [feedType, setFeedType] = useState<'all' | 'following'>('all');

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [fetchingMore, setFetchingMore] = useState(false);

  // Post creation states
  const [content, setContent] = useState('');
  const [postImage, setPostImage] = useState('');
  const [createLoading, setCreateLoading] = useState(false);
  const [isComposerFocused, setIsComposerFocused] = useState(false);

  // Suggested Users states
  const [suggestedUsers, setSuggestedUsers] = useState<any[]>([]);
  const [loadingSuggested, setLoadingSuggested] = useState(true);

  const fetchSuggested = useCallback(async () => {
    try {
      setLoadingSuggested(true);
      const data = await apiFetch('/api/users/suggested');
      if (Array.isArray(data)) {
        setSuggestedUsers(data.map((u: any) => ({ ...u, following: false })));
      }
    } catch (err) {
      console.log('Error fetching suggested users:', err);
    } finally {
      setLoadingSuggested(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchSuggested();
    }
  }, [user, fetchSuggested]);

  const handleFollowUnfollow = useCallback(
    async (userId: string) => {
      triggerHaptic('light');
      try {
        const data = await apiFetch(`/api/users/follow/${userId}`, {
          method: 'PUT',
        });
        if (data.error) {
          Alert.alert('Error', data.error);
          return;
        }

        toggleFollowInStore(userId);
        setSuggestedUsers((prev) =>
          prev.map((u) => {
            if (u._id === userId) {
              return { ...u, following: !u.following };
            }
            return u;
          })
        );
      } catch (err) {
        console.log('Error updating follow status:', err);
        Alert.alert('Error', 'Failed to update follow status.');
      }
    },
    [toggleFollowInStore]
  );

  const getFeed = useCallback(
    async (type: 'all' | 'following') => {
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
    },
    [fetchFeedPosts]
  );

  useEffect(() => {
    setLoading(true);
    getFeed(feedType);
  }, [feedType, getFeed]);

  useFocusEffect(
    useCallback(() => {
      getFeed(feedType);
    }, [getFeed, feedType])
  );

  const loadMorePosts = useCallback(async () => {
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
  }, [fetchingMore, hasMore, page, fetchFeedPosts, feedType]);

  const handleRefresh = useCallback(() => {
    triggerHaptic('light');
    setRefreshing(true);
    getFeed(feedType);
    fetchSuggested();
  }, [getFeed, feedType, fetchSuggested]);

  const pickImage = useCallback(async () => {
    triggerHaptic('light');
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'App needs access to your photo library to share photos.');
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
  }, []);

  const handleCreatePost = useCallback(async () => {
    if (!content.trim() && !postImage) return;
    if (content.length > 500) {
      Alert.alert('Limit Exceeded', 'Post content cannot exceed 500 characters.');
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

      triggerHaptic('success');

      const newPostWithUser: Post = {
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
      setIsComposerFocused(false);
    } catch (e) {
      console.log('Error creating post:', e);
      Alert.alert('Error', 'Failed to publish post.');
    } finally {
      setCreateLoading(false);
    }
  }, [content, postImage, user, setPosts, posts]);

  const handleToggleLike = useCallback(
    async (postId: string) => {
      triggerHaptic('light');
      try {
        const data = await apiFetch(`/api/posts/like/${postId}`, {
          method: 'PUT',
        });
        if (data.error) return;

        setPosts((prevPosts: Post[]) =>
          prevPosts.map((p: Post) => {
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
          })
        );
      } catch (e) {
        console.log('Error toggling like:', e);
      }
    },
    [user?._id, setPosts]
  );

  const handleDeletePost = useCallback(
    async (postId: string) => {
      triggerHaptic('light');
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
              triggerHaptic('success');
              setPosts((prevPosts: Post[]) => prevPosts.filter((p: Post) => p._id !== postId));
            } catch (e) {
              console.log(e);
            }
          },
        },
      ]);
    },
    [setPosts]
  );

  const renderPostItem = useCallback(
    ({ item }: { item: Post }) => (
      <PostCard
        item={item}
        onToggleLike={handleToggleLike}
        onDeletePost={handleDeletePost}
      />
    ),
    [handleToggleLike, handleDeletePost]
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSubtle }]}>Loading feed...</Text>
        </View>
      ) : (
        <FlatList
          data={posts}
          renderItem={renderPostItem}
          keyExtractor={(item) => item._id}
          ListHeaderComponent={
            <FeedHeader
              user={user}
              content={content}
              setContent={setContent}
              postImage={postImage}
              setPostImage={setPostImage}
              isComposerFocused={isComposerFocused}
              setIsComposerFocused={setIsComposerFocused}
              pickImage={pickImage}
              handleCreatePost={handleCreatePost}
              createLoading={createLoading}
              suggestedUsers={suggestedUsers}
              loadingSuggested={loadingSuggested}
              handleFollowUnfollow={handleFollowUnfollow}
              feedType={feedType}
              setFeedType={setFeedType}
              router={router}
              colors={colors}
            />
          }
          contentContainerStyle={styles.listContainer}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={10}
          removeClippedSubviews={Platform.OS === 'android'}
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
              <View style={[styles.emptyIconCircle, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Ionicons name="chatbubbles-outline" size={36} color={colors.textSubtle} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>No Posts Found</Text>
              <Text style={[styles.emptySubtext, { color: colors.textSubtle }]}>
                {feedType === 'following'
                  ? 'Your feed is empty. Try following more people or check out All Posts!'
                  : 'Be the first person to share a post with the community!'}
              </Text>
            </View>
          }
          ListFooterComponent={
            hasMore ? (
              <TouchableOpacity
                style={[styles.loadMoreBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={loadMorePosts}
                disabled={fetchingMore}
                activeOpacity={0.8}
              >
                {fetchingMore ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <Text style={[styles.loadMoreText, { color: colors.primary }]}>Load More Posts</Text>
                )}
              </TouchableOpacity>
            ) : (
              posts.length > 0 ? (
                <Text style={[styles.endOfFeedText, { color: colors.textSubtle }]}>{"You've caught up with all posts 🎉"}</Text>
              ) : null
            )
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
  headerContainer: {
    paddingTop: 8,
  },
  composer: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 16,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 3,
  },
  composerFocused: {},
  composerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  composerAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
  },
  input: {
    flex: 1,
    fontSize: 15,
    paddingHorizontal: 8,
    paddingVertical: 6,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  previewContainer: {
    position: 'relative',
    marginTop: 12,
    borderRadius: 14,
    overflow: 'hidden',
    height: 180,
    borderWidth: 1,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  removePreview: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  composerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  attachBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  attachText: {
    fontSize: 13,
    fontWeight: '600',
  },
  composerRightFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  charCount: {
    fontSize: 11,
    fontWeight: '500',
  },
  postBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  postBtnText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  suggestedSection: {
    paddingVertical: 14,
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  suggestedHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  suggestedTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  suggestedList: {
    paddingHorizontal: 12,
    gap: 10,
  },
  suggestedCard: {
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    width: 118,
    borderWidth: 1,
  },
  suggestedUserLink: {
    alignItems: 'center',
    marginBottom: 10,
    width: '100%',
  },
  suggestedAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginBottom: 8,
    borderWidth: 1.5,
  },
  suggestedUsername: {
    fontSize: 12,
    fontWeight: '700',
    textAlign: 'center',
    width: '100%',
  },
  suggestedName: {
    fontSize: 10,
    textAlign: 'center',
    width: '100%',
    marginTop: 2,
  },
  suggestedFollowBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 14,
    width: '100%',
    alignItems: 'center',
  },
  suggestedFollowText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '700',
  },
  tabContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    borderRadius: 12,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  listContainer: {
    paddingBottom: 32,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptySubtext: {
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  loadMoreBtn: {
    paddingVertical: 14,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  loadMoreText: {
    fontSize: 14,
    fontWeight: '700',
  },
  endOfFeedText: {
    textAlign: 'center',
    fontSize: 13,
    marginVertical: 20,
  },
});
