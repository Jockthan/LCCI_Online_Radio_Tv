import { Feather } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useState } from "react";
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
import { WEEKLY_ACTIVITIES } from "@/constants/data";
import { ProgramItem, ProgramsData, getPrograms } from "@/hooks/useAppData";
import { PROGRAMS } from "@/constants/data";

const TAB_BAR_HEIGHT = Platform.OS === "web" ? 84 : 80;

const PROGRAM_TABS = [
  { key: "youth", label: "Youth", icon: "star" },
  { key: "women", label: "Women", icon: "heart" },
  { key: "men", label: "Men", icon: "shield" },
  { key: "children", label: "Children", icon: "smile" },
] as const;

const ACTIVITY_ICON_MAP: Record<string, string> = {
  sun: "sun",
  heart: "heart",
  "book-open": "book-open",
  zap: "zap",
  users: "users",
  "message-circle": "message-circle",
};

type ProgramTab = "youth" | "women" | "men" | "children";

export default function ProgramsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<ProgramTab>("youth");
  const [programs, setPrograms] = useState<ProgramsData>(PROGRAMS as ProgramsData);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 84 : insets.bottom + TAB_BAR_HEIGHT;

  useFocusEffect(
    useCallback(() => {
      getPrograms().then(setPrograms);
    }, [])
  );

  const currentPrograms: ProgramItem[] = programs[activeTab] ?? [];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 16, backgroundColor: colors.navyDark }]}>
        <Text style={styles.headerTitle}>Programs</Text>
        <Text style={styles.headerSub}>Tailored for every stage of life</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContent}
        >
          {PROGRAM_TABS.map((tab) => (
            <Pressable
              key={tab.key}
              style={[
                styles.tab,
                activeTab === tab.key
                  ? { backgroundColor: colors.gold }
                  : { backgroundColor: "rgba(255,255,255,0.1)" },
              ]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Feather
                name={tab.icon as any}
                size={14}
                color={activeTab === tab.key ? "#fff" : "rgba(255,255,255,0.6)"}
              />
              <Text style={[styles.tabText, { color: activeTab === tab.key ? "#fff" : "rgba(255,255,255,0.6)" }]}>
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: bottomPad + 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Programs List */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
            {activeTab.toUpperCase()} PROGRAMS
          </Text>
          {currentPrograms.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="inbox" size={24} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>No programs yet</Text>
            </View>
          ) : (
            currentPrograms.map((program) => (
              <Pressable
                key={program.id}
                style={[styles.programCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                {program.image ? (
                  <Image source={{ uri: program.image }} style={styles.programImage} resizeMode="cover" />
                ) : (
                  <View style={[styles.programIconWrap, { backgroundColor: colors.navy }]}>
                    <Feather name="play-circle" size={24} color={colors.gold} />
                  </View>
                )}
                <View style={styles.programInfo}>
                  <Text style={[styles.programTitle, { color: colors.text }]}>{program.title}</Text>
                  <Text style={[styles.programDesc, { color: colors.mutedForeground }]} numberOfLines={2}>
                    {program.description}
                  </Text>
                </View>
                <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
              </Pressable>
            ))
          )}
        </View>

        {/* Weekly Activities */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>WEEKLY ACTIVITIES</Text>
          {WEEKLY_ACTIVITIES.map((activity) => (
            <View
              key={activity.id}
              style={[styles.activityCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={styles.activityHeader}>
                <View style={[styles.activityIconWrap, { backgroundColor: colors.navy + "15" }]}>
                  <Feather name={(ACTIVITY_ICON_MAP[activity.icon] ?? "star") as any} size={18} color={colors.gold} />
                </View>
                <View style={styles.activityTitleWrap}>
                  <Text style={[styles.activityTitle, { color: colors.text }]}>{activity.title}</Text>
                  <View style={styles.activityMeta}>
                    <View style={[styles.dayBadge, { backgroundColor: colors.navy }]}>
                      <Text style={styles.dayBadgeText}>{activity.day}</Text>
                    </View>
                    <Text style={[styles.activityTime, { color: colors.gold }]}>{activity.time}</Text>
                  </View>
                </View>
              </View>
              <Text style={[styles.activityDesc, { color: colors.mutedForeground }]}>
                {activity.description}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingBottom: 0 },
  headerTitle: { fontSize: 26, color: "#fff", fontFamily: "Inter_700Bold", marginBottom: 2 },
  headerSub: { fontSize: 13, color: "rgba(255,255,255,0.5)", fontFamily: "Inter_400Regular", marginBottom: 16 },
  tabsContent: { paddingBottom: 16, gap: 10 },
  tab: { flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 2 },
  tabText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  section: { paddingHorizontal: 16, marginTop: 24 },
  sectionLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, marginBottom: 12 },
  emptyCard: { flexDirection: "row", alignItems: "center", gap: 10, padding: 16, borderRadius: 14, borderWidth: 1 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  programCard: { flexDirection: "row", alignItems: "center", padding: 14, borderRadius: 14, borderWidth: 1, marginBottom: 10, gap: 12 },
  programImage: { width: 52, height: 52, borderRadius: 12 },
  programIconWrap: { width: 48, height: 48, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  programInfo: { flex: 1 },
  programTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  programDesc: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 18 },
  activityCard: { borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 10 },
  activityHeader: { flexDirection: "row", alignItems: "flex-start", gap: 12, marginBottom: 10 },
  activityIconWrap: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center" },
  activityTitleWrap: { flex: 1 },
  activityTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold", marginBottom: 6 },
  activityMeta: { flexDirection: "row", alignItems: "center", gap: 8 },
  dayBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  dayBadgeText: { color: "#C9A84C", fontSize: 10, fontFamily: "Inter_600SemiBold" },
  activityTime: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  activityDesc: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
});
