import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Image,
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
import { CATEGORIES } from "@/constants/data";
import { SermonWithMedia, getSermons } from "@/hooks/useAppData";

const TAB_BAR_HEIGHT = Platform.OS === "web" ? 84 : 80;
const BOOKMARK_KEY = "lcci_bookmarks";

export default function SermonsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [sermons, setSermons] = useState<SermonWithMedia[]>([]);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 84 : insets.bottom + TAB_BAR_HEIGHT;

  useFocusEffect(
    useCallback(() => {
      getSermons().then(setSermons);
      AsyncStorage.getItem(BOOKMARK_KEY).then((val) => {
        if (val) setBookmarks(JSON.parse(val));
      });
    }, [])
  );

  const toggleBookmark = async (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const updated = bookmarks.includes(id)
      ? bookmarks.filter((b) => b !== id)
      : [...bookmarks, id];
    setBookmarks(updated);
    await AsyncStorage.setItem(BOOKMARK_KEY, JSON.stringify(updated));
  };

  const filtered = sermons.filter((s) => {
    const matchCat = activeCategory === "All" || s.category === activeCategory;
    const matchSearch =
      search === "" ||
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.speaker.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.navyDark }]}>
        <Text style={styles.headerTitle}>Sermons</Text>
        <Text style={styles.headerSub}>{sermons.length} messages available</Text>

        <View style={[styles.searchBar, { backgroundColor: "rgba(255,255,255,0.1)" }]}>
          <Feather name="search" size={16} color="rgba(255,255,255,0.5)" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search sermons, speakers..."
            placeholderTextColor="rgba(255,255,255,0.4)"
            value={search}
            onChangeText={setSearch}
          />
          {search !== "" && (
            <Pressable onPress={() => setSearch("")}>
              <Feather name="x" size={16} color="rgba(255,255,255,0.5)" />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[styles.catScroll, { backgroundColor: colors.navyDark }]}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 16 }}
      >
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat}
            style={[
              styles.catPill,
              activeCategory === cat
                ? { backgroundColor: colors.gold }
                : { backgroundColor: "rgba(255,255,255,0.1)" },
            ]}
            onPress={() => setActiveCategory(cat)}
          >
            <Text style={[styles.catText, { color: activeCategory === cat ? "#fff" : "rgba(255,255,255,0.6)" }]}>
              {cat}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: bottomPad + 16 }}
        showsVerticalScrollIndicator={false}
      >
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Feather name="search" size={32} color={colors.mutedForeground} />
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No sermons found</Text>
          </View>
        ) : (
          filtered.map((sermon) => (
            <SermonCard
              key={sermon.id}
              sermon={sermon}
              isBookmarked={bookmarks.includes(sermon.id)}
              onBookmark={() => toggleBookmark(sermon.id)}
              onPress={() => router.push(`/sermon/${sermon.id}`)}
              colors={colors}
            />
          ))
        )}
      </ScrollView>
    </View>
  );
}

function SermonCard({
  sermon,
  isBookmarked,
  onBookmark,
  onPress,
  colors,
}: {
  sermon: SermonWithMedia;
  isBookmarked: boolean;
  onBookmark: () => void;
  onPress: () => void;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <Pressable
      style={[styles.sermonCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
    >
      <View style={styles.sermonImageWrap}>
        {sermon.thumbnail ? (
          <Image source={{ uri: sermon.thumbnail }} style={styles.sermonImage} resizeMode="cover" />
        ) : (
          <Image
            source={require("@/assets/images/sermon_placeholder.png")}
            style={styles.sermonImage}
            resizeMode="cover"
          />
        )}
        <View style={styles.sermonOverlay}>
          <View style={styles.sermonPlayBtn}>
            <Feather name="play" size={16} color="#fff" />
          </View>
        </View>
        <View style={[styles.sermonDuration, { backgroundColor: "rgba(0,0,0,0.75)" }]}>
          <Text style={styles.sermonDurationText}>{sermon.duration}</Text>
        </View>
      </View>

      <View style={styles.sermonContent}>
        <View style={styles.sermonTop}>
          <View style={[styles.sermonCatBadge, { backgroundColor: colors.gold + "20" }]}>
            <Text style={[styles.sermonCatText, { color: colors.gold }]}>{sermon.category}</Text>
          </View>
          <Pressable onPress={onBookmark} hitSlop={8}>
            <Feather
              name="bookmark"
              size={18}
              color={isBookmarked ? colors.gold : colors.mutedForeground}
              style={{ opacity: isBookmarked ? 1 : 0.5 }}
            />
          </Pressable>
        </View>

        <Text style={[styles.sermonTitle, { color: colors.text }]} numberOfLines={2}>
          {sermon.title}
        </Text>
        <Text style={[styles.sermonSpeaker, { color: colors.mutedForeground }]}>{sermon.speaker}</Text>

        <View style={styles.sermonFooter}>
          <View style={styles.sermonMeta}>
            <Feather name="calendar" size={12} color={colors.mutedForeground} />
            <Text style={[styles.sermonMetaText, { color: colors.mutedForeground }]}>{sermon.date}</Text>
          </View>
          <View style={styles.sermonMeta}>
            <Feather name="eye" size={12} color={colors.mutedForeground} />
            <Text style={[styles.sermonMetaText, { color: colors.mutedForeground }]}>{sermon.views}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 16 },
  headerTitle: { fontSize: 26, color: "#fff", fontFamily: "Inter_700Bold", marginBottom: 2 },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular", marginBottom: 16 },
  searchBar: { flexDirection: "row", alignItems: "center", borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, gap: 10 },
  searchInput: { flex: 1, color: "#fff", fontSize: 14, fontFamily: "Inter_400Regular", padding: 0 },
  catScroll: {},
  catPill: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: 20, marginRight: 10 },
  catText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  sermonCard: { flexDirection: "row", borderRadius: 14, borderWidth: 1, marginBottom: 12, overflow: "hidden", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2 },
  sermonImageWrap: { width: 100, height: 110, position: "relative" },
  sermonImage: { width: "100%", height: "100%" },
  sermonOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.2)", justifyContent: "center", alignItems: "center" },
  sermonPlayBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: "rgba(201,168,76,0.85)", justifyContent: "center", alignItems: "center", paddingLeft: 2 },
  sermonDuration: { position: "absolute", bottom: 6, right: 6, paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4 },
  sermonDurationText: { color: "#fff", fontSize: 10, fontFamily: "Inter_500Medium" },
  sermonContent: { flex: 1, padding: 12 },
  sermonTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  sermonCatBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  sermonCatText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  sermonTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", lineHeight: 18, marginBottom: 4 },
  sermonSpeaker: { fontSize: 12, fontFamily: "Inter_400Regular", marginBottom: 8 },
  sermonFooter: { flexDirection: "row", gap: 12 },
  sermonMeta: { flexDirection: "row", alignItems: "center", gap: 4 },
  sermonMetaText: { fontSize: 11, fontFamily: "Inter_400Regular" },
  emptyState: { alignItems: "center", paddingTop: 60, gap: 12 },
  emptyText: { fontSize: 15, fontFamily: "Inter_400Regular" },
});
