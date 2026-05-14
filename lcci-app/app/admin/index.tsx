import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { getNotificationHistory } from "@/hooks/useNotifications";
import { SERMONS, EVENTS, PROGRAMS } from "@/constants/data";

const ADMIN_SESSION_KEY = "lcci_admin_session";

const MANAGE_SECTIONS = [
  { label: "Push Notifications", desc: "Send alerts, devotionals & announcements", icon: "bell", route: "/admin/notifications", color: "#EF4444", highlight: true },
  { label: "Manage Sermons", desc: "Add, edit or remove sermon content", icon: "book-open", route: "/admin/sermons", color: "#1B3A6B", highlight: false },
  { label: "Manage Events", desc: "Create and update upcoming events", icon: "calendar", route: "/admin/events", color: "#C9A84C", highlight: false },
  { label: "Manage Programs", desc: "Youth, Women, Men & Children content", icon: "grid", route: "/admin/programs", color: "#10B981", highlight: false },
  { label: "TV & Radio", desc: "Update stream URLs and schedules", icon: "tv", route: "/admin/tv-radio", color: "#7C3AED", highlight: false },
];

export default function AdminDashboard() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [adminName, setAdminName] = useState("Admin");
  const [notifCount, setNotifCount] = useState(0);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  useEffect(() => {
    AsyncStorage.getItem(ADMIN_SESSION_KEY).then((val) => {
      if (!val) {
        router.replace("/(tabs)/more" as any);
        return;
      }
      const session = JSON.parse(val);
      setAdminName(session.username ?? "Admin");
    });
    getNotificationHistory().then((h) => setNotifCount(h.length));
  }, []);

  const statCards = [
    { label: "Sermons", value: String(SERMONS.length), icon: "book-open", color: "#1B3A6B" },
    { label: "Events", value: String(EVENTS.length), icon: "calendar", color: "#C9A84C" },
    { label: "Programs", value: String(Object.values(PROGRAMS).flat().length), icon: "grid", color: "#10B981" },
    { label: "Sent Alerts", value: String(notifCount), icon: "bell", color: "#EF4444" },
  ];

  const handleLogout = () => {
    if (Platform.OS === "web") {
      AsyncStorage.removeItem(ADMIN_SESSION_KEY);
      router.replace("/(tabs)/more" as any);
      return;
    }
    Alert.alert("Logout", "Are you sure you want to sign out of admin?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await AsyncStorage.removeItem(ADMIN_SESSION_KEY);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          router.replace("/(tabs)/more" as any);
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.navyDark }]}>
        <View style={styles.headerTop}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Feather name="arrow-left" size={20} color="rgba(255,255,255,0.7)" />
          </Pressable>
          <View style={styles.headerCenter}>
            <View style={styles.adminBadgeRow}>
              <View style={[styles.adminDot, { backgroundColor: "#10B981" }]} />
              <Text style={styles.adminBadgeText}>ADMIN PANEL</Text>
            </View>
            <Text style={styles.headerTitle}>Control Center</Text>
          </View>
          <Pressable style={styles.logoutBtn} onPress={handleLogout}>
            <Feather name="log-out" size={18} color={colors.gold} />
          </Pressable>
        </View>

        {/* Welcome Strip */}
        <View style={[styles.welcomeStrip, { backgroundColor: "rgba(255,255,255,0.06)" }]}>
          <View style={[styles.avatarCircle, { backgroundColor: colors.gold }]}>
            <Feather name="user" size={18} color="#fff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.welcomeText}>Welcome back, {adminName}</Text>
            <Text style={styles.welcomeSub}>Full access to manage LCCI content & notifications</Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Stats */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>CONTENT OVERVIEW</Text>
          <View style={styles.statsGrid}>
            {statCards.map((stat) => (
              <View
                key={stat.label}
                style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={[styles.statIcon, { backgroundColor: stat.color }]}>
                  <Feather name={stat.icon as any} size={18} color="#fff" />
                </View>
                <Text style={[styles.statValue, { color: colors.text }]}>{stat.value}</Text>
                <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Manage Sections */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>MANAGE CONTENT</Text>

          {/* Notifications — featured card */}
          <Pressable
            style={[styles.notifFeatureCard, { backgroundColor: colors.navyDark }]}
            onPress={() => router.push("/admin/notifications" as any)}
          >
            <View style={styles.notifFeatureLeft}>
              <View style={[styles.notifFeatureIcon, { backgroundColor: "#EF4444" }]}>
                <Feather name="bell" size={22} color="#fff" />
              </View>
              <View>
                <Text style={styles.notifFeatureLabel}>Push Notifications</Text>
                <Text style={styles.notifFeatureSub}>Send alerts, devotionals & announcements</Text>
              </View>
            </View>
            <View style={[styles.notifArrow, { backgroundColor: colors.gold }]}>
              <Feather name="arrow-right" size={16} color="#fff" />
            </View>
          </Pressable>

          {MANAGE_SECTIONS.filter((s) => !s.highlight).map((item) => (
            <Pressable
              key={item.label}
              style={[styles.manageCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push(item.route as any)}
            >
              <View style={[styles.manageIcon, { backgroundColor: item.color }]}>
                <Feather name={item.icon as any} size={20} color="#fff" />
              </View>
              <View style={styles.manageInfo}>
                <Text style={[styles.manageLabel, { color: colors.text }]}>{item.label}</Text>
                <Text style={[styles.manageDesc, { color: colors.mutedForeground }]}>{item.desc}</Text>
              </View>
              <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
            </Pressable>
          ))}
        </View>

        {/* Notice */}
        <View style={styles.section}>
          <View style={[styles.noticeBanner, { backgroundColor: colors.navy + "15", borderColor: colors.navy + "30" }]}>
            <Feather name="info" size={16} color={colors.navy} />
            <Text style={[styles.noticeText, { color: colors.navy }]}>
              Content changes are stored locally. Push notifications are delivered via Expo Go on iOS & Android.
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingBottom: 20 },
  headerTop: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.08)", justifyContent: "center", alignItems: "center" },
  headerCenter: { flex: 1, alignItems: "center" },
  adminBadgeRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 2 },
  adminDot: { width: 6, height: 6, borderRadius: 3 },
  adminBadgeText: { color: "#C9A84C", fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 1.5 },
  headerTitle: { color: "#fff", fontSize: 20, fontFamily: "Inter_700Bold" },
  logoutBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.08)", justifyContent: "center", alignItems: "center" },
  welcomeStrip: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: 14 },
  avatarCircle: { width: 42, height: 42, borderRadius: 21, justifyContent: "center", alignItems: "center" },
  welcomeText: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold" },
  welcomeSub: { color: "rgba(255,255,255,0.5)", fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  section: { paddingHorizontal: 16, marginTop: 24 },
  sectionLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, marginBottom: 12 },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  statCard: { width: "47%", borderRadius: 14, borderWidth: 1, padding: 16, alignItems: "flex-start", gap: 8 },
  statIcon: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center" },
  statValue: { fontSize: 26, fontFamily: "Inter_700Bold" },
  statLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  notifFeatureCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 18,
    borderRadius: 16,
    marginBottom: 10,
  },
  notifFeatureLeft: { flexDirection: "row", alignItems: "center", gap: 14, flex: 1 },
  notifFeatureIcon: { width: 48, height: 48, borderRadius: 14, justifyContent: "center", alignItems: "center" },
  notifFeatureLabel: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 3 },
  notifFeatureSub: { color: "rgba(255,255,255,0.5)", fontSize: 12, fontFamily: "Inter_400Regular" },
  notifArrow: { width: 36, height: 36, borderRadius: 18, justifyContent: "center", alignItems: "center" },
  manageCard: { flexDirection: "row", alignItems: "center", padding: 16, borderRadius: 14, borderWidth: 1, marginBottom: 10, gap: 14 },
  manageIcon: { width: 48, height: 48, borderRadius: 14, justifyContent: "center", alignItems: "center" },
  manageInfo: { flex: 1 },
  manageLabel: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 3 },
  manageDesc: { fontSize: 12, fontFamily: "Inter_400Regular" },
  noticeBanner: { flexDirection: "row", alignItems: "flex-start", gap: 10, padding: 14, borderRadius: 12, borderWidth: 1 },
  noticeText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19 },
});
