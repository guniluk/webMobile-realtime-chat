import { useEffect, useState, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { apiFetch } from "../lib/api";
import { triggerHaptic, getAvatarSource } from "../lib/utils";
import { useThemeColors } from "../constants/theme";
import useUserStore from "../store/userStore";
import usePostStore, { Post } from "../store/postStore";
import { PostCard } from "../components/PostCard";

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
  const { user, toggleFollowInStore } = useUserStore();
  const { updatePostLikes } = usePostStore();
  const colors = useThemeColors();

  const [profileUser, setProfileUser] = useState<ProfileUser | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);

  const fetchProfileAndPosts = useCallback(async () => {
    try {
      setLoading(true);
      const userData = await apiFetch(`/api/users/profile/${username}`);
      if (userData.error) {
        Alert.alert("Error", userData.error);
        return;
      }
      setProfileUser(userData);
      setIsFollowing(userData.followers.includes(user?._id || ""));
      setLoading(false);

      setLoadingPosts(true);
      const postsData = await apiFetch(`/api/posts/user/${username}`);
      if (Array.isArray(postsData)) {
        setPosts(postsData);
      }
    } catch (e) {
      console.log("Error loading user profile:", e);
    } finally {
      setLoading(false);
      setLoadingPosts(false);
    }
  }, [username, user?._id]);

  useEffect(() => {
    if (username) {
      fetchProfileAndPosts();
    }
  }, [username, fetchProfileAndPosts]);

  const handleFollowToggle = useCallback(async () => {
    if (!profileUser || !user) return;
    triggerHaptic("light");
    setFollowLoading(true);

    try {
      const data = await apiFetch(`/api/users/follow/${profileUser._id}`, {
        method: "PUT",
      });
      if (data.error) {
        Alert.alert("Error", data.error);
        return;
      }

      toggleFollowInStore(profileUser._id);
      setIsFollowing((prev) => !prev);
      setProfileUser((prev) =>
        prev
          ? {
              ...prev,
              followers: isFollowing
                ? prev.followers.filter((id) => id !== user._id)
                : [...prev.followers, user._id],
            }
          : null,
      );
    } catch (e) {
      console.log(e);
    } finally {
      setFollowLoading(false);
    }
  }, [profileUser, user, isFollowing, toggleFollowInStore]);

  const handleToggleLike = useCallback(
    async (postId: string) => {
      triggerHaptic("light");
      try {
        const data = await apiFetch(`/api/posts/like/${postId}`, {
          method: "PUT",
        });
        if (data.error) return;

        setPosts((prevPosts) =>
          prevPosts.map((p) => {
            if (p._id === postId) {
              const liked = p.likes.includes(user?._id || "");
              return {
                ...p,
                likes: liked
                  ? p.likes.filter((id) => id !== user?._id)
                  : [...p.likes, user?._id || ""],
              };
            }
            return p;
          }),
        );

        if (user?._id) {
          updatePostLikes(postId, user._id);
        }
      } catch (e) {
        console.log(e);
      }
    },
    [user?._id, updatePostLikes],
  );

  const renderPostItem = useCallback(
    ({ item }: { item: Post }) => (
      <PostCard item={item} onToggleLike={handleToggleLike} />
    ),
    [handleToggleLike],
  );

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!profileUser) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.bg }]}>
        <Text style={{ color: colors.textSubtle }}>
          User profile not found.
        </Text>
      </View>
    );
  }

  const isMe = user?._id === profileUser._id;

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <FlatList
        data={posts}
        renderItem={renderPostItem}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={10}
        removeClippedSubviews={Platform.OS === "android"}
        ListHeaderComponent={
          <View
            style={[
              styles.profileHeader,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.profileMeta}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.name, { color: colors.text }]}>
                  {profileUser.name}
                </Text>
                <Text
                  style={[styles.usernameHeader, { color: colors.textMuted }]}
                >
                  @{profileUser.username}
                </Text>
                <Text style={[styles.bio, { color: colors.textSub }]}>
                  {profileUser.bio || "No bio yet."}
                </Text>
              </View>
              <Image
                source={getAvatarSource(profileUser.profilePic)}
                style={[
                  styles.profileAvatar,
                  { borderColor: colors.borderSub },
                ]}
              />
            </View>

            <View style={styles.followStats}>
              <Text style={[styles.statsText, { color: colors.textSubtle }]}>
                {profileUser.followers.length} followers
              </Text>
              <View
                style={[styles.dot, { backgroundColor: colors.textSubtle }]}
              />
              <Text style={[styles.statsText, { color: colors.textSubtle }]}>
                {profileUser.following.length} following
              </Text>
            </View>

            {isMe ? (
              <TouchableOpacity
                style={[styles.editBtn, { borderColor: colors.borderSub }]}
                onPress={() => router.push("/profile")}
              >
                <Text style={[styles.editBtnText, { color: colors.text }]}>
                  Edit Profile
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[
                  styles.followBtn,
                  { backgroundColor: colors.primary },
                  isFollowing && { backgroundColor: colors.borderSub },
                ]}
                onPress={handleFollowToggle}
                disabled={followLoading}
              >
                {followLoading ? (
                  <ActivityIndicator
                    color={isFollowing ? "#FFF" : "#121212"}
                    size="small"
                  />
                ) : (
                  <Text
                    style={[
                      styles.followBtnText,
                      isFollowing && { color: colors.textMuted },
                    ]}
                  >
                    {isFollowing ? "Unfollow" : "Follow"}
                  </Text>
                )}
              </TouchableOpacity>
            )}

            <Text style={[styles.threadsTitle, { color: colors.text }]}>
              Posts ({posts.length})
            </Text>
          </View>
        }
        ListEmptyComponent={
          loadingPosts ? (
            <ActivityIndicator
              size="small"
              color={colors.primary}
              style={{ marginTop: 20 }}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={[styles.emptyText, { color: colors.textSubtle }]}>
                This user has no posts yet.
              </Text>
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
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  profileHeader: {
    padding: 20,
    borderBottomWidth: 1,
  },
  profileMeta: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: "700",
  },
  usernameHeader: {
    fontSize: 14,
    marginTop: 4,
  },
  bio: {
    fontSize: 15,
    marginTop: 10,
    lineHeight: 22,
  },
  profileAvatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 2,
  },
  followStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 16,
  },
  statsText: {
    fontSize: 14,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
  },
  editBtn: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 16,
  },
  editBtnText: {
    fontSize: 14,
    fontWeight: "700",
  },
  followBtn: {
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 16,
  },
  followBtnText: {
    color: "#FFF",
    fontSize: 14,
    fontWeight: "700",
  },
  threadsTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginTop: 24,
  },
  listContainer: {
    paddingBottom: 24,
  },
  emptyContainer: {
    padding: 40,
    alignItems: "center",
  },
  emptyText: {
    textAlign: "center",
    fontSize: 14,
  },
});
