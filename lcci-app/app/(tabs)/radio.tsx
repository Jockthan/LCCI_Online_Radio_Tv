import { Feather } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
import {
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
import { DEFAULT_SETTINGS, getStreamSettings } from "@/hooks/useStreamSettings";

const TAB_BAR_HEIGHT = Platform.OS === "web" ? 84 : 80;

const SHOWS = [
  { title: "Motivation Monday", host: "Pastor Mike Okonkwo", time: "7:00 AM Mon" },
  { title: "Relationship Fusion", host: "Pastor Sarah Adeyemi", time: "6:00 PM Tue" },
  { title: "Daily Devotional", host: "Various Speakers", time: "6:00 AM Daily" },
  { title: "Mentorship Hour", host: "Pastor James Eze", time: "5:00 PM Wed" },
  { title: "Counseling & Coaching", host: "Pastoral Team", time: "4:00 PM Thu" },
  { title: "Friday Night Worship", host: "LCCI Worship Team", time: "7:00 PM Fri" },
  { title: "Sunday Praise Service", host: "LCCI Choir", time: "8:00 AM Sun" },
];

export default function RadioScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [playerLoaded, setPlayerLoaded] = useState(false);
  const [playerError, setPlayerError] = useState(false);
  const [radioUrl, setRadioUrl] = useState(DEFAULT_SETTINGS.radioUrl);
  const [webviewKey, setWebviewKey] = useState(0);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 84 : insets.bottom + TAB_BAR_HEIGHT;

  useFocusEffect(
    useCallback(() => {
      getStreamSettings().then((s) => {
        if (s.radioUrl !== radioUrl) {
          setRadioUrl(s.radioUrl);
          setPlayerLoaded(false);
          setPlayerError(false);
          setWebviewKey((k) => k + 1);
        }
      });
    }, [radioUrl])
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.navyDark }]}>
        <Text style={styles.headerTitle}>LCCI Radio</Text>
        <Text style={styles.headerSub}>24/7 Faith Broadcasting</Text>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: bottomPad + 16 }}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        {/* Player Card */}
        <View style={[styles.playerCard, { backgroundColor: colors.navyDark }]}>
          <View style={styles.stationRow}>
            <View style={[styles.stationLogo, { backgroundColor: colors.navy }]}>
              <Text style={[styles.stationLogoText, { color: colors.gold }]}>LCCI</Text>
              <Text style={styles.stationLogoSub}>FM</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.stationName}>Life Changers Radio</Text>
              <View style={styles.liveRow}>
                <View style={[styles.liveDot, { backgroundColor: playerLoaded ? "#10B981" : "#C9A84C" }]} />
                <Text style={[styles.liveText, { color: playerLoaded ? "#10B981" : "#C9A84C" }]}>
                  {playerLoaded ? "LIVE STREAM" : "CONNECTING..."}
                </Text>
              </View>
            </View>
            <View style={[styles.signalIcon, { backgroundColor: colors.gold + "20" }]}>
              <Feather name="radio" size={20} color={colors.gold} />
            </View>
          </View>

          {/* Embedded Radio Player */}
          <View style={styles.webPlayerWrapper}>
            {!playerError && radioUrl ? (
              <WebView
                key={webviewKey}
                source={{ uri: radioUrl }}
                style={styles.webPlayer}
                javaScriptEnabled
                domStorageEnabled
                allowsInlineMediaPlayback
                mediaPlaybackRequiresUserAction={false}
                scrollEnabled={false}
                bounces={false}
                onLoad={() => setPlayerLoaded(true)}
                onError={() => setPlayerError(true)}
                backgroundColor={colors.navyDark}
              />
            ) : (
              <View style={[styles.playerError, { borderColor: "rgba(255,255,255,0.1)" }]}>
                <Feather name="wifi-off" size={28} color="rgba(255,255,255,0.4)" />
                <Text style={styles.playerErrorText}>
                  {!radioUrl ? "No radio URL configured" : "Could not load radio player"}
                </Text>
                {playerError && (
                  <Pressable
                    style={[styles.retryBtn, { backgroundColor: colors.gold }]}
                    onPress={() => { setPlayerError(false); setWebviewKey((k) => k + 1); }}
                  >
                    <Text style={styles.retryText}>Retry</Text>
                  </Pressable>
                )}
                {!radioUrl && (
                  <Text style={styles.noUrlHint}>Set a URL in Admin → TV & Radio</Text>
                )}
              </View>
            )}
          </View>

          {/* Status Bar */}
          <View style={[styles.statusBar, { backgroundColor: "rgba(255,255,255,0.06)" }]}>
            <View style={styles.statusItem}>
              <View style={[styles.statusDot, { backgroundColor: playerLoaded ? "#10B981" : "#C9A84C" }]} />
              <Text style={styles.statusText}>
                {playerLoaded ? "Connected — Streaming Live" : "Connecting to stream..."}
              </Text>
            </View>
            <Text style={styles.statusQuality}>128 kbps • Stereo</Text>
          </View>
        </View>

        {/* Now Playing Banner */}
        <View style={[styles.nowPlayingBanner, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.nowPlayingIcon, { backgroundColor: colors.gold + "20" }]}>
            <Feather name="music" size={18} color={colors.gold} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.nowPlayingLabel, { color: colors.mutedForeground }]}>NOW PLAYING</Text>
            <Text style={[styles.nowPlayingTitle, { color: colors.text }]}>Daily Devotional</Text>
          </View>
          <View style={[styles.zenoCredit, { backgroundColor: colors.background }]}>
            <Text style={[styles.zenoCreditText, { color: colors.mutedForeground }]}>via Zeno.fm</Text>
          </View>
        </View>

        {/* Program Schedule */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>PROGRAM SCHEDULE</Text>
          {SHOWS.map((show, i) => (
            <View
              key={i}
              style={[styles.showRow, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={[styles.showIcon, { backgroundColor: colors.navy + "15" }]}>
                <Feather name="mic" size={18} color={colors.gold} />
              </View>
              <View style={styles.showInfo}>
                <Text style={[styles.showTitle, { color: colors.text }]}>{show.title}</Text>
                <Text style={[styles.showHost, { color: colors.mutedForeground }]}>{show.host}</Text>
              </View>
              <Text style={[styles.showTime, { color: colors.gold }]}>{show.time}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 20, alignItems: "center" },
  headerTitle: { fontSize: 26, color: "#fff", fontFamily: "Inter_700Bold" },
  headerSub: { fontSize: 13, color: "#C9A84C", fontFamily: "Inter_400Regular", marginTop: 4 },
  playerCard: { marginHorizontal: 16, marginTop: 20, borderRadius: 24, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 12, elevation: 6 },
  stationRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 18, paddingBottom: 14 },
  stationLogo: { width: 52, height: 52, borderRadius: 26, justifyContent: "center", alignItems: "center" },
  stationLogoText: { fontSize: 15, fontFamily: "Inter_700Bold", letterSpacing: 1 },
  stationLogoSub: { color: "rgba(255,255,255,0.4)", fontSize: 9, fontFamily: "Inter_600SemiBold", letterSpacing: 2 },
  stationName: { color: "#fff", fontSize: 16, fontFamily: "Inter_700Bold", marginBottom: 4 },
  liveRow: { flexDirection: "row", alignItems: "center", gap: 5 },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  liveText: { fontSize: 10, fontFamily: "Inter_700Bold", letterSpacing: 1.5 },
  signalIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: "center", alignItems: "center" },
  webPlayerWrapper: { height: 160, backgroundColor: "#0D2241" },
  webPlayer: { flex: 1, backgroundColor: "transparent" },
  playerError: { flex: 1, justifyContent: "center", alignItems: "center", gap: 10, borderWidth: 1, borderRadius: 12, margin: 12 },
  playerErrorText: { color: "rgba(255,255,255,0.5)", fontSize: 13, fontFamily: "Inter_400Regular" },
  noUrlHint: { color: "rgba(255,255,255,0.3)", fontSize: 11, fontFamily: "Inter_400Regular" },
  retryBtn: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 20 },
  retryText: { color: "#fff", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  statusBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 18, paddingVertical: 12 },
  statusItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { color: "rgba(255,255,255,0.7)", fontSize: 12, fontFamily: "Inter_500Medium" },
  statusQuality: { color: "rgba(255,255,255,0.4)", fontSize: 11, fontFamily: "Inter_400Regular" },
  nowPlayingBanner: { flexDirection: "row", alignItems: "center", gap: 12, marginHorizontal: 16, marginTop: 12, padding: 14, borderRadius: 14, borderWidth: 1 },
  nowPlayingIcon: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center" },
  nowPlayingLabel: { fontSize: 10, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2 },
  nowPlayingTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginTop: 2 },
  zenoCredit: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  zenoCreditText: { fontSize: 11, fontFamily: "Inter_400Regular" },
  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, marginBottom: 12 },
  showRow: { flexDirection: "row", alignItems: "center", padding: 14, borderRadius: 12, borderWidth: 1, marginBottom: 10, gap: 12 },
  showIcon: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center" },
  showInfo: { flex: 1 },
  showTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  showHost: { fontSize: 12, fontFamily: "Inter_400Regular" },
  showTime: { fontSize: 12, fontFamily: "Inter_600SemiBold", textAlign: "right" },
});
