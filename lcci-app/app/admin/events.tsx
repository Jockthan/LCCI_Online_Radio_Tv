import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MediaPickerCard } from "@/components/MediaPickerCard";
import { useColors } from "@/hooks/useColors";
import { EventWithImage, getEvents, saveEvents } from "@/hooks/useAppData";

const EVENT_TYPES = ["Service", "Activity", "Conference", "Youth", "Workshop", "Outreach"];
const TYPE_COLORS: Record<string, string> = {
  Service: "#1B3A6B",
  Activity: "#C9A84C",
  Conference: "#7C3AED",
  Youth: "#10B981",
  Workshop: "#F59E0B",
  Outreach: "#EF4444",
};

const EMPTY_FORM = {
  title: "",
  date: "",
  time: "",
  location: "",
  description: "",
  type: "Service",
  image: undefined as string | undefined,
};

export default function AdminEventsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [events, setEvents] = useState<EventWithImage[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });

  useFocusEffect(
    useCallback(() => {
      getEvents().then(setEvents);
    }, [])
  );

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setShowModal(true);
  };

  const openEdit = (event: EventWithImage) => {
    setEditingId(event.id);
    setForm({
      title: event.title,
      date: event.date,
      time: event.time,
      location: event.location,
      description: event.description,
      type: event.type,
      image: event.image,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.date) return;
    let next: EventWithImage[];
    if (editingId) {
      next = events.map((e) => (e.id === editingId ? { ...e, ...form } : e));
    } else {
      const newEvent: EventWithImage = {
        id: Date.now().toString(),
        ...form,
      };
      next = [newEvent, ...events];
    }
    await saveEvents(next);
    setEvents(next);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    const doDelete = async () => {
      const next = events.filter((e) => e.id !== id);
      await saveEvents(next);
      setEvents(next);
    };
    if (Platform.OS === "web") { doDelete(); return; }
    Alert.alert("Delete Event", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: doDelete },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.navyDark }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.headerTitle}>Manage Events</Text>
        <Pressable style={[styles.addBtn, { backgroundColor: colors.gold }]} onPress={openAdd}>
          <Feather name="plus" size={18} color="#fff" />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.count, { color: colors.mutedForeground }]}>{events.length} events</Text>

        {events.map((event) => {
          const typeColor = TYPE_COLORS[event.type] ?? colors.navy;
          return (
            <View key={event.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {event.image ? (
                <Image source={{ uri: event.image }} style={styles.cardImage} resizeMode="cover" />
              ) : (
                <View style={[styles.datePill, { backgroundColor: typeColor }]}>
                  <Text style={styles.datePillText}>{event.date.split(" ")[1]?.replace(",", "") ?? ""}</Text>
                  <Text style={styles.datePillMonth}>{event.date.split(" ")[0]?.slice(0, 3).toUpperCase() ?? ""}</Text>
                </View>
              )}
              <View style={styles.cardBody}>
                <View style={[styles.typeBadge, { backgroundColor: typeColor + "20" }]}>
                  <Text style={[styles.typeBadgeText, { color: typeColor }]}>{event.type}</Text>
                </View>
                <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>{event.title}</Text>
                <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>{event.time} • {event.location}</Text>
              </View>
              <View style={styles.cardActions}>
                <Pressable style={[styles.actionBtn, { backgroundColor: colors.navy + "15" }]} onPress={() => openEdit(event)}>
                  <Feather name="edit-2" size={15} color={colors.navy} />
                </Pressable>
                <Pressable style={[styles.actionBtn, { backgroundColor: "#FEE2E2" }]} onPress={() => handleDelete(event.id)}>
                  <Feather name="trash-2" size={15} color="#EF4444" />
                </Pressable>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <Modal visible={showModal} transparent animationType="slide" onRequestClose={() => setShowModal(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setShowModal(false)} />
          <View style={[styles.modalSheet, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {editingId ? "Edit Event" : "Add New Event"}
              </Text>
              <Pressable onPress={() => setShowModal(false)}>
                <Feather name="x" size={22} color={colors.mutedForeground} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <MediaPickerCard
                label="Event Cover Image"
                value={form.image}
                onChange={(uri) => setForm((f) => ({ ...f, image: uri }))}
                aspect={[4, 3]}
                placeholder="Add event cover photo"
              />

              {[
                { label: "Title *", key: "title", placeholder: "Event title" },
                { label: "Date *", key: "date", placeholder: "e.g. May 10, 2025" },
                { label: "Time", key: "time", placeholder: "e.g. 10:00 AM" },
                { label: "Location", key: "location", placeholder: "Venue or Online" },
                { label: "Description", key: "description", placeholder: "Event details", multiline: true },
              ].map((field) => (
                <View key={field.key} style={styles.fieldWrap}>
                  <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{field.label}</Text>
                  <TextInput
                    style={[
                      styles.fieldInput,
                      { borderColor: colors.border, backgroundColor: colors.background, color: colors.text },
                      (field as any).multiline && { height: 80, textAlignVertical: "top" },
                    ]}
                    placeholder={field.placeholder}
                    placeholderTextColor={colors.mutedForeground}
                    value={(form as any)[field.key]}
                    onChangeText={(v) => setForm((f) => ({ ...f, [field.key]: v }))}
                    multiline={(field as any).multiline}
                  />
                </View>
              ))}

              <View style={styles.fieldWrap}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Event Type</Text>
                <View style={styles.typeGrid}>
                  {EVENT_TYPES.map((t) => {
                    const tc = TYPE_COLORS[t] ?? colors.navy;
                    return (
                      <Pressable
                        key={t}
                        style={[
                          styles.typePill,
                          form.type === t
                            ? { backgroundColor: tc }
                            : { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border },
                        ]}
                        onPress={() => setForm((f) => ({ ...f, type: t }))}
                      >
                        <Text style={[styles.typePillText, { color: form.type === t ? "#fff" : colors.mutedForeground }]}>{t}</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <Pressable
                style={[styles.saveBtn, { backgroundColor: colors.navyDark, opacity: !form.title || !form.date ? 0.5 : 1 }]}
                onPress={handleSave}
                disabled={!form.title || !form.date}
              >
                <Feather name="check" size={18} color={colors.gold} />
                <Text style={styles.saveBtnText}>{editingId ? "Save Changes" : "Add Event"}</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 16, gap: 12 },
  backBtn: { width: 40, height: 40, justifyContent: "center", alignItems: "center" },
  headerTitle: { flex: 1, fontSize: 20, color: "#fff", fontFamily: "Inter_700Bold" },
  addBtn: { width: 38, height: 38, borderRadius: 19, justifyContent: "center", alignItems: "center" },
  count: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 12 },
  card: { flexDirection: "row", alignItems: "center", borderRadius: 14, borderWidth: 1, padding: 12, marginBottom: 10, gap: 12 },
  cardImage: { width: 54, height: 54, borderRadius: 10 },
  datePill: { width: 46, height: 54, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  datePillText: { color: "#fff", fontSize: 18, fontFamily: "Inter_700Bold", lineHeight: 20 },
  datePillMonth: { color: "rgba(255,255,255,0.7)", fontSize: 9, fontFamily: "Inter_600SemiBold" },
  cardBody: { flex: 1, gap: 4 },
  typeBadge: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  typeBadgeText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  cardTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  cardSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  cardActions: { gap: 8 },
  actionBtn: { width: 34, height: 34, borderRadius: 10, justifyContent: "center", alignItems: "center" },
  modalBackdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.5)" },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: "90%", paddingBottom: Platform.OS === "ios" ? 44 : 24 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  fieldWrap: { marginBottom: 16 },
  fieldLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", marginBottom: 6 },
  fieldInput: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, fontFamily: "Inter_400Regular" },
  typeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  typePill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  typePillText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderRadius: 14, marginTop: 8, marginBottom: 8 },
  saveBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_700Bold" },
});
