import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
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
import { EVENTS, SERMONS, WEEKLY_ACTIVITIES } from "@/constants/data";

const TAB_BAR_HEIGHT = Platform.OS === "web" ? 84 : 80;

const QUICK_ACTIONS = [
  { label: "Watch Live", icon: "tv", route: "/tv", color: "#1B3A6B" },
  { label: "Radio", icon: "radio", route: "/radio", color: "#0D2241" },
  { label: "Sermons", icon: "book-open", route: "/sermons", color: "#1E4D8C" },
  { label: "Programs", icon: "grid", route: "/programs", color: "#132D55" },
];

const ACTIVITY_ICON_MAP: Record<string, string> = {
  sun: "sun",
  heart: "heart",
  "book-open": "book-open",
  zap: "zap",
  users: "users",
  "message-circle": "message-circle",
};

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 84 : insets.bottom + TAB_BAR_HEIGHT;

  const featuredSermon = SERMONS[0];
  const upcomingEvents = EVENTS.slice(0, 3);

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: bottomPad + 16 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.navyDark }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerGreeting}>Welcome to</Text>
            <Text style={styles.headerTitle}>LCCI</Text>
            <Text style={styles.headerSubtitle}>Life Changers Club International</Text>
          </View>
          <Pressable
            style={[styles.liveBadge]}
            onPress={() => router.push("/tv")}
          >
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </Pressable>
        </View>
      </View>

      {/* Featured Sermon */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>FEATURED MESSAGE</Text>
        <Pressable
          style={[styles.featuredCard, { backgroundColor: colors.card }]}
          onPress={() => router.push(`/sermon/${featuredSermon.id}`)}
        >
          <View style={styles.featuredImageContainer}>
            <Image
              source={require("@/assets/images/sermon_placeholder.png")}
              style={styles.featuredImage}
              resizeMode="cover"
            />
            <View style={styles.featuredPlayOverlay}>
              <View style={styles.playButton}>
                <Feather name="play" size={22} color="#fff" />
              </View>
            </View>
            <View style={styles.featuredBadge}>
              <Text style={styles.featuredBadgeText}>{featuredSermon.category}</Text>
            </View>
          </View>
          <View style={styles.featuredInfo}>
            <Text style={[styles.featuredTitle, { color: colors.text }]} numberOfLines={2}>
              {featuredSermon.title}
            </Text>
            <View style={styles.featuredMeta}>
              <Text style={[styles.featuredSpeaker, { color: colors.mutedForeground }]}>
                {featuredSermon.speaker}
              </Text>
              <View style={styles.metaDot} />
              <Text style={[styles.featuredSpeaker, { color: colors.mutedForeground }]}>
                {featuredSermon.duration}
              </Text>
            </View>
          </View>
        </Pressable>
      </View>

      {/* Quick Access */}
      <View style={styles.section}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>QUICK ACCESS</Text>
        <View style={styles.quickGrid}>
          {QUICK_ACTIONS.map((action) => (
            <Pressable
              key={action.label}
              style={[styles.quickCard, { backgroundColor: action.color }]}
              onPress={() => router.push(action.route as any)}
            >
              <Feather name={action.icon as any} size={24} color="#C9A84C" />
              <Text style={styles.quickLabel}>{action.label}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* Weekly Activities */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>WEEKLY ACTIVITIES</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.activitiesScroll}>
          {WEEKLY_ACTIVITIES.map((activity) => (
            <View
              key={activity.id}
              style={[styles.activityCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={[styles.activityIconWrap, { backgroundColor: colors.navy + "15" }]}>
                <Feather
                  name={(ACTIVITY_ICON_MAP[activity.icon] ?? "star") as any}
                  size={20}
                  color={colors.gold}
                />
              </View>
              <Text style={[styles.activityTitle, { color: colors.text }]}>{activity.title}</Text>
              <Text style={[styles.activityDay, { color: colors.gold }]}>{activity.day}</Text>
              <Text style={[styles.activityTime, { color: colors.mutedForeground }]}>{activity.time}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Upcoming Events */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>UPCOMING EVENTS</Text>
          <Pressable onPress={() => router.push("/events")}>
            <Text style={[styles.seeAll, { color: colors.gold }]}>See All</Text>
          </Pressable>
        </View>
        {upcomingEvents.map((event) => (
          <Pressable
            key={event.id}
            style={[styles.eventRow, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => router.push(`/event/${event.id}`)}
          >
            <View style={[styles.eventDateBox, { backgroundColor: colors.navy }]}>
              <Text style={styles.eventDay}>{event.date.split(" ")[1].replace(",", "")}</Text>
              <Text style={styles.eventMonth}>{event.date.split(" ")[0].slice(0, 3).toUpperCase()}</Text>
            </View>
            <View style={styles.eventInfo}>
              <Text style={[styles.eventTitle, { color: colors.text }]} numberOfLines={1}>
                {event.title}
              </Text>
              <View style={styles.eventMeta}>
                <Feather name="clock" size={12} color={colors.mutedForeground} />
                <Text style={[styles.eventMetaText, { color: colors.mutedForeground }]}>{event.time}</Text>
              </View>
              <View style={styles.eventMeta}>
                <Feather name="map-pin" size={12} color={colors.mutedForeground} />
                <Text style={[styles.eventMetaText, { color: colors.mutedForeground }]} numberOfLines={1}>
                  {event.location}
                </Text>
              </View>
            </View>
            <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
          </Pressable>
        ))}
      </View>

      {/* Daily Devotional Banner */}
      <View style={styles.section}>
        <Pressable style={[styles.devotionalBanner, { backgroundColor: colors.navy }]}>
          <View style={styles.devotionalContent}>
            <Feather name="book-open" size={24} color={colors.gold} />
            <View style={{ marginLeft: 12 }}>
              <Text style={styles.devotionalTitle}>Daily Devotional</Text>
              <Text style={styles.devotionalSub}>Start your day in the Word</Text>
            </View>
          </View>
          <View style={styles.devotionalArrow}>
            <Feather name="arrow-right" size={18} color={colors.gold} />
          </View>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerGreeting: {
    fontSize: 13,
    color: "#8A9BB8",
    fontFamily: "Inter_400Regular",
    letterSpacing: 0.5,
  },
  headerTitle: {
    fontSize: 36,
    color: "#FFFFFF",
    fontFamily: "Inter_700Bold",
    letterSpacing: 1,
  },
  headerSubtitle: {
    fontSize: 11,
    color: "#C9A84C",
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.5,
    marginTop: 2,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EF4444",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 5,
    marginTop: 8,
  },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: "#fff" },
  liveText: { color: "#fff", fontSize: 11, fontFamily: "Inter_700Bold", letterSpacing: 1 },
  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1.2,
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  seeAll: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  featuredCard: {
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  featuredImageContainer: { position: "relative", height: 200 },
  featuredImage: { width: "100%", height: "100%" },
  featuredPlayOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
  playButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(201,168,76,0.9)",
    justifyContent: "center",
    alignItems: "center",
    paddingLeft: 3,
  },
  featuredBadge: {
    position: "absolute",
    top: 12,
    left: 12,
    backgroundColor: "#C9A84C",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  featuredBadgeText: { color: "#fff", fontSize: 11, fontFamily: "Inter_600SemiBold" },
  featuredInfo: { padding: 16 },
  featuredTitle: { fontSize: 17, fontFamily: "Inter_600SemiBold", lineHeight: 24 },
  featuredMeta: { flexDirection: "row", alignItems: "center", marginTop: 6, gap: 6 },
  featuredSpeaker: { fontSize: 13, fontFamily: "Inter_400Regular" },
  metaDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: "#94A3B8" },
  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  quickCard: {
    width: "47%",
    borderRadius: 14,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: "flex-start",
    gap: 12,
  },
  quickLabel: {
    color: "#FFFFFF",
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  activitiesScroll: { marginLeft: -4 },
  activityCard: {
    width: 140,
    borderRadius: 14,
    padding: 16,
    marginRight: 12,
    borderWidth: 1,
  },
  activityIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  activityTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  activityDay: { fontSize: 11, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
  activityTime: { fontSize: 11, fontFamily: "Inter_400Regular" },
  eventRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  eventDateBox: {
    width: 48,
    height: 52,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  eventDay: { color: "#fff", fontSize: 18, fontFamily: "Inter_700Bold", lineHeight: 20 },
  eventMonth: { color: "#C9A84C", fontSize: 10, fontFamily: "Inter_600SemiBold" },
  eventInfo: { flex: 1 },
  eventTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  eventMeta: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 2 },
  eventMetaText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  devotionalBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 18,
    borderRadius: 16,
  },
  devotionalContent: { flexDirection: "row", alignItems: "center" },
  devotionalTitle: { color: "#FFFFFF", fontSize: 15, fontFamily: "Inter_600SemiBold" },
  devotionalSub: { color: "#8A9BB8", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  devotionalArrow: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#C9A84C",
    justifyContent: "center",
    alignItems: "center",
  },
});
