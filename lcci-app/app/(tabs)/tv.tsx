import { Feather } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Dimensions,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

import { useColors } from "@/hooks/useColors";
import {
  DEFAULT_SETTINGS,
  buildYouTubeEmbedUrl,
  extractYouTubeId,
  getStreamSettings,
} from "@/hooks/useStreamSettings";
import { CATEGORIES, VIDEO_LIBRARY } from "@/constants/data";

const TAB_BAR_HEIGHT = Platform.OS === "web" ? 84 : 80;
const SCREEN_WIDTH = Dimensions.get("window").width;
const PLAYER_HEIGHT = Math.round(SCREEN_WIDTH * (9 / 16));

export default function TVScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<"live" | "library">("live");
  const [activeCategory, setActiveCategory] = useState("All");
  const [tvUrl, setTvUrl] = useState(DEFAULT_SETTINGS.tvUrl);
  const [webviewKey, setWebviewKey] = useState(0);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 84 : insets.bottom + TAB_BAR_HEIGHT;

  useFocusEffect(
    useCallback(() => {
      getStreamSettings().then((s) => {
        if (s.tvUrl !== tvUrl) {
          setTvUrl(s.tvUrl);
          setWebviewKey((k) => k + 1);
        }
      });
    }, [tvUrl])
  );

  const videoId = extractYouTubeId(tvUrl);
  const embedUrl = videoId ? buildYouTubeEmbedUrl(videoId) : null;

  const filtered =
    activeCategory === "All"
      ? VIDEO_LIBRARY
      : VIDEO_LIBRARY.filter((v) => v.category === activeCategory);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.navyDark }]}>
        <Text style={styles.headerTitle}>LCCI TV</Text>
        <View style={styles.tabToggle}>
          <Pressable
            style={[styles.toggleBtn, activeTab === "live" && styles.toggleBtnActive]}
            onPress={() => setActiveTab("live")}
          >
            <Text style={[styles.toggleText, activeTab === "live" && styles.toggleTextActive]}>
              Live
            </Text>
          </Pressable>
          <Pressable
            style={[styles.toggleBtn, activeTab === "library" && styles.toggleBtnActive]}
            onPress={() => setActiveTab("library")}
          >
            <Text style={[styles.toggleText, activeTab === "library" && styles.toggleTextActive]}>
              Library
            </Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: bottomPad + 16 }}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === "live" ? (
          <View>
            {/* Live Player */}
            <View style={[styles.playerWrapper, { height: PLAYER_HEIGHT, backgroundColor: "#000" }]}>
              {embedUrl ? (
                <WebView
                  key={webviewKey}
                  source={{ uri: embedUrl }}
                  style={styles.webview}
                  allowsFullscreenVideo
                  mediaPlaybackRequiresUserAction={false}
                  javaScriptEnabled
                  domStorageEnabled
                  allowsInlineMediaPlayback
                  scrollEnabled={false}
                  bounces={false}
                />
              ) : (
                <View style={styles.noStream}>
                  <Feather name="tv" size={36} color="rgba(255,255,255,0.3)" />
                  <Text style={styles.noStreamText}>No stream configured</Text>
                  <Text style={styles.noStreamHint}>Set a YouTube URL in Admin → TV & Radio</Text>
                </View>
              )}
              <View style={styles.liveBadgeOverlay} pointerEvents="none">
                <View style={styles.liveBadge}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveBadgeText}>LIVE</Text>
                </View>
              </View>
            </View>

            {/* Live Info */}
            <View style={[styles.liveInfo, { backgroundColor: colors.card }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.liveTitle, { color: colors.text }]}>
                  Sunday Celebration Service
                </Text>
                <Text style={[styles.liveSub, { color: colors.mutedForeground }]}>
                  LCCI Television • Broadcasting Live
                </Text>
              </View>
              <Pressable style={[styles.watchBtn, { backgroundColor: colors.gold }]}>
                <Feather name="maximize-2" size={14} color="#fff" />
                <Text style={styles.watchBtnText}>Full Screen</Text>
              </Pressable>
            </View>

            {/* Channel Info */}
            <View style={[styles.channelCard, { backgroundColor: colors.navy + "12", borderColor: colors.navy + "30" }]}>
              <View style={[styles.channelIcon, { backgroundColor: colors.navyDark }]}>
                <Feather name="tv" size={20} color={colors.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.channelName, { color: colors.text }]}>LCCI Television</Text>
                <Text style={[styles.channelDesc, { color: colors.mutedForeground }]}>
                  Life Changers Club International • YouTube Live
                </Text>
              </View>
              <View style={[styles.liveTag, { backgroundColor: "#EF4444" }]}>
                <Text style={styles.liveTagText}>LIVE</Text>
              </View>
            </View>

            {/* Schedule */}
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>UP NEXT</Text>
              {[
                { time: "11:00 AM", title: "Morning Devotional" },
                { time: "12:00 PM", title: "Prayer & Intercession Hour" },
                { time: "2:00 PM", title: "Motivation Monday Special" },
                { time: "4:00 PM", title: "Youth Empowerment Session" },
              ].map((item, i) => (
                <View key={i} style={[styles.scheduleRow, { borderColor: colors.border }]}>
                  <Text style={[styles.scheduleTime, { color: colors.gold }]}>{item.time}</Text>
                  <View style={[styles.scheduleDot, { backgroundColor: colors.border }]} />
                  <Text style={[styles.scheduleTitle, { color: colors.text }]}>{item.title}</Text>
                </View>
              ))}
            </View>
          </View>
        ) : (
          <View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
              {CATEGORIES.map((cat) => (
                <Pressable
                  key={cat}
                  style={[
                    styles.catPill,
                    activeCategory === cat
                      ? { backgroundColor: colors.gold }
                      : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
                  ]}
                  onPress={() => setActiveCategory(cat)}
                >
                  <Text style={[styles.catText, { color: activeCategory === cat ? "#fff" : colors.mutedForeground }]}>
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.videoGrid}>
              {filtered.map((video) => (
                <Pressable key={video.id} style={[styles.videoCard, { backgroundColor: colors.card }]}>
                  <View style={[styles.videoThumb, { backgroundColor: colors.navy }]}>
                    <Feather name="play-circle" size={30} color={colors.gold} />
                    <View style={styles.durationBadge}>
                      <Text style={styles.durationText}>{video.duration}</Text>
                    </View>
                  </View>
                  <View style={styles.videoMeta}>
                    <Text style={[styles.videoTitle, { color: colors.text }]} numberOfLines={2}>{video.title}</Text>
                    <Text style={[styles.videoSpeaker, { color: colors.mutedForeground }]}>{video.speaker}</Text>
                    <View style={[styles.catTag, { backgroundColor: colors.navy + "20" }]}>
                      <Text style={[styles.catTagText, { color: colors.navy }]}>{video.category}</Text>
                    </View>
                  </View>
                </Pressable>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  headerTitle: { fontSize: 24, color: "#fff", fontFamily: "Inter_700Bold" },
  tabToggle: { flexDirection: "row", backgroundColor: "rgba(255,255,255,0.12)", borderRadius: 20, padding: 3 },
  toggleBtn: { paddingHorizontal: 16, paddingVertical: 6, borderRadius: 18 },
  toggleBtnActive: { backgroundColor: "#C9A84C" },
  toggleText: { fontSize: 13, fontFamily: "Inter_500Medium", color: "rgba(255,255,255,0.6)" },
  toggleTextActive: { color: "#fff", fontFamily: "Inter_600SemiBold" },
  playerWrapper: { width: "100%", position: "relative", overflow: "hidden" },
  webview: { flex: 1, backgroundColor: "#000" },
  noStream: { flex: 1, justifyContent: "center", alignItems: "center", gap: 10 },
  noStreamText: { color: "rgba(255,255,255,0.5)", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  noStreamHint: { color: "rgba(255,255,255,0.3)", fontSize: 12, fontFamily: "Inter_400Regular", textAlign: "center", paddingHorizontal: 24 },
  liveBadgeOverlay: { position: "absolute", top: 10, left: 12 },
  liveBadge: { flexDirection: "row", alignItems: "center", backgroundColor: "#EF4444", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 16, gap: 5 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#fff" },
  liveBadgeText: { color: "#fff", fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 1 },
  liveInfo: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: 16, marginHorizontal: 16, marginTop: 12, borderRadius: 14, gap: 12 },
  liveTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 3 },
  liveSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  watchBtn: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  watchBtnText: { color: "#fff", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  channelCard: { flexDirection: "row", alignItems: "center", gap: 12, marginHorizontal: 16, marginTop: 10, padding: 14, borderRadius: 14, borderWidth: 1 },
  channelIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: "center", alignItems: "center" },
  channelName: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  channelDesc: { fontSize: 12, fontFamily: "Inter_400Regular" },
  liveTag: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  liveTagText: { color: "#fff", fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 0.8 },
  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, marginBottom: 12 },
  scheduleRow: { flexDirection: "row", alignItems: "center", paddingVertical: 14, borderBottomWidth: 1, gap: 12 },
  scheduleTime: { width: 64, fontSize: 13, fontFamily: "Inter_600SemiBold" },
  scheduleDot: { width: 8, height: 8, borderRadius: 4 },
  scheduleTitle: { flex: 1, fontSize: 14, fontFamily: "Inter_400Regular" },
  catScroll: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  catPill: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 10 },
  catText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  videoGrid: { paddingHorizontal: 16, paddingTop: 8, gap: 12 },
  videoCard: { flexDirection: "row", borderRadius: 14, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  videoThumb: { width: 110, height: 80, justifyContent: "center", alignItems: "center", position: "relative" },
  durationBadge: { position: "absolute", bottom: 6, right: 6, backgroundColor: "rgba(0,0,0,0.7)", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  durationText: { color: "#fff", fontSize: 10, fontFamily: "Inter_500Medium" },
  videoMeta: { flex: 1, padding: 12, justifyContent: "space-between" },
  videoTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", lineHeight: 18 },
  videoSpeaker: { fontSize: 12, fontFamily: "Inter_400Regular" },
  catTag: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, marginTop: 4 },
  catTagText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
});
