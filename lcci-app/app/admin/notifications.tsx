import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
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
import {
  StoredNotification,
  getNotificationHistory,
  sendLocalNotification,
} from "@/hooks/useNotifications";

const NOTIF_TYPES = [
  { key: "announcement", label: "Announcement", icon: "bell", color: "#1B3A6B" },
  { key: "sermon", label: "Sermon Alert", icon: "book-open", color: "#7C3AED" },
  { key: "event", label: "Event Reminder", icon: "calendar", color: "#10B981" },
  { key: "devotional", label: "Devotional", icon: "sun", color: "#C9A84C" },
  { key: "prayer", label: "Prayer Call", icon: "heart", color: "#EF4444" },
] as const;

const AUDIENCES = [
  { key: "all", label: "All Members", icon: "users" },
  { key: "youth", label: "Youth", icon: "star" },
  { key: "women", label: "Women", icon: "heart" },
  { key: "men", label: "Men", icon: "shield" },
  { key: "children", label: "Children", icon: "smile" },
] as const;

const QUICK_TEMPLATES: Record<string, { title: string; body: string }[]> = {
  announcement: [
    { title: "Special Sunday Service", body: "Join us this Sunday for a powerful service of worship and the Word. Don't miss it!" },
    { title: "LCCI App Update", body: "New content has been added to the app. Check out the latest sermons and events!" },
    { title: "Important Notice", body: "We have an important update for our LCCI family. Please check the Events section for details." },
  ],
  sermon: [
    { title: "New Sermon Available", body: "A powerful new message is now available. Tap to watch now." },
    { title: "Featured Message of the Week", body: "This week's featured sermon is now live. Watch it today and be transformed!" },
    { title: "Sunday Service Recording", body: "Missed Sunday service? The full recording is now available in the Sermons section." },
  ],
  event: [
    { title: "Event Reminder", body: "Your event is coming up soon. Tap for details and directions." },
    { title: "Tomorrow's Conference", body: "Don't forget — the conference starts tomorrow! Check the Events tab for timing." },
    { title: "Registration Closing Soon", body: "Spots are filling up fast. Register now before it's too late!" },
  ],
  devotional: [
    { title: "Good Morning! 🌅", body: "Your daily devotional is ready. Start your day anchored in God's Word." },
    { title: "Daily Scripture", body: "'For I know the plans I have for you' — Jeremiah 29:11. Meditate on this today." },
    { title: "Evening Reflection", body: "Take a moment to reflect on God's goodness today. Open your daily devotional." },
  ],
  prayer: [
    { title: "Prayer Call — Join Us Now", body: "Our prayer team is interceding right now. Join in prayer and add your requests." },
    { title: "21 Days of Prayer", body: "Day begins today! Commit to seeking God with us over the next 21 days." },
    { title: "Community Prayer Request", body: "Stand in the gap with us. Tap to join the prayer chain for our community." },
  ],
};

export default function AdminNotificationsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [activeType, setActiveType] = useState<string>("announcement");
  const [activeAudience, setActiveAudience] = useState<string>("all");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [history, setHistory] = useState<StoredNotification[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    const h = await getNotificationHistory();
    setHistory(h);
  };

  const applyTemplate = (template: { title: string; body: string }) => {
    setTitle(template.title);
    setBody(template.body);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSend = async () => {
    if (!title.trim() || !body.trim()) return;

    const audienceLabel = AUDIENCES.find((a) => a.key === activeAudience)?.label ?? "All Members";

    setSending(true);
    await sendLocalNotification(title.trim(), body.trim(), activeType, audienceLabel);
    await loadHistory();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSending(false);
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setTitle("");
      setBody("");
    }, 2500);
  };

  const currentType = NOTIF_TYPES.find((t) => t.key === activeType);
  const templates = QUICK_TEMPLATES[activeType] ?? [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.navyDark }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.headerTitle}>Push Notifications</Text>
        <Pressable
          style={[styles.historyBtn, history.length > 0 && { backgroundColor: colors.gold + "30" }]}
          onPress={() => setShowHistory((p) => !p)}
        >
          <Feather name="clock" size={18} color={colors.gold} />
          {history.length > 0 && (
            <View style={[styles.badge, { backgroundColor: colors.gold }]}>
              <Text style={styles.badgeText}>{history.length}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {!showHistory ? (
        <ScrollView
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Notification Type */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>NOTIFICATION TYPE</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
              {NOTIF_TYPES.map((t) => (
                <Pressable
                  key={t.key}
                  style={[
                    styles.typeCard,
                    activeType === t.key
                      ? { backgroundColor: t.color, borderColor: t.color }
                      : { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                  onPress={() => {
                    setActiveType(t.key);
                    setTitle("");
                    setBody("");
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  }}
                >
                  <View style={[styles.typeIcon, { backgroundColor: activeType === t.key ? "rgba(255,255,255,0.2)" : t.color + "20" }]}>
                    <Feather name={t.icon as any} size={18} color={activeType === t.key ? "#fff" : t.color} />
                  </View>
                  <Text style={[styles.typeLabel, { color: activeType === t.key ? "#fff" : colors.text }]}>{t.label}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* Audience */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>SEND TO</Text>
            <View style={styles.audienceRow}>
              {AUDIENCES.map((a) => (
                <Pressable
                  key={a.key}
                  style={[
                    styles.audienceBtn,
                    activeAudience === a.key
                      ? { backgroundColor: colors.navy, borderColor: colors.navy }
                      : { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                  onPress={() => setActiveAudience(a.key)}
                >
                  <Feather name={a.icon as any} size={13} color={activeAudience === a.key ? colors.gold : colors.mutedForeground} />
                  <Text style={[styles.audienceBtnText, { color: activeAudience === a.key ? "#fff" : colors.text }]}>{a.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Quick Templates */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>QUICK TEMPLATES</Text>
            {templates.map((tmpl, i) => (
              <Pressable
                key={i}
                style={[styles.templateCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => applyTemplate(tmpl)}
              >
                <View style={styles.templateContent}>
                  <Text style={[styles.templateTitle, { color: colors.text }]} numberOfLines={1}>{tmpl.title}</Text>
                  <Text style={[styles.templateBody, { color: colors.mutedForeground }]} numberOfLines={1}>{tmpl.body}</Text>
                </View>
                <View style={[styles.useBtn, { backgroundColor: currentType?.color + "15" }]}>
                  <Text style={[styles.useBtnText, { color: currentType?.color }]}>Use</Text>
                </View>
              </Pressable>
            ))}
          </View>

          {/* Compose */}
          <View style={styles.section}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>COMPOSE MESSAGE</Text>

            <View style={[styles.composeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {/* Type indicator */}
              <View style={[styles.composeTypeRow, { borderBottomColor: colors.border }]}>
                <View style={[styles.composeTypeIcon, { backgroundColor: currentType?.color }]}>
                  <Feather name={(currentType?.icon ?? "bell") as any} size={14} color="#fff" />
                </View>
                <Text style={[styles.composeTypeLabel, { color: currentType?.color }]}>{currentType?.label}</Text>
                <Text style={[styles.composeAudience, { color: colors.mutedForeground }]}>
                  → {AUDIENCES.find((a) => a.key === activeAudience)?.label}
                </Text>
              </View>

              <TextInput
                style={[styles.titleInput, { color: colors.text, borderBottomColor: colors.border }]}
                placeholder="Notification title..."
                placeholderTextColor={colors.mutedForeground}
                value={title}
                onChangeText={setTitle}
                maxLength={80}
              />
              <TextInput
                style={[styles.bodyInput, { color: colors.text }]}
                placeholder="Write your message here..."
                placeholderTextColor={colors.mutedForeground}
                value={body}
                onChangeText={setBody}
                multiline
                maxLength={300}
                textAlignVertical="top"
              />

              <View style={[styles.composeFooter, { borderTopColor: colors.border }]}>
                <Text style={[styles.charCount, { color: colors.mutedForeground }]}>
                  {body.length}/300
                </Text>
                {title && body ? (
                  <View style={styles.readyBadge}>
                    <Feather name="check-circle" size={12} color="#10B981" />
                    <Text style={styles.readyText}>Ready to send</Text>
                  </View>
                ) : null}
              </View>
            </View>
          </View>

          {/* Send Button */}
          <View style={styles.section}>
            <Pressable
              style={[
                styles.sendBtn,
                {
                  backgroundColor: sent ? "#10B981" : !title || !body ? colors.muted : currentType?.color ?? colors.navy,
                  opacity: sending ? 0.8 : 1,
                },
              ]}
              onPress={handleSend}
              disabled={sending || !title || !body || sent}
            >
              {sending ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : sent ? (
                <>
                  <Feather name="check-circle" size={20} color="#fff" />
                  <Text style={styles.sendBtnText}>Notification Sent!</Text>
                </>
              ) : (
                <>
                  <Feather name="send" size={20} color="#fff" />
                  <Text style={styles.sendBtnText}>
                    Send to {AUDIENCES.find((a) => a.key === activeAudience)?.label}
                  </Text>
                </>
              )}
            </Pressable>

            {Platform.OS === "web" && (
              <View style={[styles.webNote, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Feather name="info" size={14} color={colors.mutedForeground} />
                <Text style={[styles.webNoteText, { color: colors.mutedForeground }]}>
                  Push notifications are delivered on iOS & Android devices via Expo Go. On web, they are logged to the notification history.
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      ) : (
        /* Notification History */
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.historyHeader}>
            <Text style={[styles.historyTitle, { color: colors.text }]}>Sent Notifications</Text>
            <Text style={[styles.historyCount, { color: colors.mutedForeground }]}>{history.length} total</Text>
          </View>

          {history.length === 0 ? (
            <View style={styles.emptyState}>
              <Feather name="bell-off" size={40} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No notifications sent yet</Text>
            </View>
          ) : (
            history.map((notif) => {
              const typeInfo = NOTIF_TYPES.find((t) => t.key === notif.type);
              const date = new Date(notif.sentAt);
              return (
                <View
                  key={notif.id}
                  style={[styles.historyCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <View style={[styles.historyIcon, { backgroundColor: (typeInfo?.color ?? colors.navy) + "20" }]}>
                    <Feather name={(typeInfo?.icon ?? "bell") as any} size={18} color={typeInfo?.color ?? colors.navy} />
                  </View>
                  <View style={styles.historyBody}>
                    <View style={styles.historyTop}>
                      <Text style={[styles.historyCardTitle, { color: colors.text }]} numberOfLines={1}>{notif.title}</Text>
                      <View style={[styles.sentTag, { backgroundColor: "#10B981" + "20" }]}>
                        <Text style={[styles.sentTagText, { color: "#10B981" }]}>Sent</Text>
                      </View>
                    </View>
                    <Text style={[styles.historyCardBody, { color: colors.mutedForeground }]} numberOfLines={2}>{notif.body}</Text>
                    <View style={styles.historyMeta}>
                      <Text style={[styles.historyAudience, { color: typeInfo?.color ?? colors.gold }]}>{notif.audience}</Text>
                      <Text style={[styles.historyTime, { color: colors.mutedForeground }]}>
                        {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 16, gap: 12 },
  backBtn: { width: 40, height: 40, justifyContent: "center", alignItems: "center" },
  headerTitle: { flex: 1, fontSize: 20, color: "#fff", fontFamily: "Inter_700Bold" },
  historyBtn: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center", position: "relative" },
  badge: { position: "absolute", top: 4, right: 4, width: 16, height: 16, borderRadius: 8, justifyContent: "center", alignItems: "center" },
  badgeText: { color: "#fff", fontSize: 9, fontFamily: "Inter_700Bold" },
  section: { paddingHorizontal: 16, marginTop: 24 },
  sectionLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, marginBottom: 12 },
  typeScroll: { marginLeft: -4 },
  typeCard: { width: 110, borderRadius: 14, borderWidth: 1, padding: 12, marginRight: 10, alignItems: "flex-start", gap: 8 },
  typeIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: "center", alignItems: "center" },
  typeLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  audienceRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  audienceBtn: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  audienceBtnText: { fontSize: 12, fontFamily: "Inter_500Medium" },
  templateCard: { flexDirection: "row", alignItems: "center", borderRadius: 12, borderWidth: 1, padding: 12, marginBottom: 8, gap: 10 },
  templateContent: { flex: 1 },
  templateTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  templateBody: { fontSize: 12, fontFamily: "Inter_400Regular" },
  useBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  useBtnText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  composeCard: { borderRadius: 16, borderWidth: 1, overflow: "hidden" },
  composeTypeRow: { flexDirection: "row", alignItems: "center", gap: 8, padding: 12, borderBottomWidth: 1 },
  composeTypeIcon: { width: 26, height: 26, borderRadius: 13, justifyContent: "center", alignItems: "center" },
  composeTypeLabel: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  composeAudience: { marginLeft: "auto", fontSize: 12, fontFamily: "Inter_400Regular" },
  titleInput: { fontSize: 16, fontFamily: "Inter_600SemiBold", padding: 14, borderBottomWidth: 1 },
  bodyInput: { fontSize: 14, fontFamily: "Inter_400Regular", padding: 14, minHeight: 100 },
  composeFooter: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 10, borderTopWidth: 1 },
  charCount: { fontSize: 11, fontFamily: "Inter_400Regular" },
  readyBadge: { flexDirection: "row", alignItems: "center", gap: 4 },
  readyText: { color: "#10B981", fontSize: 11, fontFamily: "Inter_600SemiBold" },
  sendBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, paddingVertical: 16, borderRadius: 16, shadowColor: "#000", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 4 },
  sendBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_700Bold" },
  webNote: { flexDirection: "row", alignItems: "flex-start", gap: 8, marginTop: 12, padding: 12, borderRadius: 12, borderWidth: 1 },
  webNoteText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17 },
  historyHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  historyTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  historyCount: { fontSize: 13, fontFamily: "Inter_400Regular" },
  emptyState: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_400Regular" },
  historyCard: { flexDirection: "row", borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 10, gap: 12 },
  historyIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: "center", alignItems: "center" },
  historyBody: { flex: 1 },
  historyTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 },
  historyCardTitle: { flex: 1, fontSize: 14, fontFamily: "Inter_600SemiBold", marginRight: 8 },
  sentTag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  sentTagText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  historyCardBody: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17, marginBottom: 6 },
  historyMeta: { flexDirection: "row", justifyContent: "space-between" },
  historyAudience: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  historyTime: { fontSize: 11, fontFamily: "Inter_400Regular" },
});
