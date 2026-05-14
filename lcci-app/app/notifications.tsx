import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import {
  StoredNotification,
  getNotificationHistory,
  markAllRead,
} from "@/hooks/useNotifications";

const TYPE_META: Record<string, { label: string; icon: string; color: string }> = {
  announcement: { label: "Announcement", icon: "bell", color: "#1B3A6B" },
  sermon: { label: "Sermon Alert", icon: "book-open", color: "#7C3AED" },
  event: { label: "Event Reminder", icon: "calendar", color: "#10B981" },
  devotional: { label: "Devotional", icon: "sun", color: "#C9A84C" },
  prayer: { label: "Prayer Call", icon: "heart", color: "#EF4444" },
};

function timeAgo(isoString: string): string {
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function NotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [notifications, setNotifications] = useState<StoredNotification[]>([]);
  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    loadNotifs();
  }, []);

  const loadNotifs = async () => {
    const h = await getNotificationHistory();
    setNotifications(h);
  };

  const handleMarkAllRead = async () => {
    await markAllRead();
    await loadNotifs();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.navyDark }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.headerTitle}>Notifications</Text>
        {unread > 0 ? (
          <Pressable style={styles.markReadBtn} onPress={handleMarkAllRead}>
            <Text style={[styles.markReadText, { color: colors.gold }]}>Mark all read</Text>
          </Pressable>
        ) : (
          <View style={{ width: 80 }} />
        )}
      </View>

      {unread > 0 && (
        <View style={[styles.unreadBanner, { backgroundColor: colors.gold + "15", borderColor: colors.gold + "30" }]}>
          <Feather name="bell" size={14} color={colors.gold} />
          <Text style={[styles.unreadText, { color: colors.gold }]}>
            {unread} unread notification{unread !== 1 ? "s" : ""}
          </Text>
        </View>
      )}

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {notifications.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={[styles.emptyIcon, { backgroundColor: colors.muted }]}>
              <Feather name="bell-off" size={32} color={colors.mutedForeground} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No notifications yet</Text>
            <Text style={[styles.emptyBody, { color: colors.mutedForeground }]}>
              You'll receive updates about sermons, events, and devotionals here.
            </Text>
          </View>
        ) : (
          notifications.map((notif) => {
            const meta = TYPE_META[notif.type] ?? TYPE_META.announcement;
            return (
              <Pressable
                key={notif.id}
                style={[
                  styles.notifCard,
                  {
                    backgroundColor: notif.read ? colors.card : meta.color + "08",
                    borderColor: notif.read ? colors.border : meta.color + "30",
                    borderLeftWidth: notif.read ? 1 : 3,
                    borderLeftColor: notif.read ? colors.border : meta.color,
                  },
                ]}
              >
                <View style={[styles.notifIcon, { backgroundColor: meta.color + "20" }]}>
                  <Feather name={meta.icon as any} size={20} color={meta.color} />
                </View>

                <View style={styles.notifBody}>
                  <View style={styles.notifTopRow}>
                    <View style={[styles.typePill, { backgroundColor: meta.color + "15" }]}>
                      <Text style={[styles.typePillText, { color: meta.color }]}>{meta.label}</Text>
                    </View>
                    {!notif.read && <View style={[styles.unreadDot, { backgroundColor: meta.color }]} />}
                  </View>
                  <Text style={[styles.notifTitle, { color: colors.text }]}>{notif.title}</Text>
                  <Text style={[styles.notifMessage, { color: colors.mutedForeground }]} numberOfLines={2}>
                    {notif.body}
                  </Text>
                  <View style={styles.notifFooter}>
                    <Text style={[styles.notifTime, { color: colors.mutedForeground }]}>
                      {timeAgo(notif.sentAt)}
                    </Text>
                    <Text style={[styles.notifAudience, { color: meta.color }]}>{notif.audience}</Text>
                  </View>
                </View>
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 8,
  },
  backBtn: { width: 40, height: 40, justifyContent: "center", alignItems: "center" },
  headerTitle: { flex: 1, fontSize: 20, color: "#fff", fontFamily: "Inter_700Bold" },
  markReadBtn: { paddingHorizontal: 8 },
  markReadText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  unreadBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginHorizontal: 16,
    marginTop: 12,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  unreadText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  emptyState: { alignItems: "center", paddingTop: 80, gap: 14 },
  emptyIcon: { width: 80, height: 80, borderRadius: 40, justifyContent: "center", alignItems: "center" },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  emptyBody: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", maxWidth: 260, lineHeight: 21 },
  notifCard: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
    gap: 12,
  },
  notifIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: "center", alignItems: "center", marginTop: 2 },
  notifBody: { flex: 1 },
  notifTopRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 },
  typePill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  typePillText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  unreadDot: { width: 8, height: 8, borderRadius: 4 },
  notifTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 4, lineHeight: 20 },
  notifMessage: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19, marginBottom: 8 },
  notifFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  notifTime: { fontSize: 11, fontFamily: "Inter_400Regular" },
  notifAudience: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
});
