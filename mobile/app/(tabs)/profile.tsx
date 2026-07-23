import { useState, useEffect, useCallback } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useRouter, useFocusEffect } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Ionicons } from "@expo/vector-icons";
import { apiFetch } from "../../lib/api";
import { triggerHaptic, getAvatarSource } from "../../lib/utils";
import { useThemeColors } from "../../constants/theme";
import useUserStore from "../../store/userStore";

export default function ProfileScreen() {
  const router = useRouter();
  const { user, setUser, logout, toggleFollowInStore } = useUserStore();
  const colors = useThemeColors();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [username, setUsername] = useState(user?.username || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [password, setPassword] = useState("");
  const [profilePic, setProfilePic] = useState(user?.profilePic || "");
  const [loading, setLoading] = useState(false);
  const [freezeLoading, setFreezeLoading] = useState(false);

  const [followingList, setFollowingList] = useState<any[]>([]);
  const [loadingFollowing, setLoadingFollowing] = useState(true);
  const [unfollowLoadingId, setUnfollowLoadingId] = useState<string | null>(
    null,
  );

  const fetchFollowing = useCallback(async () => {
    try {
      setLoadingFollowing(true);
      const data = await apiFetch("/api/users/following");
      if (data.error) {
        Alert.alert("Error", data.error);
        return;
      }
      if (Array.isArray(data)) {
        setFollowingList(data);
      }
    } catch (err) {
      console.log("Error loading following list:", err);
    } finally {
      setLoadingFollowing(false);
    }
  }, []);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setUsername(user.username || "");
      setBio(user.bio || "");
      setProfilePic(user.profilePic || "");
    }
  }, [user]);

  // Re-fetch following list automatically whenever the Profile screen comes into focus
  useFocusEffect(
    useCallback(() => {
      fetchFollowing();
    }, [fetchFollowing]),
  );

  const handleUnfollow = async (userId: string) => {
    triggerHaptic("light");
    setUnfollowLoadingId(userId);
    try {
      const data = await apiFetch(`/api/users/follow/${userId}`, {
        method: "PUT",
      });
      if (data.error) {
        Alert.alert("Error", data.error);
        return;
      }

      // Synchronize global store and local list
      toggleFollowInStore(userId);
      setFollowingList((prev) => prev.filter((u) => u._id !== userId));
      Alert.alert("Success", "Unfollowed user successfully.");
    } catch (err) {
      console.log("Error unfollowing:", err);
      Alert.alert("Error", "Failed to unfollow user.");
    } finally {
      setUnfollowLoadingId(null);
    }
  };

  const pickImage = async () => {
    triggerHaptic("light");
    const permissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert(
        "Permission Required",
        "App needs access to your gallery to upload profile photo.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.5,
      base64: true,
    });

    if (!result.canceled && result.assets[0].base64) {
      setProfilePic(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  };

  const handleUpdate = async () => {
    if (!name.trim() || !username.trim() || !email.trim()) {
      Alert.alert("Error", "Please fill in Name, Username, and Email fields.");
      return;
    }

    triggerHaptic("light");
    setLoading(true);
    try {
      const data = await apiFetch(`/api/users/update/${user?._id}`, {
        method: "PUT",
        body: {
          name: name.trim(),
          email: email.trim(),
          username: username.trim(),
          bio: bio.trim(),
          password: password || undefined,
          profilePic,
        },
      });

      if (data.error) {
        Alert.alert("Error", data.error);
        return;
      }

      Alert.alert("Success", "Profile updated successfully!");
      setUser(data);
      setPassword("");
    } catch (e) {
      console.log("Error updating profile:", e);
      Alert.alert("Error", "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleFreeze = () => {
    triggerHaptic("warning");
    Alert.alert(
      "Freeze Account",
      "Are you sure you want to deactivate your account? You will be logged out immediately.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Freeze",
          style: "destructive",
          onPress: async () => {
            setFreezeLoading(true);
            try {
              const data = await apiFetch("/api/users/freeze", {
                method: "PUT",
              });
              if (data.error) {
                Alert.alert("Error", data.error);
                return;
              }
              Alert.alert("Account Frozen", "Your account has been frozen.");
              await logout();
              router.replace("/(auth)/login");
            } catch (e) {
              console.log("Error freezing account:", e);
              Alert.alert("Error", "Failed to freeze account.");
            } finally {
              setFreezeLoading(false);
            }
          },
        },
      ],
    );
  };

  const handleLogout = () => {
    triggerHaptic("light");
    Alert.alert("Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await apiFetch("/api/users/logout", { method: "POST" });
          } catch (e) {
            console.log("Error logging out from server:", e);
          }
          await logout();
          router.replace("/(auth)/login");
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[styles.container, { backgroundColor: colors.bg }]}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.avatarBlock}>
          <TouchableOpacity
            onPress={pickImage}
            style={styles.imagePickerBtn}
            activeOpacity={0.8}
          >
            <Image
              source={getAvatarSource(profilePic)}
              style={[styles.avatar, { borderColor: colors.borderSub }]}
            />
            <View
              style={[
                styles.cameraIconContainer,
                { backgroundColor: colors.primary, borderColor: colors.bg },
              ]}
            >
              <Ionicons name="camera" size={16} color="#FFF" />
            </View>
          </TouchableOpacity>
          <Text style={[styles.nameHeader, { color: colors.text }]}>
            {user?.name}
          </Text>
          <Text style={[styles.usernameHeader, { color: colors.textMuted }]}>
            @{user?.username}
          </Text>
        </View>

        <View
          style={[
            styles.form,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionHeaderTitle, { color: colors.text }]}>
            Edit Profile Info
          </Text>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.textMuted }]}>
              Full Name
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.cardSub,
                  borderColor: colors.border,
                },
              ]}
              value={name}
              onChangeText={setName}
              placeholderTextColor={colors.textSubtle}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.textMuted }]}>
              Username
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.cardSub,
                  borderColor: colors.border,
                },
              ]}
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              placeholderTextColor={colors.textSubtle}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.textMuted }]}>
              Email Address
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.cardSub,
                  borderColor: colors.border,
                },
              ]}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholderTextColor={colors.textSubtle}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.textMuted }]}>
              Bio / Status
            </Text>
            <TextInput
              style={[
                styles.input,
                styles.multilineInput,
                {
                  color: colors.text,
                  backgroundColor: colors.cardSub,
                  borderColor: colors.border,
                },
              ]}
              value={bio}
              onChangeText={setBio}
              multiline
              placeholder="Tell us about yourself..."
              placeholderTextColor={colors.textSubtle}
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.textMuted }]}>
              New Password
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  color: colors.text,
                  backgroundColor: colors.cardSub,
                  borderColor: colors.border,
                },
              ]}
              placeholder="Leave blank to keep current"
              placeholderTextColor={colors.textSubtle}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              autoCapitalize="none"
            />
          </View>

          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: colors.primary }]}
            onPress={handleUpdate}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.saveText}>Save Changes</Text>
            )}
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.followingSection,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.followingTitle, { color: colors.text }]}>
            Following ({followingList.length})
          </Text>

          {loadingFollowing ? (
            <ActivityIndicator
              size="small"
              color={colors.primary}
              style={{ marginVertical: 20 }}
            />
          ) : followingList.length === 0 ? (
            <View style={styles.emptyFollowing}>
              <Text
                style={[
                  styles.emptyFollowingText,
                  { color: colors.textSubtle },
                ]}
              >
                You are not following anyone yet.
              </Text>
            </View>
          ) : (
            <View style={styles.followingList}>
              {followingList.map((fUser: any) => (
                <View key={fUser._id} style={styles.followingItem}>
                  <View style={styles.followingUserInfo}>
                    <Image
                      source={getAvatarSource(fUser.profilePic)}
                      style={[
                        styles.followingAvatar,
                        { borderColor: colors.borderSub },
                      ]}
                    />
                    <View style={styles.followingNameContainer}>
                      <Text
                        style={[
                          styles.followingUsername,
                          { color: colors.text },
                        ]}
                      >
                        @{fUser.username}
                      </Text>
                      <Text
                        style={[
                          styles.followingName,
                          { color: colors.textMuted },
                        ]}
                        numberOfLines={1}
                      >
                        {fUser.name}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={[
                      styles.unfollowBtnMini,
                      { backgroundColor: colors.danger },
                    ]}
                    onPress={() => handleUnfollow(fUser._id)}
                    disabled={unfollowLoadingId === fUser._id}
                    activeOpacity={0.8}
                  >
                    {unfollowLoadingId === fUser._id ? (
                      <ActivityIndicator size="small" color="#FFF" />
                    ) : (
                      <Text style={styles.unfollowBtnTextMini}>Unfollow</Text>
                    )}
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={styles.footerActions}>
          <TouchableOpacity
            style={[styles.logoutBtn, { backgroundColor: colors.borderSub }]}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <Ionicons name="log-out-outline" size={20} color={colors.text} />
            <Text style={[styles.btnText, { color: colors.text }]}>Logout</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.freezeBtn, { borderColor: colors.danger }]}
            onPress={handleFreeze}
            disabled={freezeLoading}
            activeOpacity={0.8}
          >
            {freezeLoading ? (
              <ActivityIndicator color={colors.danger} />
            ) : (
              <>
                <Ionicons name="snow-outline" size={18} color={colors.danger} />
                <Text style={[styles.btnText, { color: colors.danger }]}>
                  Freeze Account
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  avatarBlock: {
    alignItems: "center",
    marginBottom: 24,
  },
  imagePickerBtn: {
    position: "relative",
  },
  avatar: {
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 2,
  },
  cameraIconContainer: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
  },
  nameHeader: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 12,
  },
  usernameHeader: {
    fontSize: 14,
    marginTop: 2,
  },
  form: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    gap: 16,
  },
  sectionHeaderTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    borderWidth: 1,
  },
  multilineInput: {
    minHeight: 64,
    textAlignVertical: "top",
  },
  saveBtn: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  saveText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "700",
  },
  footerActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 24,
    gap: 12,
  },
  logoutBtn: {
    flex: 1,
    flexDirection: "row",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  freezeBtn: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "transparent",
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  btnText: {
    fontSize: 12,
    fontWeight: "700",
  },
  followingSection: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    marginTop: 20,
  },
  followingTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 16,
  },
  emptyFollowing: {
    paddingVertical: 16,
    alignItems: "center",
  },
  emptyFollowingText: {
    fontSize: 14,
  },
  followingList: {
    gap: 12,
  },
  followingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 4,
    width: "100%",
  },
  followingUserInfo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  followingAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
  },
  followingNameContainer: {
    flex: 1,
  },
  followingUsername: {
    fontSize: 14,
    fontWeight: "700",
  },
  followingName: {
    fontSize: 12,
  },
  unfollowBtnMini: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  unfollowBtnTextMini: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "700",
  },
});
