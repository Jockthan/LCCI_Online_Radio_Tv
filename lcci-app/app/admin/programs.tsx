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
import { ProgramItem, ProgramsData, getPrograms, savePrograms } from "@/hooks/useAppData";
import { PROGRAMS } from "@/constants/data";

type ProgramTab = "youth" | "women" | "men" | "children";

const PROGRAM_TABS: { key: ProgramTab; label: string; icon: string; color: string }[] = [
  { key: "youth", label: "Youth", icon: "star", color: "#10B981" },
  { key: "women", label: "Women", icon: "heart", color: "#EC4899" },
  { key: "men", label: "Men", icon: "shield", color: "#1B3A6B" },
  { key: "children", label: "Children", icon: "smile", color: "#F59E0B" },
];

export default function AdminProgramsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [activeTab, setActiveTab] = useState<ProgramTab>("youth");
  const [programs, setPrograms] = useState<ProgramsData>(PROGRAMS as ProgramsData);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({ title: "", description: "", image: undefined as string | undefined });

  useFocusEffect(
    useCallback(() => {
      getPrograms().then(setPrograms);
    }, [])
  );

  const currentColor = PROGRAM_TABS.find((t) => t.key === activeTab)?.color ?? colors.navy;

  const openAdd = () => {
    setEditingId(null);
    setForm({ title: "", description: "", image: undefined });
    setShowModal(true);
  };

  const openEdit = (item: ProgramItem) => {
    setEditingId(item.id);
    setForm({ title: item.title, description: item.description, image: item.image });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title) return;
    let next: ProgramsData;
    if (editingId) {
      next = {
        ...programs,
        [activeTab]: programs[activeTab].map((p) => p.id === editingId ? { ...p, ...form } : p),
      };
    } else {
      const newItem: ProgramItem = {
        id: Date.now().toString(),
        title: form.title,
        description: form.description,
        image: form.image,
        category: activeTab.charAt(0).toUpperCase() + activeTab.slice(1),
      };
      next = { ...programs, [activeTab]: [newItem, ...programs[activeTab]] };
    }
    await savePrograms(next);
    setPrograms(next);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowModal(false);
  };

  const handleDelete = (id: string) => {
    const doDelete = async () => {
      const next = { ...programs, [activeTab]: programs[activeTab].filter((p) => p.id !== id) };
      await savePrograms(next);
      setPrograms(next);
    };
    if (Platform.OS === "web") { doDelete(); return; }
    Alert.alert("Delete Program", "Are you sure?", [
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
        <Text style={styles.headerTitle}>Manage Programs</Text>
        <Pressable style={[styles.addBtn, { backgroundColor: colors.gold }]} onPress={openAdd}>
          <Feather name="plus" size={18} color="#fff" />
        </Pressable>
      </View>

      <View style={[styles.tabBar, { backgroundColor: colors.navyDark }]}>
        {PROGRAM_TABS.map((tab) => (
          <Pressable
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && { backgroundColor: tab.color }]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Feather name={tab.icon as any} size={14} color={activeTab === tab.key ? "#fff" : "rgba(255,255,255,0.5)"} />
            <Text style={[styles.tabText, { color: activeTab === tab.key ? "#fff" : "rgba(255,255,255,0.5)" }]}>{tab.label}</Text>
          </Pressable>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.count, { color: colors.mutedForeground }]}>
          {programs[activeTab].length} programs in {activeTab}
        </Text>

        {programs[activeTab].map((item) => (
          <View key={item.id} style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {item.image ? (
              <Image source={{ uri: item.image }} style={styles.cardImage} resizeMode="cover" />
            ) : (
              <View style={[styles.cardIcon, { backgroundColor: currentColor }]}>
                <Feather name="play-circle" size={20} color="#fff" />
              </View>
            )}
            <View style={styles.cardBody}>
              <Text style={[styles.cardTitle, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
              <Text style={[styles.cardSub, { color: colors.mutedForeground }]} numberOfLines={2}>{item.description}</Text>
            </View>
            <View style={styles.cardActions}>
              <Pressable style={[styles.actionBtn, { backgroundColor: colors.navy + "15" }]} onPress={() => openEdit(item)}>
                <Feather name="edit-2" size={15} color={colors.navy} />
              </Pressable>
              <Pressable style={[styles.actionBtn, { backgroundColor: "#FEE2E2" }]} onPress={() => handleDelete(item.id)}>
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
                {editingId ? "Edit Program" : `Add ${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Program`}
              </Text>
              <Pressable onPress={() => setShowModal(false)}>
                <Feather name="x" size={22} color={colors.mutedForeground} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <MediaPickerCard
                label="Program Banner Image"
                value={form.image}
                onChange={(uri) => setForm((f) => ({ ...f, image: uri }))}
                aspect={[16, 9]}
                placeholder="Add program banner"
              />

              {[
                { label: "Program Title *", key: "title", placeholder: "e.g. Women of Purpose" },
                { label: "Description", key: "description", placeholder: "Brief description of this program", multiline: true },
              ].map((field) => (
                <View key={field.key} style={styles.fieldWrap}>
                  <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{field.label}</Text>
                  <TextInput
                    style={[
                      styles.fieldInput,
                      { borderColor: colors.border, backgroundColor: colors.background, color: colors.text },
                      (field as any).multiline && { height: 90, textAlignVertical: "top" },
                    ]}
                    placeholder={field.placeholder}
                    placeholderTextColor={colors.mutedForeground}
                    value={(form as any)[field.key]}
                    onChangeText={(v) => setForm((f) => ({ ...f, [field.key]: v }))}
                    multiline={(field as any).multiline}
                  />
                </View>
              ))}

              <Pressable
                style={[styles.saveBtn, { backgroundColor: currentColor, opacity: !form.title ? 0.5 : 1 }]}
                onPress={handleSave}
                disabled={!form.title}
              >
                <Feather name="check" size={18} color="#fff" />
                <Text style={styles.saveBtnText}>{editingId ? "Save Changes" : "Add Program"}</Text>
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
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 12, gap: 12 },
  backBtn: { width: 40, height: 40, justifyContent: "center", alignItems: "center" },
  headerTitle: { flex: 1, fontSize: 20, color: "#fff", fontFamily: "Inter_700Bold" },
  addBtn: { width: 38, height: 38, borderRadius: 19, justifyContent: "center", alignItems: "center" },
  tabBar: { flexDirection: "row", paddingHorizontal: 16, paddingBottom: 14, gap: 8 },
  tab: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 4, paddingVertical: 8, borderRadius: 20 },
  tabText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
  count: { fontSize: 13, fontFamily: "Inter_400Regular", marginBottom: 12 },
  card: { flexDirection: "row", alignItems: "center", borderRadius: 14, borderWidth: 1, padding: 14, marginBottom: 10, gap: 12 },
  cardIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: "center", alignItems: "center" },
  cardImage: { width: 54, height: 54, borderRadius: 10 },
  cardBody: { flex: 1, gap: 4 },
  cardTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  cardSub: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17 },
  cardActions: { gap: 8 },
  actionBtn: { width: 34, height: 34, borderRadius: 10, justifyContent: "center", alignItems: "center" },
  modalBackdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(0,0,0,0.5)" },
  modalSheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: Platform.OS === "ios" ? 44 : 24 },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  fieldWrap: { marginBottom: 16 },
  fieldLabel: { fontSize: 12, fontFamily: "Inter_600SemiBold", marginBottom: 6 },
  fieldInput: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 14, fontFamily: "Inter_400Regular" },
  saveBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, paddingVertical: 14, borderRadius: 14, marginTop: 8 },
  saveBtnText: { color: "#fff", fontSize: 16, fontFamily: "Inter_700Bold" },
});
