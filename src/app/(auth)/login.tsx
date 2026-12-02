
import { useEffect, useState } from "react";

import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { isAdminPreviewCredential, isAdminPreviewEnabled } from "@/features/admin/config/admin-preview";
import { useAdminPreview } from "@/features/admin/context/admin-preview-context";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { isSuperAdminRole } from "@/features/auth/utils/roles";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
    const router = useRouter();
const login = useAuthStore((state) => state.login);
  const { signIn: signInAdminPreview } = useAdminPreview();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Animation values
  const [fadeAnim] = useState(() => new Animated.Value(0));
  const [slideAnim] = useState(() => new Animated.Value(40));
  const [floatAnim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    // Entry animation
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 900,
        useNativeDriver: true,
      }),

      Animated.spring(slideAnim, {
        toValue: 0,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Continuous floating animation
    const floatingAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),

        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: true,
        }),
      ])
    );

    floatingAnimation.start();

    return () => {
      floatingAnimation.stop();
    };
  }, [fadeAnim, slideAnim, floatAnim]);

  const handleLogin = async () => {
    setError("");

    if (!email.trim() || !password.trim()) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      if (isAdminPreviewCredential(email, password)) {
        await signInAdminPreview();
        router.replace("/admin/dashboard");
        return;
      }

      await login(email.trim(), password);
      const authenticatedUser = useAuthStore.getState().user;
      router.replace(isSuperAdminRole(authenticatedUser?.role) ? "/admin/dashboard" : authenticatedUser?.role?.trim().toLowerCase() === "admin" ? "/admin/users" : "/tracking");
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        "Unable to login. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const floatingTranslate = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -12],
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
  style={{ flex: 1 }}
  behavior={Platform.OS === "ios" ? "padding" : "height"}
  keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
>
        <ScrollView
  contentContainerStyle={{
    flexGrow: 1,
    justifyContent: "center",
    paddingBottom: 30,
  }}
  keyboardShouldPersistTaps="handled"
  keyboardDismissMode="on-drag"
  showsVerticalScrollIndicator={false}
>
          <Animated.View
            style={[
              styles.container,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            {/* Branding section */}
            <View style={styles.hero}>
              <Animated.View
                style={[
                  styles.logoOuter,
                  {
                    transform: [
                      { translateY: floatingTranslate },
                    ],
                  },
                ]}
              >
                <View style={styles.logoInner}>
                  <Text style={styles.logoIcon}>T</Text>
                </View>
              </Animated.View>

              <Text style={styles.brandName}>
                TRACKING
              </Text>

              <Text style={styles.brandSubtitle}>
                Smart Location Management
              </Text>
            </View>

            {/* Login form */}
            <View style={styles.form}>
              <Text style={styles.heading}>
                Welcome Back
              </Text>

              <Text style={styles.description}>
                Sign in to continue to your account.
              </Text>

              {/* Email */}
              <Text style={styles.label}>
                Email Address
              </Text>

              <View style={styles.inputContainer}>
                <Text style={styles.inputIcon}>@</Text>

                <TextInput
                  style={styles.input}
                  placeholder="Enter your email"
                  placeholderTextColor="#94A3B8"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              {/* Password */}
              <Text style={styles.label}>
                Password
              </Text>

              <View style={styles.inputContainer}>
                <Text style={styles.inputIcon}>●</Text>

                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor="#94A3B8"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                />

                <Pressable
                  onPress={() =>
                    setShowPassword(!showPassword)
                  }
                  hitSlop={10}
                >
                  <Text style={styles.showPassword}>
                    {showPassword ? "Hide" : "Show"}
                  </Text>
                </Pressable>
              </View>

              {/* Error */}
              {!!error && (
                <Text style={styles.error}>
                  {error}
                </Text>
              )}

              {/* Login button */}
              <Pressable
                style={({ pressed }) => [
                  styles.loginButton,
                  pressed && styles.buttonPressed,
                  loading && styles.buttonDisabled,
                ]}
                onPress={handleLogin}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.loginButtonText}>
                    Sign In
                  </Text>
                )}
              </Pressable>

              {isAdminPreviewEnabled && (
                <Text style={styles.previewHint}>
                  Development admin preview: admin@trackingapp.test / TrackAdmin@2026
                </Text>
              )}

              {/* Security message */}
              <View style={styles.security}>
                <Text style={styles.securityIcon}>✓</Text>

                <Text style={styles.securityText}>
                  Secure authentication and location tracking
                </Text>
              </View>
            </View>

            <Text style={styles.footer}>
              © 2026 Tracking Application
            </Text>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },

  safeArea: {
    flex: 1,
    backgroundColor: "#F5F8FF",
  },

  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },

  container: {
    flex: 1,
    paddingHorizontal: 26,
    paddingVertical: 35,
    justifyContent: "center",
  },

  hero: {
    alignItems: "center",
    marginBottom: 42,
  },

  logoOuter: {
    width: 108,
    height: 108,
    borderRadius: 35,
    backgroundColor: "#DBEAFE",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },

  logoInner: {
    width: 76,
    height: 76,
    borderRadius: 25,
    backgroundColor: "#2563EB",
    justifyContent: "center",
    alignItems: "center",
  },

  logoIcon: {
    color: "#FFFFFF",
    fontSize: 38,
    fontWeight: "800",
  },

  brandName: {
    fontSize: 23,
    fontWeight: "800",
    letterSpacing: 3,
    color: "#0F172A",
  },

  brandSubtitle: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 7,
  },

  form: {
    backgroundColor: "#FFFFFF",
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#E8EEF8",
    shadowColor: "#1E40AF",
    shadowOpacity: 0.07,
    shadowRadius: 20,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    elevation: 4,
  },

  heading: {
    fontSize: 27,
    fontWeight: "800",
    color: "#0F172A",
  },

  description: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 8,
    marginBottom: 30,
  },

  label: {
    fontSize: 13,
    color: "#334155",
    fontWeight: "700",
    marginBottom: 9,
  },

  inputContainer: {
    height: 55,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 13,
    paddingHorizontal: 15,
    marginBottom: 22,
  },

  inputIcon: {
    fontSize: 17,
    color: "#64748B",
    marginRight: 12,
  },

  input: {
    flex: 1,
    height: "100%",
    fontSize: 14,
    color: "#0F172A",
  },

  showPassword: {
    color: "#2563EB",
    fontWeight: "700",
    fontSize: 12,
  },

  error: {
    color: "#DC2626",
    fontSize: 13,
    marginBottom: 15,
  },

  loginButton: {
    height: 56,
    backgroundColor: "#2563EB",
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 5,
    shadowColor: "#2563EB",
    shadowOpacity: 0.22,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    elevation: 4,
  },

  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },

  buttonDisabled: {
    opacity: 0.7,
  },

  loginButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },

  security: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 24,
    gap: 7,
  },

  securityIcon: {
    color: "#16A34A",
    fontSize: 15,
    fontWeight: "800",
  },

  securityText: {
    color: "#64748B",
    fontSize: 11,
  },

  previewHint: {
    color: "#9A6A2F",
    fontSize: 10,
    lineHeight: 15,
    textAlign: "center",
    marginTop: 12,
  },

  footer: {
    textAlign: "center",
    color: "#94A3B8",
    fontSize: 11,
    marginTop: 30,
  },
});
