import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React from "react";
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
import { EVENTS } from "@/constants/data";

const TYPE_COLORS: Record<string, string> = {
  Service: "#1B3A6B",
  Activity: "#C9A84C",
  Conference: "#7C3AED",
  Youth: "#10B981",
  Workshop: "#F59E0B",
  Outreach: "#EF4444",
};

export default function EventDetailScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const event = EVENTS.find((e) => e.id === id);

  if (!event) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Text style={[styles.notFoundText, { color: colors.text }]}>Event not found</Text>
      </View>
    );
  }

  const typeColor = TYPE_COLORS[event.type] ?? colors.navy;
  const parts = event.date.split(" ");
  const day = parts[1]?.replace(",", "") ?? "";
  const month = parts[0]?.slice(0, 3).toUpperCase() ?? "";
  const year = parts[2] ?? "";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: typeColor }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.headerTitle}>Event Details</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* Date Banner */}
      <View style={[styles.dateBanner, { backgroundColor: typeColor }]}>
        <View style={styles.dateBox}>
          <Text style={styles.dateBig}>{day}</Text>
          <Text style={styles.dateSmall}>{month} {year}</Text>
        </View>
        <View style={[styles.typePill, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
          <Text style={styles.typePillText}>{event.type}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: colors.text }]}>{event.title}</Text>

        {/* Details Cards */}
        <View style={styles.detailsGrid}>
          {[
            { icon: "clock", label: "Time", value: event.time },
            { icon: "map-pin", label: "Location", value: event.location },
          ].map((detail) => (
            <View
              key={detail.label}
              style={[styles.detailCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={[styles.detailIcon, { backgroundColor: typeColor + "20" }]}>
                <Feather name={detail.icon as any} size={18} color={typeColor} />
              </View>
              <View>
                <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>{detail.label}</Text>
                <Text style={[styles.detailValue, { color: colors.text }]}>{detail.value}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Description */}
        <View style={[styles.descCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.descLabel, { color: colors.mutedForeground }]}>ABOUT THIS EVENT</Text>
          <Text style={[styles.descText, { color: colors.text }]}>{event.description}</Text>
        </View>

        {/* RSVP / Add to Calendar */}
        <View style={styles.actionRow}>
          <Pressable style={[styles.primaryBtn, { backgroundColor: typeColor }]}>
            <Feather name="check-circle" size={18} color="#fff" />
            <Text style={styles.primaryBtnText}>Register Now</Text>
          </Pressable>
          <Pressable style={[styles.secondaryBtn, { borderColor: typeColor + "50", backgroundColor: typeColor + "10" }]}>
            <Feather name="calendar" size={18} color={typeColor} />
            <Text style={[styles.secondaryBtnText, { color: typeColor }]}>Add to Calendar</Text>
          </Pressable>
        </View>

        {/* Share */}
        <Pressable style={[styles.shareBtn, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="share-2" size={16} color={colors.text} />
          <Text style={[styles.shareBtnText, { color: colors.text }]}>Share This Event</Text>
        </Pressable>

        {/* More Events */}
        <Text style={[styles.moreLabel, { color: colors.mutedForeground }]}>MORE EVENTS</Text>
        {EVENTS.filter((e) => e.id !== id).slice(0, 3).map((e) => {
          const eColor = TYPE_COLORS[e.type] ?? colors.navy;
          const eParts = e.date.split(" ");
          const eDay = eParts[1]?.replace(",", "") ?? "";
          const eMonth = eParts[0]?.slice(0, 3).toUpperCase() ?? "";

          return (
            <Pressable
              key={e.id}
              style={[styles.moreEventRow, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push(`/event/${e.id}`)}
            >
              <View style={[styles.moreDateBox, { backgroundColor: eColor }]}>
                <Text style={styles.moreDateDay}>{eDay}</Text>
                <Text style={styles.moreDateMonth}>{eMonth}</Text>
              </View>
              <View style={styles.moreEventInfo}>
                <Text style={[styles.moreEventTitle, { color: colors.text }]} numberOfLines={1}>{e.title}</Text>
                <Text style={[styles.moreEventTime, { color: colors.mutedForeground }]}>{e.time}</Text>
              </View>
              <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notFound: { flex: 1, justifyContent: "center", alignItems: "center" },
  notFoundText: { fontSize: 16, fontFamily: "Inter_400Regular" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backBtn: { width: 40, height: 40, justifyContent: "center", alignItems: "center" },
  headerTitle: { fontSize: 18, color: "#fff", fontFamily: "Inter_700Bold" },
  dateBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  dateBox: {},
  dateBig: { color: "#fff", fontSize: 36, fontFamily: "Inter_700Bold", lineHeight: 38 },
  dateSmall: { color: "rgba(255,255,255,0.7)", fontSize: 13, fontFamily: "Inter_500Medium" },
  typePill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  typePillText: { color: "#fff", fontSize: 13, fontFamily: "Inter_600SemiBold" },
  title: { fontSize: 22, fontFamily: "Inter_700Bold", lineHeight: 30, marginBottom: 16 },
  detailsGrid: { gap: 10, marginBottom: 16 },
  detailCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 14,
  },
  detailIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: "center", alignItems: "center" },
  detailLabel: { fontSize: 11, fontFamily: "Inter_500Medium", marginBottom: 2 },
  detailValue: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  descCard: { borderRadius: 14, borderWidth: 1, padding: 16, marginBottom: 20 },
  descLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, marginBottom: 8 },
  descText: { fontSize: 14, fontFamily: "Inter_400Regular", lineHeight: 22 },
  actionRow: { gap: 10, marginBottom: 10 },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 15,
    borderRadius: 14,
  },
  primaryBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_700Bold" },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  secondaryBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  shareBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 24,
    marginTop: 10,
  },
  shareBtnText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  moreLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, marginBottom: 12 },
  moreEventRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  moreDateBox: { width: 44, height: 50, borderRadius: 10, justifyContent: "center", alignItems: "center" },
  moreDateDay: { color: "#fff", fontSize: 17, fontFamily: "Inter_700Bold", lineHeight: 19 },
  moreDateMonth: { color: "rgba(255,255,255,0.7)", fontSize: 9, fontFamily: "Inter_600SemiBold" },
  moreEventInfo: { flex: 1 },
  moreEventTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 3 },
  moreEventTime: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
