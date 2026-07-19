import { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch } from '../lib/api';
import useUserStore from '../store/userStore';
import { Post } from '../store/postStore';

interface ProfileUser {
  _id: string;
  name: string;
  username: string;
  email: string;
  bio: string;
  profilePic: string;
  followers: string[];
  following: string[];
}

export default function UserProfileScreen() {
  const router = useRouter();
  const { username } = useLocalSearchParams();
  const { user } = useUserStore();

  const [profileUser, setProfileUser] = useState<ProfileUser | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);

  const fetchProfileAndPosts = async () => {
    try {
      setLoading(true);
      const userData = await apiFetch(`/api/users/profile/${username}`);
      if (userData.error) {
        Alert.alert('Error', userData.error);
        return;
      }
      setProfileUser(userData);
      setIsFollowing(userData.followers.includes(user?._id || ''));
      setLoading(false);

      // Fetch posts
      setLoadingPosts(true);
      const postsData = await apiFetch(`/api/posts/user/${username}`);
      if (Array.isArray(postsData)) {
        setPosts(postsData);
      }
    } catch (e) {
      console.log('Error loading user profile:', e);
    } finally {
      setLoading(false);
      setLoadingPosts(false);
    }
  };

  useEffect(() => {
    if (username) {
      fetchProfileAndPosts();
    }
  }, [username]);

  const handleFollowToggle = async () => {
    if (!profileUser || !user) return;
    setFollowLoading(true);

    try {
      const data = await apiFetch(`/api/users/follow/${profileUser._id}`, {
        method: 'PUT',
      });
      if (data.error) {
        Alert.alert('Error', data.error);
        return;
      }

      setIsFollowing(!isFollowing);
      // Local sync followers list count
      setProfileUser({
        ...profileUser,
        followers: isFollowing
          ? profileUser.followers.filter((id) => id !== user._id)
          : [...profileUser.followers, user._id],
      });
    } catch (e) {
      console.log(e);
    } finally {
      setFollowLoading(false);
    }
  };

  const handleToggleLike = async (postId: string) => {
    try {
      const data = await apiFetch(`/api/posts/like/${postId}`, {
        method: 'PUT',
      });
      if (data.error) return;

      setPosts(
        posts.map((p) => {
          if (p._id === postId) {
            const liked = p.likes.includes(user?._id || '');
            return {
              ...p,
              likes: liked
                ? p.likes.filter((id) => id !== user?._id)
                : [...p.likes, user?._id || ''],
            };
          }
          return p;
        }),
      );
    } catch (e) {
      console.log(e);
    }
  };

  const renderPostItem = ({ item }: { item: Post }) => {
    const liked = item.likes.includes(user?._id || '');
    const isReplied = item.replies && item.replies.some(r => r.userId === user?._id || r.username === user?.username);

    return (
      <TouchableOpacity
        style={styles.postCard}
        activeOpacity={0.9}
        onPress={() => router.push({ pathname: '/post-detail', params: { pid: item._id } })}
      >
        <View style={styles.postHeader}>
          <Image source={{ uri: profileUser?.profilePic || 'https://via.placeholder.com/150' }} style={styles.avatarMini} />
          <View style={styles.headerInfoMini}>
            <Text style={styles.usernameMini}>{profileUser?.username}</Text>
            <Text style={styles.timeTextMini}>{new Date(item.createdAt).toLocaleDateString()}</Text>
          </View>
        </View>

        <Text style={styles.content}>{item.content}</Text>

        {item.postImage && (
          <Image source={{ uri: item.postImage }} style={styles.postImage} resizeMode="cover" />
        )}

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => router.push({ pathname: '/post-detail', params: { pid: item._id } })}>
            <Ionicons
              name={isReplied ? 'chatbubble' : 'chatbubble-outline'}
              size={18}
              color={isReplied ? '#3182ce' : '#a0aec0'}
            />
            <Text style={[styles.actionText, isReplied && { color: '#3182ce' }]}>{item.replies.length}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => handleToggleLike(item._id)} style={styles.actionBtn}>
            <Ionicons name={liked ? 'heart' : 'heart-outline'} size={20} color={liked ? '#e53e3e' : '#a0aec0'} />
            <Text style={[styles.actionText, liked && { color: '#e53e3e' }]}>
              {item.likes.length}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3182ce" />
      </View>
    );
  }

  if (!profileUser) {
    return (
      <View style={styles.centerContainer}>
        <Text style={{ color: '#718096' }}>User profile not found.</Text>
      </View>
    );
  }

  const isMe = user?._id === profileUser._id;

  return (
    <View style={styles.container}>
      <FlatList
        data={posts}
        renderItem={renderPostItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        ListHeaderComponent={
          <View style={styles.profileHeader}>
            <View style={styles.profileMeta}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{profileUser.name}</Text>
                <Text style={styles.usernameHeader}>@{profileUser.username}</Text>
                <Text style={styles.bio}>{profileUser.bio || 'No bio yet.'}</Text>
              </View>
              <Image source={{ uri: profileUser.profilePic || 'https://via.placeholder.com/150' }} style={styles.profileAvatar} />
            </View>

            <View style={styles.followStats}>
              <Text style={styles.statsText}>{profileUser.followers.length} followers</Text>
              <View style={styles.dot} />
              <Text style={styles.statsText}>{profileUser.following.length} following</Text>
            </View>

            {/* Follow / Unfollow / Edit profile action */}
            {isMe ? (
              <TouchableOpacity style={styles.editBtn} onPress={() => router.push('/profile')}>
                <Text style={styles.editBtnText}>Edit Profile</Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.followBtn, isFollowing && styles.unfollowBtn]}
                onPress={handleFollowToggle}
                disabled={followLoading}
              >
                {followLoading ? (
                  <ActivityIndicator color={isFollowing ? '#fff' : '#121212'} size="small" />
                ) : (
                  <Text style={[styles.followBtnText, isFollowing && styles.unfollowBtnText]}>
                    {isFollowing ? 'Unfollow' : 'Follow'}
                  </Text>
                )}
              </TouchableOpacity>
            )}

            <Text style={styles.threadsTitle}>Threads</Text>
          </View>
        }
        ListEmptyComponent={
          loadingPosts ? (
            <ActivityIndicator size="small" color="#3182ce" style={{ marginTop: 20 }} />
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>This user has no posts yet.</Text>
            </View>
          )
        }
      />
    </View>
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
  profileHeader: {
    backgroundColor: '#1a1a1a',
    padding: 20,
    borderBottomWidth: 1,
    borderColor: '#2d3748',
  },
  profileMeta: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 16,
  },
  name: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  usernameHeader: {
    color: '#a0aec0',
    fontSize: 14,
    marginTop: 4,
  },
  bio: {
    color: '#cbd5e0',
    fontSize: 15,
    marginTop: 10,
    lineHeight: 22,
  },
  profileAvatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 2,
    borderColor: '#4a5568',
  },
  followStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  statsText: {
    color: '#718096',
    fontSize: 14,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#718096',
  },
  editBtn: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#4a5568',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 16,
  },
  editBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  followBtn: {
    backgroundColor: '#3182ce',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 16,
  },
  unfollowBtn: {
    backgroundColor: '#4a5568',
  },
  followBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  unfollowBtnText: {
    color: '#fff',
  },
  threadsTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 24,
  },
  listContainer: {
    paddingBottom: 24,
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
    gap: 10,
    marginBottom: 10,
  },
  avatarMini: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  headerInfoMini: {
    flex: 1,
  },
  usernameMini: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  timeTextMini: {
    color: '#718096',
    fontSize: 11,
  },
  content: {
    color: '#e2e8f0',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 10,
  },
  postImage: {
    width: '100%',
    height: 180,
    borderRadius: 10,
    marginBottom: 10,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 16,
    borderTopWidth: 0.5,
    borderColor: '#2d3748',
    paddingTop: 8,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    color: '#a0aec0',
    fontSize: 12,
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
});
