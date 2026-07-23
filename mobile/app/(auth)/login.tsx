import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { apiFetch } from "../../lib/api";
import { triggerHaptic } from "../../lib/utils";
import { useThemeColors } from "../../constants/theme";
import useUserStore from "../../store/userStore";
import ThemeToggleButton from "../../components/ThemeToggleButton";

export default function LoginScreen() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const setUser = useUserStore((state) => state.setUser);
  const colors = useThemeColors();

  // Input states
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    triggerHaptic("light");

    if (!username.trim() || !password.trim()) {
      Alert.alert(
        "Required Fields",
        "Please enter your username and password.",
      );
      return;
    }

    if (!isLogin) {
      if (!name.trim() || !email.trim()) {
        Alert.alert(
          "Required Fields",
          "Please fill in all details for sign up.",
        );
        return;
      }
      if (!email.includes("@")) {
        Alert.alert("Invalid Email", "Please enter a valid email address.");
        return;
      }
      if (password.length < 6) {
        Alert.alert(
          "Weak Password",
          "Password must be at least 6 characters long.",
        );
        return;
      }
    }

    setLoading(true);

    const endpoint = isLogin ? "/api/users/login" : "/api/users/signup";
    const bodyData = isLogin
      ? { username: username.trim(), password }
      : {
          name: name.trim(),
          email: email.trim(),
          username: username.trim(),
          password,
        };

    try {
      const data = await apiFetch(endpoint, {
        method: "POST",
        body: bodyData,
      });

      if (data.error) {
        Alert.alert("Authentication Failed", data.error);
        return;
      }

      triggerHaptic("success");
      await setUser(data); //! setting user object in zustand store
      router.replace("/(tabs)"); //! replacing current route with tabs route
    } catch (err) {
      Alert.alert(
        "Error",
        "Something went wrong. Please check your network connection.",
      );
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    triggerHaptic("light");
    setIsLogin(!isLogin);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={[styles.container, { backgroundColor: colors.bg }]}
    >
      <View style={styles.topBar}>
        <ThemeToggleButton />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.headerBox}>
          <View
            style={[
              styles.logoCircle,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Ionicons
              name="chatbubbles-sharp"
              size={36}
              color={colors.primary}
            />
          </View>
          <Text style={[styles.appName, { color: colors.text }]}>
            Boog & Chat
          </Text>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.title, { color: colors.text }]}>
            {isLogin ? "Welcome Back 👋" : "Create Account ✨"}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {isLogin
              ? "Enter your credentials to access real-time chat"
              : "Fill in details below to get started"}
          </Text>

          <View style={styles.form}>
            {!isLogin ? (
              <>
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
                    placeholder="John Doe"
                    placeholderTextColor={colors.textSubtle}
                    value={name}
                    onChangeText={setName}
                    autoCapitalize="none"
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
                    placeholder="john@example.com"
                    placeholderTextColor={colors.textSubtle}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                  />
                </View>
              </>
            ) : null}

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
                placeholder="john_doe"
                placeholderTextColor={colors.textSubtle}
                autoCapitalize="none"
                value={username}
                onChangeText={setUsername}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.textMuted }]}>
                Password
              </Text>
              <View style={styles.passwordWrapper}>
                <TextInput
                  style={[
                    styles.input,
                    {
                      flex: 1,
                      color: colors.text,
                      backgroundColor: colors.cardSub,
                      borderColor: colors.border,
                    },
                  ]}
                  placeholder="••••••••"
                  placeholderTextColor={colors.textSubtle}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeBtn}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={20}
                    color={colors.textSubtle}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.submitBtn,
                {
                  backgroundColor: colors.primary,
                  shadowColor: colors.primary,
                },
              ]}
              onPress={handleSubmit}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#FFF" />
              ) : (
                <Text style={styles.submitBtnText}>
                  {isLogin ? "Sign In" : "Sign Up"}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: colors.textMuted }]}>
              {isLogin
                ? "Don't have an account? "
                : "Already have an account? "}
            </Text>
            <TouchableOpacity onPress={toggleMode} activeOpacity={0.7}>
              <Text style={[styles.toggleText, { color: colors.primary }]}>
                {isLogin ? "Sign Up" : "Sign In"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 10,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
    paddingTop: 80,
  },
  headerBox: {
    alignItems: "center",
    marginBottom: 28,
  },
  logoCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    marginBottom: 10,
  },
  appName: {
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: 0.5,
  },
  card: {
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 6,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  form: {
    gap: 16,
  },
  inputGroup: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  passwordWrapper: {
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
  },
  input: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    borderWidth: 1,
  },
  eyeBtn: {
    position: "absolute",
    right: 14,
    padding: 4,
  },
  submitBtn: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
  },
  submitBtnText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },
  footerText: {
    fontSize: 14,
  },
  toggleText: {
    fontSize: 14,
    fontWeight: "700",
  },
});
