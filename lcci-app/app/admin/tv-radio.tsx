import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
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
  DEFAULT_SETTINGS,
  extractYouTubeId,
  getStreamSettings,
  saveStreamSettings,
} from "@/hooks/useStreamSettings";

const INITIAL_SCHEDULE = [
  { id: "1", time: "7:00 AM", title: "Morning Devotional", host: "Pastoral Team", day: "Daily" },
  { id: "2", time: "7:00 AM", title: "Motivation Monday", host: "Pastor Mike Okonkwo", day: "Monday" },
  { id: "3", time: "12:00 PM", title: "Prayer Hour", host: "Intercession Team", day: "Daily" },
  { id: "4", time: "6:00 PM", title: "Relationship Fusion", host: "Pastor Sarah Adeyemi", day: "Tuesday" },
  { id: "5", time: "5:00 PM", title: "Mentorship Sessions", host: "Pastor James Eze", day: "Wednesday" },
  { id: "6", time: "4:00 PM", title: "Counseling & Coaching", host: "Pastoral Team", day: "Thursday" },
  { id: "7", time: "7:00 PM", title: "Friday Night Worship", host: "LCCI Worship Team", day: "Friday" },
];

export default function AdminTVRadioScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [tvUrl, setTvUrl] = useState(DEFAULT_SETTINGS.tvUrl);
  const [radioUrl, setRadioUrl] = useState(DEFAULT_SETTINGS.radioUrl);
  const [schedule, setSchedule] = useState(INITIAL_SCHEDULE);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      getStreamSettings().then((s) => {
        setTvUrl(s.tvUrl);
        setRadioUrl(s.radioUrl);
        setLoading(false);
      });
    }, [])
  );

  const tvVideoId = extractYouTubeId(tvUrl);
  const tvUrlValid = !!tvVideoId;
  const radioUrlValid = radioUrl.startsWith("http");

  const handleSaveUrls = async () => {
    if (!tvUrlValid && !radioUrlValid) return;
    setSaving(true);
    await saveStreamSettings({ tvUrl, radioUrl });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleDeleteSchedule = (id: string) => {
    setSchedule((prev) => prev.filter((s) => s.id !== id));
  };

  const handleAddSchedule = () => {
    const newItem = {
      id: Date.now().toString(),
      time: "8:00 AM",
      title: "New Program",
      host: "Host Name",
      day: "Daily",
    };
    setSchedule((prev) => [...prev, newItem]);
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: "center", alignItems: "center" }]}>
        <ActivityIndicator size="large" color={colors.navy} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.navyDark }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.headerTitle}>TV & Radio Settings</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Info Banner */}
        <View style={[styles.infoBanner, { backgroundColor: colors.navy + "15", borderColor: colors.navy + "30" }]}>
          <Feather name="link" size={16} color={colors.navy} />
          <Text style={[styles.infoText, { color: colors.navy }]}>
            Changes are saved instantly and applied to the TV & Radio tabs when members next open them.
          </Text>
        </View>

        {/* Stream URLs */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>STREAM URLS</Text>

          {/* TV URL */}
          <View style={[styles.urlCard, { backgroundColor: colors.card, borderColor: tvUrl !== DEFAULT_SETTINGS.tvUrl ? colors.gold : colors.border }]}>
            <View style={styles.urlHeader}>
              <View style={[styles.urlIcon, { backgroundColor: colors.navyDark }]}>
                <Feather name="tv" size={16} color={colors.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.urlLabel, { color: colors.text }]}>LCCI TV — YouTube URL</Text>
                <Text style={[styles.urlHint, { color: colors.mutedForeground }]}>
                  Paste your YouTube live/video link
                </Text>
              </View>
              {tvUrlValid ? (
                <View style={[styles.validBadge, { backgroundColor: "#10B981" + "20" }]}>
                  <Feather name="check-circle" size={14} color="#10B981" />
                  <Text style={[styles.validText, { color: "#10B981" }]}>Valid</Text>
                </View>
              ) : tvUrl.length > 0 ? (
                <View style={[styles.validBadge, { backgroundColor: "#EF4444" + "15" }]}>
                  <Feather name="alert-circle" size={14} color="#EF4444" />
                  <Text style={[styles.validText, { color: "#EF4444" }]}>Not YouTube</Text>
                </View>
              ) : null}
            </View>

            <TextInput
              style={[styles.urlInput, { borderColor: tvUrlValid ? "#10B981" + "50" : colors.border, backgroundColor: colors.background, color: colors.text }]}
              value={tvUrl}
              onChangeText={setTvUrl}
              placeholder="https://www.youtube.com/live/..."
              placeholderTextColor={colors.mutedForeground}
              autoCapitalize="none"
              autoCorrect={false}
            />

            {tvVideoId && (
              <View style={[styles.videoIdRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
                <Feather name="youtube" size={14} color="#EF4444" />
                <Text style={[styles.videoIdText, { color: colors.mutedForeground }]}>
                  Video ID: <Text style={{ color: colors.text, fontFamily: "Inter_600SemiBold" }}>{tvVideoId}</Text>
                </Text>
              </View>
            )}
          </View>

          {/* Radio URL */}
          <View style={[styles.urlCard, { backgroundColor: colors.card, borderColor: radioUrl !== DEFAULT_SETTINGS.radioUrl ? "#7C3AED" + "50" : colors.border, marginTop: 12 }]}>
            <View style={styles.urlHeader}>
              <View style={[styles.urlIcon, { backgroundColor: "#7C3AED" }]}>
                <Feather name="radio" size={16} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.urlLabel, { color: colors.text }]}>LCCI Radio — Player URL</Text>
                <Text style={[styles.urlHint, { color: colors.mutedForeground }]}>
                  Paste your Zeno.fm or stream player link
                </Text>
              </View>
              {radioUrlValid && (
                <View style={[styles.validBadge, { backgroundColor: "#10B981" + "20" }]}>
                  <Feather name="check-circle" size={14} color="#10B981" />
                  <Text style={[styles.validText, { color: "#10B981" }]}>Valid</Text>
                </View>
              )}
            </View>

            <TextInput
              style={[styles.urlInput, { borderColor: radioUrlValid ? "#10B981" + "50" : colors.border, backgroundColor: colors.background, color: colors.text }]}
              value={radioUrl}
              onChangeText={setRadioUrl}
              placeholder="https://zeno.fm/player/..."
              placeholderTextColor={colors.mutedForeground}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* Save Button */}
          <Pressable
            style={[
              styles.saveUrlBtn,
              { backgroundColor: saved ? "#10B981" : saving ? colors.navy : colors.navyDark },
            ]}
            onPress={handleSaveUrls}
            disabled={saving || saved}
          >
            {saving ? (
              <ActivityIndicator size="small" color={colors.gold} />
            ) : saved ? (
              <>
                <Feather name="check-circle" size={18} color="#fff" />
                <Text style={styles.saveUrlBtnText}>Saved — TV & Radio updated!</Text>
              </>
            ) : (
              <>
                <Feather name="save" size={16} color={colors.gold} />
                <Text style={styles.saveUrlBtnText}>Save & Apply to App</Text>
              </>
            )}
          </Pressable>

          {saved && (
            <View style={[styles.successNote, { backgroundColor: "#10B981" + "12", borderColor: "#10B981" + "30" }]}>
              <Feather name="info" size={13} color="#10B981" />
              <Text style={[styles.successNoteText, { color: "#10B981" }]}>
                Members will see the new stream next time they open the TV or Radio tab.
              </Text>
            </View>
          )}
        </View>

        {/* Broadcast Schedule */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>BROADCAST SCHEDULE</Text>
            <Pressable
              style={[styles.addScheduleBtn, { backgroundColor: colors.gold }]}
              onPress={handleAddSchedule}
            >
              <Feather name="plus" size={14} color="#fff" />
              <Text style={styles.addScheduleBtnText}>Add</Text>
            </Pressable>
          </View>

          {schedule.map((item) => (
            <View
              key={item.id}
              style={[styles.scheduleCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={[styles.scheduleTimeBox, { backgroundColor: colors.navy }]}>
                <Text style={styles.scheduleTimeText}>{item.time}</Text>
                <Text style={styles.scheduleDayText}>{item.day}</Text>
              </View>
              <View style={styles.scheduleBody}>
                <Text style={[styles.scheduleTitle, { color: colors.text }]} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={[styles.scheduleHost, { color: colors.mutedForeground }]} numberOfLines={1}>
                  {item.host}
                </Text>
              </View>
              <Pressable
                style={[styles.deleteBtn, { backgroundColor: "#FEE2E2" }]}
                onPress={() => handleDeleteSchedule(item.id)}
              >
                <Feather name="trash-2" size={14} color="#EF4444" />
              </Pressable>
            </View>
          ))}
        </View>

        {/* Stream Status */}
        <View style={styles.section}>
          <View style={[styles.statusCard, { backgroundColor: colors.navyDark }]}>
            <Text style={styles.statusTitle}>Current Stream Configuration</Text>
            <View style={[styles.statusRow, { borderColor: "rgba(255,255,255,0.08)" }]}>
              <View style={styles.statusItem}>
                <View style={[styles.statusDot, { backgroundColor: tvUrlValid ? "#10B981" : "#F59E0B" }]} />
                <Text style={styles.statusLabel}>LCCI TV</Text>
                <Text style={[styles.statusValue, { color: tvUrlValid ? "#10B981" : "#F59E0B" }]}>
                  {tvUrlValid ? "YOUTUBE" : "CHECK URL"}
                </Text>
              </View>
              <View style={[styles.statusDivider, { backgroundColor: "rgba(255,255,255,0.1)" }]} />
              <View style={styles.statusItem}>
                <View style={[styles.statusDot, { backgroundColor: radioUrlValid ? "#10B981" : "#F59E0B" }]} />
                <Text style={styles.statusLabel}>LCCI Radio</Text>
                <Text style={[styles.statusValue, { color: radioUrlValid ? "#10B981" : "#F59E0B" }]}>
                  {radioUrlValid ? "ACTIVE" : "CHECK URL"}
                </Text>
              </View>
            </View>
          </View>
        </View>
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
    gap: 12,
  },
  backBtn: { width: 40, height: 40, justifyContent: "center", alignItems: "center" },
  headerTitle: { flex: 1, fontSize: 20, color: "#fff", fontFamily: "Inter_700Bold" },
  infoBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  infoText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, marginBottom: 12 },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  urlCard: { borderRadius: 14, borderWidth: 1, padding: 16 },
  urlHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 },
  urlIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: "center", alignItems: "center" },
  urlLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  urlHint: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  validBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  validText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  urlInput: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  videoIdRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  videoIdText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  saveUrlBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
    paddingVertical: 15,
    borderRadius: 14,
  },
  saveUrlBtnText: { color: "#fff", fontSize: 15, fontFamily: "Inter_700Bold" },
  successNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    marginTop: 10,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  successNoteText: { flex: 1, fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17 },
  addScheduleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  addScheduleBtnText: { color: "#fff", fontSize: 12, fontFamily: "Inter_600SemiBold" },
  scheduleCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
    gap: 12,
  },
  scheduleTimeBox: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, alignItems: "center" },
  scheduleTimeText: { color: "#C9A84C", fontSize: 12, fontFamily: "Inter_700Bold" },
  scheduleDayText: {
    color: "rgba(255,255,255,0.5)",
    fontSize: 9,
    fontFamily: "Inter_500Medium",
    marginTop: 2,
  },
  scheduleBody: { flex: 1 },
  scheduleTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  scheduleHost: { fontSize: 12, fontFamily: "Inter_400Regular" },
  deleteBtn: { width: 32, height: 32, borderRadius: 8, justifyContent: "center", alignItems: "center" },
  statusCard: { borderRadius: 16, padding: 20 },
  statusTitle: { color: "#fff", fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 16 },
  statusRow: { flexDirection: "row" },
  statusItem: { flex: 1, alignItems: "center", gap: 6 },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  statusLabel: { color: "rgba(255,255,255,0.5)", fontSize: 11, fontFamily: "Inter_500Medium" },
  statusValue: { fontSize: 13, fontFamily: "Inter_700Bold" },
  statusDivider: { width: 1, marginHorizontal: 16 },
});
