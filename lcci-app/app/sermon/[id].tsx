import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useColors } from "@/hooks/useColors";
import { SERMONS } from "@/constants/data";

const BOOKMARK_KEY = "lcci_bookmarks";

export default function SermonDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const sermon = SERMONS.find((s) => s.id === id);

  useEffect(() => {
    AsyncStorage.getItem(BOOKMARK_KEY).then((val) => {
      if (val) {
        const bookmarks: string[] = JSON.parse(val);
        setIsBookmarked(bookmarks.includes(id ?? ""));
      }
    });
  }, [id]);

  const toggleBookmark = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const val = await AsyncStorage.getItem(BOOKMARK_KEY);
    const bookmarks: string[] = val ? JSON.parse(val) : [];
    const updated = isBookmarked
      ? bookmarks.filter((b) => b !== id)
      : [...bookmarks, id ?? ""];
    setIsBookmarked(!isBookmarked);
    await AsyncStorage.setItem(BOOKMARK_KEY, JSON.stringify(updated));
  };

  if (!sermon) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFoundText, { color: colors.text }]}>Sermon not found</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Video Player Area */}
      <View style={[styles.playerArea, { paddingTop: topPad }]}>
        <Image
          source={require("@/assets/images/sermon_placeholder.png")}
          style={styles.playerImage}
          resizeMode="cover"
        />
        <View style={styles.playerOverlay}>
          <Pressable style={styles.backBtnOverlay} onPress={() => router.back()}>
            <Feather name="arrow-left" size={22} color="#fff" />
          </Pressable>
          <Pressable
            style={[styles.bigPlayBtn, { backgroundColor: isPlaying ? "rgba(201,168,76,0.9)" : "rgba(201,168,76,0.85)" }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setIsPlaying((p) => !p);
            }}
          >
            <Feather name={isPlaying ? "pause" : "play"} size={28} color="#fff" style={isPlaying ? {} : { marginLeft: 3 }} />
          </Pressable>
          <View style={styles.durationTag}>
            <Text style={styles.durationTagText}>{sermon.duration}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Category & Bookmark */}
        <View style={styles.topRow}>
          <View style={[styles.catBadge, { backgroundColor: colors.gold + "20" }]}>
            <Text style={[styles.catBadgeText, { color: colors.gold }]}>{sermon.category}</Text>
          </View>
          <Pressable onPress={toggleBookmark} hitSlop={8}>
            <Feather
              name="bookmark"
              size={22}
              color={isBookmarked ? colors.gold : colors.mutedForeground}
              style={{ opacity: isBookmarked ? 1 : 0.5 }}
            />
          </Pressable>
        </View>

        {/* Title */}
        <Text style={[styles.title, { color: colors.text }]}>{sermon.title}</Text>

        {/* Speaker & Meta */}
        <View style={styles.metaRow}>
          <View style={[styles.speakerAvatar, { backgroundColor: colors.navy }]}>
            <Feather name="user" size={14} color={colors.gold} />
          </View>
          <View>
            <Text style={[styles.speakerName, { color: colors.text }]}>{sermon.speaker}</Text>
            <View style={styles.subMeta}>
              <Feather name="calendar" size={11} color={colors.mutedForeground} />
              <Text style={[styles.subMetaText, { color: colors.mutedForeground }]}>{sermon.date}</Text>
              <Feather name="eye" size={11} color={colors.mutedForeground} />
              <Text style={[styles.subMetaText, { color: colors.mutedForeground }]}>{sermon.views} views</Text>
            </View>
          </View>
        </View>

        {/* Divider */}
        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* Description */}
        <Text style={[styles.descLabel, { color: colors.mutedForeground }]}>ABOUT THIS MESSAGE</Text>
        <Text style={[styles.description, { color: colors.text }]}>{sermon.description}</Text>

        {/* Action Buttons */}
        <View style={styles.actionRow}>
          <Pressable style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="share-2" size={18} color={colors.text} />
            <Text style={[styles.actionBtnText, { color: colors.text }]}>Share</Text>
          </Pressable>
          <Pressable style={[styles.actionBtn, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="download" size={18} color={colors.text} />
            <Text style={[styles.actionBtnText, { color: colors.text }]}>Save</Text>
          </Pressable>
          <Pressable
            style={[styles.actionBtn, { backgroundColor: isBookmarked ? colors.gold + "20" : colors.card, borderColor: isBookmarked ? colors.gold : colors.border }]}
            onPress={toggleBookmark}
          >
            <Feather name="bookmark" size={18} color={isBookmarked ? colors.gold : colors.text} />
            <Text style={[styles.actionBtnText, { color: isBookmarked ? colors.gold : colors.text }]}>
              {isBookmarked ? "Saved" : "Bookmark"}
            </Text>
          </Pressable>
        </View>

        {/* Related Sermons */}
        <Text style={[styles.relatedLabel, { color: colors.mutedForeground }]}>MORE MESSAGES</Text>
        {SERMONS.filter((s) => s.id !== id).slice(0, 3).map((related) => (
          <Pressable
            key={related.id}
            style={[styles.relatedCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => router.push(`/sermon/${related.id}`)}
          >
            <View style={[styles.relatedThumb, { backgroundColor: colors.navy }]}>
              <Feather name="play-circle" size={22} color={colors.gold} />
            </View>
            <View style={styles.relatedInfo}>
              <Text style={[styles.relatedTitle, { color: colors.text }]} numberOfLines={2}>{related.title}</Text>
              <Text style={[styles.relatedSpeaker, { color: colors.mutedForeground }]}>{related.speaker}</Text>
              <Text style={[styles.relatedDuration, { color: colors.gold }]}>{related.duration}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notFound: { flex: 1, justifyContent: "center", alignItems: "center" },
  notFoundText: { fontSize: 16, fontFamily: "Inter_400Regular" },
  playerArea: { height: 240, position: "relative" },
  playerImage: { width: "100%", height: "100%" },
  playerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
  },
  backBtnOverlay: {
    position: "absolute",
    top: 12,
    left: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  bigPlayBtn: {
    width: 68,
    height: 68,
    borderRadius: 34,
    justifyContent: "center",
    alignItems: "center",
  },
  durationTag: {
    position: "absolute",
    bottom: 12,
    right: 12,
    backgroundColor: "rgba(0,0,0,0.7)",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  durationTagText: { color: "#fff", fontSize: 12, fontFamily: "Inter_500Medium" },
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  catBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  catBadgeText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  title: { fontSize: 20, fontFamily: "Inter_700Bold", lineHeight: 28, marginBottom: 14 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 16 },
  speakerAvatar: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center" },
  speakerName: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 3 },
  subMeta: { flexDirection: "row", alignItems: "center", gap: 6 },
  subMetaText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  divider: { height: 1, marginVertical: 16 },
  descLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, marginBottom: 8 },
  description: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22, marginBottom: 20 },
  actionRow: { flexDirection: "row", gap: 10, marginBottom: 24 },
  actionBtn: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    gap: 4,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  actionBtnText: { fontSize: 11, fontFamily: "Inter_500Medium" },
  relatedLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, marginBottom: 12 },
  relatedCard: {
    flexDirection: "row",
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
    overflow: "hidden",
  },
  relatedThumb: { width: 80, height: 70, justifyContent: "center", alignItems: "center" },
  relatedInfo: { flex: 1, padding: 10 },
  relatedTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", lineHeight: 18, marginBottom: 3 },
  relatedSpeaker: { fontSize: 11, fontFamily: "Inter_400Regular", marginBottom: 2 },
  relatedDuration: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
});
