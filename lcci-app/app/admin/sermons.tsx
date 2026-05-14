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
import { CATEGORIES } from "@/constants/data";
import {
  SermonWithMedia,
  getSermons,
  saveSermons,
} from "@/hooks/useAppData";

const EMPTY_FORM = {
  title: "",
  speaker: "",
  category: "Faith",
  duration: "",
  description: "",
  videoUrl: "",
  thumbnail: undefined as string | undefined,
};

export default function AdminSermonsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [sermons, setSermons] = useState<SermonWithMedia[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });

  useFocusEffect(
    useCallback(() => {
      getSermons().then(setSermons);
    }, [])
  );

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setShowModal(true);
  };

  const openEdit = (sermon: SermonWithMedia) => {
    setEditingId(sermon.id);
    setForm({
      title: sermon.title,
      speaker: sermon.speaker,
      category: sermon.category,
      duration: sermon.duration,
      description: sermon.description,
      videoUrl: sermon.videoUrl ?? "",
      thumbnail: sermon.thumbnail,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title || !form.speaker) return;
    let next: SermonWithMedia[];
    if (editingId) {
      next = sermons.map((s) =>
        s.id === editingId ? { ...s, ...form } : s
      );
    } else {
      const newSermon: SermonWithMedia = {
        id: Date.now().toString(),
        title: form.title,
        speaker: form.speaker,
        category: form.category,
        duration: form.duration || "0:00",
        description: form.description,
        videoUrl: form.videoUrl,
        thumbnail: form.thumbnail,
        date: new Date().toLocaleDateString("en-US", {
          month: "long", day: "numeric", year: "numeric",
        }),
        views: "0",
      };
      next = [newSermon, ...sermons];
    }
    await saveSermons(next);
    setSermons(next);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    const doDelete = async () => {
      const next = sermons.filter((s) => s.id !== id);
      await saveSermons(next);
      setSermons(next);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    };
    if (Platform.OS === "web") { doDelete(); return; }
    Alert.alert("Delete Sermon", "Are you sure?", [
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
        <Text style={styles.headerTitle}>Manage Sermons</Text>
        <Pressable style={[styles.addBtn, { backgroundColor: colors.gold }]} onPress={openAdd}>
          <Feather name="plus" size={18} color="#fff" />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.count, { color: colors.mutedForeground }]}>
          {sermons.length} sermons
        </Text>

        {sermons.map((sermon) => (
          <View
            key={sermon.id}
            style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            {sermon.thumbnail ? (
              <Image source={{ uri: sermon.thumbnail }} style={styles.cardThumb} resizeMode="cover" />
            ) : (
              <View style={[styles.cardThumbPlaceholder, { backgroundColor: colors.navy + "20" }]}>
                <Feather name="book-open" size={18} color={colors.navy} />
              </View>
            )}
            <View style={styles.cardBody}>
              <View style={[styles.catTag, { backgroundColor: colors.gold + "20" }]}>
                <Text style={[styles.catTagText, { color: colors.gold }]}>{sermon.category}</Text>
              </View>
              <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={2}>
                {sermon.title}
              </Text>
              <Text style={[styles.cardSub, { color: colors.mutedForeground }]}>
                {sermon.speaker} • {sermon.duration}
              </Text>
            </View>
            <View style={styles.cardActions}>
              <Pressable
                style={[styles.actionBtn, { backgroundColor: colors.navy + "15" }]}
                onPress={() => openEdit(sermon)}
              >
                <Feather name="edit-2" size={15} color={colors.navy} />
              </Pressable>
              <Pressable
                style={[styles.actionBtn, { backgroundColor: "#FEE2E2" }]}
                onPress={() => handleDelete(sermon.id)}
              >
                <Feather name="trash-2" size={15} color="#EF4444" />
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>

      <Modal visible={showModal} transparent animationType="slide" onRequestClose={() => setShowModal(false)}>
        <View style={styles.modalBackdrop}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setShowModal(false)} />
          <View style={[styles.modalSheet, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {editingId ? "Edit Sermon" : "Add New Sermon"}
              </Text>
              <Pressable onPress={() => setShowModal(false)}>
                <Feather name="x" size={22} color={colors.mutedForeground} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <MediaPickerCard
                label="Sermon Thumbnail"
                value={form.thumbnail}
                onChange={(uri) => setForm((f) => ({ ...f, thumbnail: uri }))}
                aspect={[16, 9]}
                placeholder="Add sermon thumbnail"
              />

              {[
                { label: "Title *", key: "title", placeholder: "Sermon title" },
                { label: "Speaker *", key: "speaker", placeholder: "Speaker name" },
                { label: "Duration", key: "duration", placeholder: "e.g. 45:30" },
                { label: "Video URL", key: "videoUrl", placeholder: "https://youtube.com/..." },
                { label: "Description", key: "description", placeholder: "Brief description", multiline: true },
              ].map((field) => (
                <View key={field.key} style={styles.fieldWrap}>
                  <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{field.label}</Text>
                  <TextInput
                    style={[
                      styles.fieldInput,
                      { borderColor: colors.border, backgroundColor: colors.background, color: colors.text },
                      field.multiline && { height: 80, textAlignVertical: "top" },
                    ]}
                    placeholder={field.placeholder}
                    placeholderTextColor={colors.mutedForeground}
                    value={(form as any)[field.key]}
                    onChangeText={(v) => setForm((f) => ({ ...f, [field.key]: v }))}
                    multiline={field.multiline}
                  />
                </View>
              ))}

              <View style={styles.fieldWrap}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Category</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {CATEGORIES.filter((c) => c !== "All").map((cat) => (
                    <Pressable
                      key={cat}
                      style={[
                        styles.catPill,
                        form.category === cat
                          ? { backgroundColor: colors.gold }
                          : { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border },
                      ]}
                      onPress={() => setForm((f) => ({ ...f, category: cat }))}
                    >
                      <Text style={[styles.catPillText, { color: form.category === cat ? "#fff" : colors.mutedForeground }]}>
                        {cat}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              <Pressable
                style={[styles.saveBtn, { backgroundColor: colors.navyDark, opacity: !form.title || !form.speaker ? 0.5 : 1 }]}
                onPress={handleSave}
                disabled={!form.title || !form.speaker}
              >
                <Feather name="check" size={18} color={colors.gold} />
                <Text style={styles.saveBtnText}>{editingId ? "Save Changes" : "Add Sermon"}</Text>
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
  cardThumb: { width: 54, height: 54, borderRadius: 10 },
  cardThumbPlaceholder: { width: 54, height: 54, borderRadius: 10, justifyContent: "center", alignItems: "center" },
  cardBody: { flex: 1, gap: 4 },
  catTag: { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  catTagText: { fontSize: 10, fontFamily: "Inter_600SemiBold" },
  cardTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", lineHeight: 20 },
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
  catPill: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, marginRight: 8 },
  catPillText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderRadius: 14, marginTop: 8, marginBottom: 8 },
  saveBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_700Bold" },
});
