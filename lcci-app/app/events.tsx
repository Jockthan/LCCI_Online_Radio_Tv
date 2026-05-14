import { Feather } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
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
import { EventWithImage, getEvents } from "@/hooks/useAppData";

const TYPE_COLORS: Record<string, string> = {
  Service: "#1B3A6B",
  Activity: "#C9A84C",
  Conference: "#7C3AED",
  Youth: "#10B981",
  Workshop: "#F59E0B",
  Outreach: "#EF4444",
};

export default function EventsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [events, setEvents] = useState<EventWithImage[]>([]);

  useFocusEffect(
    useCallback(() => {
      getEvents().then(setEvents);
    }, [])
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.navyDark }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.headerTitle}>Events</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.subTitle, { color: colors.mutedForeground }]}>
          {events.length} upcoming events
        </Text>

        {events.map((event) => {
          const typeColor = TYPE_COLORS[event.type] ?? colors.navy;
          const parts = event.date.split(" ");
          const day = parts[1]?.replace(",", "") ?? "";
          const month = parts[0]?.slice(0, 3).toUpperCase() ?? "";

          return (
            <Pressable
              key={event.id}
              style={[styles.eventCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push(`/event/${event.id}`)}
            >
              {event.image ? (
                <Image source={{ uri: event.image }} style={styles.eventImage} resizeMode="cover" />
              ) : (
                <View style={[styles.dateBox, { backgroundColor: typeColor }]}>
                  <Text style={styles.dateDay}>{day}</Text>
                  <Text style={styles.dateMonth}>{month}</Text>
                </View>
              )}

              <View style={styles.eventBody}>
                <View style={styles.typeRow}>
                  <View style={[styles.typeBadge, { backgroundColor: typeColor + "20" }]}>
                    <Text style={[styles.typeText, { color: typeColor }]}>{event.type}</Text>
                  </View>
                </View>
                <Text style={[styles.eventTitle, { color: colors.text }]} numberOfLines={2}>
                  {event.title}
                </Text>
                <View style={styles.metaRow}>
                  <Feather name="clock" size={12} color={colors.mutedForeground} />
                  <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{event.time}</Text>
                </View>
                <View style={styles.metaRow}>
                  <Feather name="map-pin" size={12} color={colors.mutedForeground} />
                  <Text style={[styles.metaText, { color: colors.mutedForeground }]} numberOfLines={1}>
                    {event.location}
                  </Text>
                </View>
              </View>

              <Feather name="chevron-right" size={18} color={colors.mutedForeground} />
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingBottom: 16 },
  backBtn: { width: 40, height: 40, justifyContent: "center", alignItems: "center" },
  headerTitle: { fontSize: 20, color: "#fff", fontFamily: "Inter_700Bold" },
  subTitle: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 16 },
  eventCard: { flexDirection: "row", alignItems: "center", borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 12, gap: 12 },
  eventImage: { width: 52, height: 58, borderRadius: 12 },
  dateBox: { width: 52, height: 58, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  dateDay: { color: "#fff", fontSize: 20, fontFamily: "Inter_700Bold", lineHeight: 22 },
  dateMonth: { color: "rgba(255,255,255,0.7)", fontSize: 10, fontFamily: "Inter_600SemiBold" },
  eventBody: { flex: 1 },
  typeRow: { marginBottom: 4 },
  typeBadge: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  typeText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  eventTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 6, lineHeight: 20 },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 5, marginBottom: 3 },
  metaText: { fontSize: 12, fontFamily: "Inter_400Regular" },
});
