import { useState, useRef, useEffect } from 'react';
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
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { apiFetch } from '../../lib/api';
import useUserStore from '../../store/userStore';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, setUser, logout } = useUserStore();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [username, setUsername] = useState(user?.username || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [password, setPassword] = useState('');
  const [profilePic, setProfilePic] = useState(user?.profilePic || '');
  const [loading, setLoading] = useState(false);
  const [freezeLoading, setFreezeLoading] = useState(false);

  const [followingList, setFollowingList] = useState<any[]>([]);
  const [loadingFollowing, setLoadingFollowing] = useState(true);
  const [unfollowLoadingId, setUnfollowLoadingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchFollowing = async () => {
      try {
        setLoadingFollowing(true);
        const data = await apiFetch('/api/users/following');
        if (data.error) {
          Alert.alert('Error', data.error);
          return;
        }
        if (Array.isArray(data)) {
          setFollowingList(data);
        }
      } catch (err) {
        console.log('Error loading following list:', err);
      } finally {
        setLoadingFollowing(false);
      }
    };
    fetchFollowing();
  }, []);

  const handleUnfollow = async (userId: string) => {
    setUnfollowLoadingId(userId);
    try {
      const data = await apiFetch(`/api/users/follow/${userId}`, {
        method: 'PUT',
      });
      if (data.error) {
        Alert.alert('Error', data.error);
        return;
      }

      Alert.alert('Success', 'Unfollowed successfully.');
      setFollowingList((prev) => prev.filter((u) => u._id !== userId));
    } catch (err) {
      console.log('Error unfollowing:', err);
      Alert.alert('Error', 'Failed to unfollow user.');
    } finally {
      setUnfollowLoadingId(null);
    }
  };

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission Required', 'Cozy Room needs access to your gallery to upload profile photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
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
      Alert.alert('Error', 'Please fill in Name, Username, and Email fields.');
      return;
    }

    setLoading(true);
    try {
      const data = await apiFetch(`/api/users/update/${user?._id}`, {
        method: 'PUT',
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
        Alert.alert('Error', data.error);
        return;
      }

      Alert.alert('Success', 'Profile updated successfully!');
      setUser(data);
      setPassword('');
    } catch (e) {
      Alert.alert('Error', 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleFreeze = () => {
    Alert.alert('Freeze Account', 'Are you sure you want to deactivate your account? You will be logged out immediately.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Freeze',
        style: 'destructive',
        onPress: async () => {
          setFreezeLoading(true);
          try {
            const data = await apiFetch('/api/users/freeze', {
              method: 'PUT',
            });
            if (data.error) {
              Alert.alert('Error', data.error);
              return;
            }
            Alert.alert('Account Frozen', 'Your account has been frozen.');
            await logout();
          } catch (e) {
            Alert.alert('Error', 'Failed to freeze account.');
          } finally {
            setFreezeLoading(false);
          }
        },
      },
    ]);
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await apiFetch('/api/users/logout', { method: 'POST' });
          } catch (e) {}
          await logout();
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Profile Card */}
        <View style={styles.avatarBlock}>
          <TouchableOpacity onPress={pickImage} style={styles.imagePickerBtn}>
            <Image source={{ uri: profilePic || 'https://via.placeholder.com/150' }} style={styles.avatar} />
            <View style={styles.cameraIconContainer}>
              <Ionicons name="camera" size={16} color="#fff" />
            </View>
          </TouchableOpacity>
          <Text style={styles.nameHeader}>{user?.name}</Text>
          <Text style={styles.usernameHeader}>@{user?.username}</Text>
        </View>

        {/* Editing fields */}
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Full Name</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Username</Text>
            <TextInput style={styles.input} value={username} onChangeText={setUsername} autoCapitalize="none" />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput style={styles.input} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Bio / Status</Text>
            <TextInput style={styles.input} value={bio} onChangeText={setBio} multiline />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>New Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Leave blank to keep current"
              placeholderTextColor="#718096"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={handleUpdate} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Save Changes</Text>}
          </TouchableOpacity>
        </View>

        {/* Following List Section */}
        <View style={styles.followingSection}>
          <Text style={styles.followingTitle}>Following ({followingList.length})</Text>

          {loadingFollowing ? (
            <ActivityIndicator size="small" color="#3182ce" style={{ marginVertical: 20 }} />
          ) : followingList.length === 0 ? (
            <View style={styles.emptyFollowing}>
              <Text style={styles.emptyFollowingText}>You are not following anyone yet.</Text>
            </View>
          ) : (
            <View style={styles.followingList}>
              {followingList.map((fUser: any) => (
                <View key={fUser._id} style={styles.followingItem}>
                  <View style={styles.followingUserInfo}>
                    <Image
                      source={{ uri: fUser.profilePic || 'https://via.placeholder.com/150' }}
                      style={styles.followingAvatar}
                    />
                    <View style={styles.followingNameContainer}>
                      <Text style={styles.followingUsername}>@{fUser.username}</Text>
                      <Text style={styles.followingName} numberOfLines={1}>{fUser.name}</Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.unfollowBtnMini}
                    onPress={() => handleUnfollow(fUser._id)}
                    disabled={unfollowLoadingId === fUser._id}
                  >
                    {unfollowLoadingId === fUser._id ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={styles.unfollowBtnTextMini}>Unfollow</Text>
                    )}
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Dangerous actions footer */}
        <View style={styles.footerActions}>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color="#fff" />
            <Text style={styles.btnText}>Logout</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.freezeBtn} onPress={handleFreeze} disabled={freezeLoading}>
            {freezeLoading ? (
              <ActivityIndicator color="#e53e3e" />
            ) : (
              <>
                <Ionicons name="snow-outline" size={18} color="#e53e3e" />
                <Text style={[styles.btnText, { color: '#e53e3e' }]}>Freeze Account</Text>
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
    backgroundColor: '#121212',
  },
  scrollContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  avatarBlock: {
    alignItems: 'center',
    marginBottom: 28,
  },
  imagePickerBtn: {
    position: 'relative',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: '#4a5568',
  },
  cameraIconContainer: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: '#3182ce',
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#121212',
  },
  nameHeader: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 12,
  },
  usernameHeader: {
    fontSize: 14,
    color: '#a0aec0',
    marginTop: 4,
  },
  form: {
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#2d3748',
    gap: 16,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#a0aec0',
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: '#2d3748',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#fff',
    borderWidth: 1,
    borderColor: '#4a5568',
  },
  saveBtn: {
    backgroundColor: '#3182ce',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  saveText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 'bold',
  },
  footerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 24,
    gap: 12,
  },
  logoutBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#4a5568',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  freezeBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#e53e3e',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  btnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  followingSection: {
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#2d3748',
    marginTop: 20,
  },
  followingTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  emptyFollowing: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyFollowingText: {
    color: '#718096',
    fontSize: 14,
  },
  followingList: {
    gap: 12,
  },
  followingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    width: '100%',
  },
  followingUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  followingAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },
  followingNameContainer: {
    flex: 1,
  },
  followingUsername: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  followingName: {
    fontSize: 12,
    color: '#a0aec0',
  },
  unfollowBtnMini: {
    backgroundColor: '#e53e3e',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unfollowBtnTextMini: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
