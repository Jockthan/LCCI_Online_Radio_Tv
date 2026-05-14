import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";

const TAB_BAR_HEIGHT = Platform.OS === "web" ? 84 : 80;
const ADMIN_SESSION_KEY = "lcci_admin_session";

const MENU_ITEMS = [
  {
    section: "Explore",
    items: [
      { label: "Notifications", icon: "bell", route: "/notifications", color: "#EF4444" },
      { label: "Events", icon: "calendar", route: "/events", color: "#1B3A6B" },
      { label: "About LCCI", icon: "info", route: "/about", color: "#1E4D8C" },
      { label: "Donate", icon: "gift", route: "/donate", color: "#C9A84C" },
    ],
  },
  {
    section: "Connect",
    items: [
      { label: "Contact Us", icon: "mail", route: null, color: "#0D2241" },
      { label: "Share App", icon: "share-2", route: null, color: "#132D55" },
      { label: "Rate the App", icon: "star", route: null, color: "#2563EB" },
    ],
  },
];

export default function MoreScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 84 : insets.bottom + TAB_BAR_HEIGHT;

  const [showLogin, setShowLogin] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!username || !password) {
      setError("Please enter username and password.");
      return;
    }
    setLoading(true);
    setError("");
    await new Promise((r) => setTimeout(r, 800));
    if (username.trim().toLowerCase() === "admin" && password === "lcci@2025") {
      await AsyncStorage.setItem(ADMIN_SESSION_KEY, JSON.stringify({ username: "admin", loggedIn: true }));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowLogin(false);
      setUsername("");
      setPassword("");
      setLoading(false);
      router.push("/admin" as any);
    } else {
      setLoading(false);
      setError("Invalid credentials. Please try again.");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  return (
    <>
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={{ paddingBottom: bottomPad + 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.navyDark }]}>
          <Text style={styles.headerTitle}>More</Text>
          <Text style={styles.headerSub}>Explore LCCI</Text>
        </View>

        {/* Highlight Cards */}
        <View style={styles.highlightRow}>
          <Pressable
            style={[styles.highlightCard, { backgroundColor: colors.navy }]}
            onPress={() => router.push("/events")}
          >
            <Feather name="calendar" size={26} color={colors.gold} />
            <Text style={styles.highlightLabel}>Events</Text>
            <Text style={styles.highlightSub}>Upcoming</Text>
          </Pressable>
          <Pressable
            style={[styles.highlightCard, { backgroundColor: "#8B1A1A" }]}
            onPress={() => router.push("/donate")}
          >
            <Feather name="gift" size={26} color="#FCA5A5" />
            <Text style={styles.highlightLabel}>Donate</Text>
            <Text style={styles.highlightSub}>Support LCCI</Text>
          </Pressable>
          <Pressable
            style={[styles.highlightCard, { backgroundColor: "#064E3B" }]}
            onPress={() => router.push("/about")}
          >
            <Feather name="info" size={26} color="#6EE7B7" />
            <Text style={styles.highlightLabel}>About</Text>
            <Text style={styles.highlightSub}>Our Mission</Text>
          </Pressable>
        </View>

        {/* Menu Sections */}
        {MENU_ITEMS.map((section) => (
          <View key={section.section} style={styles.menuSection}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
              {section.section.toUpperCase()}
            </Text>
            <View style={[styles.menuGroup, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {section.items.map((item, index) => (
                <React.Fragment key={item.label}>
                  <Pressable
                    style={styles.menuItem}
                    onPress={() => item.route && router.push(item.route as any)}
                  >
                    <View style={[styles.menuIcon, { backgroundColor: item.color }]}>
                      <Feather name={item.icon as any} size={18} color="#fff" />
                    </View>
                    <Text style={[styles.menuLabel, { color: colors.text }]}>{item.label}</Text>
                    <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
                  </Pressable>
                  {index < section.items.length - 1 && (
                    <View style={[styles.divider, { backgroundColor: colors.border }]} />
                  )}
                </React.Fragment>
              ))}
            </View>
          </View>
        ))}

        {/* Social Links */}
        <View style={styles.menuSection}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>FOLLOW US</Text>
          <View style={styles.socialRow}>
            {[
              { name: "youtube", color: "#EF4444" },
              { name: "instagram", color: "#E1306C" },
              { name: "facebook", color: "#1877F2" },
              { name: "twitter", color: "#1DA1F2" },
            ].map((social) => (
              <Pressable
                key={social.name}
                style={[styles.socialBtn, { backgroundColor: social.color + "20", borderColor: social.color + "30" }]}
              >
                <Feather name={social.name as any} size={22} color={social.color} />
              </Pressable>
            ))}
          </View>
        </View>

        {/* App Info — hidden admin trigger on LCCI */}
        <View style={styles.appInfo}>
          <Pressable onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setShowLogin(true);
          }}>
            <Text style={[styles.appName, { color: colors.text }]}>LCCI</Text>
          </Pressable>
          <Text style={[styles.appVersion, { color: colors.mutedForeground }]}>
            Life Changers Club International
          </Text>
          <Text style={[styles.appCopy, { color: colors.mutedForeground }]}>Version 1.0.0 • © 2025 LCCI</Text>
        </View>
      </ScrollView>

      {/* Hidden Admin Login Modal */}
      <Modal
        visible={showLogin}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setShowLogin(false);
          setError("");
          setUsername("");
          setPassword("");
        }}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <Pressable style={styles.backdropTap} onPress={() => {
            setShowLogin(false);
            setError("");
            setUsername("");
            setPassword("");
          }} />

          <View style={styles.loginSheet}>
            {/* Lock Icon */}
            <View style={styles.loginIconWrap}>
              <View style={[styles.loginIconCircle, { backgroundColor: colors.navyDark }]}>
                <Feather name="lock" size={24} color={colors.gold} />
              </View>
            </View>

            <Text style={[styles.loginTitle, { color: colors.text }]}>Admin Access</Text>
            <Text style={[styles.loginSub, { color: colors.mutedForeground }]}>
              Sign in to manage LCCI content
            </Text>

            {/* Username */}
            <View style={[styles.inputWrap, { borderColor: username ? colors.navy : colors.border, backgroundColor: colors.background }]}>
              <Feather name="user" size={16} color={colors.mutedForeground} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="Username"
                placeholderTextColor={colors.mutedForeground}
                value={username}
                onChangeText={(v) => { setUsername(v); setError(""); }}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* Password */}
            <View style={[styles.inputWrap, { borderColor: password ? colors.navy : colors.border, backgroundColor: colors.background }]}>
              <Feather name="key" size={16} color={colors.mutedForeground} />
              <TextInput
                style={[styles.input, { color: colors.text }]}
                placeholder="Password"
                placeholderTextColor={colors.mutedForeground}
                value={password}
                onChangeText={(v) => { setPassword(v); setError(""); }}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Pressable onPress={() => setShowPassword((p) => !p)} hitSlop={8}>
                <Feather name={showPassword ? "eye-off" : "eye"} size={16} color={colors.mutedForeground} />
              </Pressable>
            </View>

            {/* Error */}
            {error !== "" && (
              <View style={styles.errorRow}>
                <Feather name="alert-circle" size={13} color="#EF4444" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Login Button */}
            <Pressable
              style={[styles.loginBtn, { backgroundColor: colors.navyDark, opacity: loading ? 0.7 : 1 }]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <Feather name="log-in" size={17} color={colors.gold} />
                  <Text style={styles.loginBtnText}>Sign In</Text>
                </>
              )}
            </Pressable>

            {/* Cancel */}
            <Pressable
              style={styles.cancelBtn}
              onPress={() => {
                setShowLogin(false);
                setError("");
                setUsername("");
                setPassword("");
              }}
            >
              <Text style={[styles.cancelText, { color: colors.mutedForeground }]}>Cancel</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 20 },
  headerTitle: { fontSize: 26, color: "#fff", fontFamily: "Inter_700Bold" },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular", marginTop: 2 },
  highlightRow: { flexDirection: "row", paddingHorizontal: 16, paddingTop: 20, gap: 10 },
  highlightCard: { flex: 1, borderRadius: 16, padding: 16, alignItems: "center", gap: 6 },
  highlightLabel: { color: "#fff", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  highlightSub: { color: "rgba(255,255,255,0.5)", fontSize: 10, fontFamily: "Inter_400Regular" },
  menuSection: { paddingHorizontal: 16, marginTop: 24 },
  sectionLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, marginBottom: 10 },
  menuGroup: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  menuItem: { flexDirection: "row", alignItems: "center", padding: 14, gap: 14 },
  menuIcon: { width: 38, height: 38, borderRadius: 10, justifyContent: "center", alignItems: "center" },
  menuLabel: { flex: 1, fontSize: 15, fontFamily: "Inter_500Medium" },
  divider: { height: 1, marginLeft: 66 },
  socialRow: { flexDirection: "row", gap: 12 },
  socialBtn: { width: 52, height: 52, borderRadius: 14, justifyContent: "center", alignItems: "center", borderWidth: 1 },
  appInfo: { alignItems: "center", paddingVertical: 32 },
  appName: { fontSize: 20, fontFamily: "Inter_700Bold", letterSpacing: 2 },
  appVersion: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 4 },
  appCopy: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 4 },
  modalBackdrop: { flex: 1, justifyContent: "flex-end" },
  backdropTap: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.55)" },
  loginSheet: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 28,
    paddingBottom: Platform.OS === "ios" ? 44 : 28,
    gap: 12,
  },
  loginIconWrap: { alignItems: "center", marginBottom: 4 },
  loginIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  loginTitle: { fontSize: 22, fontFamily: "Inter_700Bold", textAlign: "center" },
  loginSub: { fontSize: 13, fontFamily: "Inter_400Regular", textAlign: "center", marginBottom: 4 },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
    gap: 10,
  },
  input: { flex: 1, fontSize: 15, fontFamily: "Inter_400Regular", padding: 0 },
  errorRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  errorText: { color: "#EF4444", fontSize: 13, fontFamily: "Inter_400Regular" },
  loginBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 15,
    borderRadius: 16,
    marginTop: 4,
  },
  loginBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_700Bold" },
  cancelBtn: { alignItems: "center", paddingVertical: 8 },
  cancelText: { fontSize: 14, fontFamily: "Inter_500Medium" },
});
