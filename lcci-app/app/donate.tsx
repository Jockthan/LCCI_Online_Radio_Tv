import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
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

const AMOUNTS = ["$10", "$25", "$50", "$100", "$250", "$500"];

const GIVING_TYPES = [
  { label: "Tithe", icon: "heart", desc: "Return 10% to the Lord" },
  { label: "Offering", icon: "gift", desc: "Give above your tithe" },
  { label: "Missions", icon: "globe", desc: "Support global outreach" },
  { label: "Building Fund", icon: "home", desc: "Help expand our ministry" },
];

export default function DonateScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selectedAmount, setSelectedAmount] = useState("$50");
  const [customAmount, setCustomAmount] = useState("");
  const [selectedType, setSelectedType] = useState("Tithe");

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const handleDonate = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const displayAmount = customAmount ? `$${customAmount}` : selectedAmount;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.navyDark }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.headerTitle}>Give</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Give Banner */}
        <View style={[styles.giveBanner, { backgroundColor: colors.navy }]}>
          <Feather name="heart" size={28} color={colors.gold} />
          <Text style={styles.giveTitleText}>Give & Be Blessed</Text>
          <Text style={styles.giveScripture}>
            "Give, and it will be given to you. A good measure, pressed down, shaken together and running over."
          </Text>
          <Text style={styles.giveRef}>— Luke 6:38</Text>
        </View>

        {/* Giving Type */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>GIVING TYPE</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
            {GIVING_TYPES.map((type) => (
              <Pressable
                key={type.label}
                style={[
                  styles.typeCard,
                  selectedType === type.label
                    ? { backgroundColor: colors.navy, borderColor: colors.gold }
                    : { backgroundColor: colors.card, borderColor: colors.border },
                ]}
                onPress={() => setSelectedType(type.label)}
              >
                <Feather
                  name={type.icon as any}
                  size={20}
                  color={selectedType === type.label ? colors.gold : colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.typeLabel,
                    { color: selectedType === type.label ? "#fff" : colors.text },
                  ]}
                >
                  {type.label}
                </Text>
                <Text
                  style={[
                    styles.typeDesc,
                    { color: selectedType === type.label ? "rgba(255,255,255,0.6)" : colors.mutedForeground },
                  ]}
                >
                  {type.desc}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Amount Selection */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>SELECT AMOUNT</Text>
          <View style={styles.amountGrid}>
            {AMOUNTS.map((amount) => (
              <Pressable
                key={amount}
                style={[
                  styles.amountBtn,
                  selectedAmount === amount && !customAmount
                    ? { backgroundColor: colors.gold }
                    : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
                ]}
                onPress={() => {
                  setSelectedAmount(amount);
                  setCustomAmount("");
                }}
              >
                <Text
                  style={[
                    styles.amountText,
                    { color: selectedAmount === amount && !customAmount ? "#fff" : colors.text },
                  ]}
                >
                  {amount}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={[styles.customInput, { backgroundColor: colors.card, borderColor: customAmount ? colors.gold : colors.border }]}>
            <Text style={[styles.currencySign, { color: colors.mutedForeground }]}>$</Text>
            <TextInput
              style={[styles.customInputText, { color: colors.text }]}
              placeholder="Custom amount"
              placeholderTextColor={colors.mutedForeground}
              keyboardType="numeric"
              value={customAmount}
              onChangeText={(val) => {
                setCustomAmount(val);
                if (val) setSelectedAmount("");
              }}
            />
          </View>
        </View>

        {/* Summary */}
        <View style={[styles.summary, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryKey, { color: colors.mutedForeground }]}>Type</Text>
            <Text style={[styles.summaryVal, { color: colors.text }]}>{selectedType}</Text>
          </View>
          <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryKey, { color: colors.mutedForeground }]}>Amount</Text>
            <Text style={[styles.summaryVal, { color: colors.gold, fontFamily: "Inter_700Bold" }]}>
              {displayAmount}
            </Text>
          </View>
        </View>

        {/* Donate Button */}
        <View style={styles.btnWrap}>
          <Pressable
            style={[styles.donateBtn, { backgroundColor: colors.gold }]}
            onPress={handleDonate}
          >
            <Feather name="heart" size={20} color="#fff" />
            <Text style={styles.donateBtnText}>Give {displayAmount}</Text>
          </Pressable>
          <Text style={[styles.secureText, { color: colors.mutedForeground }]}>
            <Feather name="lock" size={12} /> Secure & Encrypted
          </Text>
        </View>

        {/* Impact */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>YOUR GIVING MAKES AN IMPACT</Text>
          {[
            { icon: "globe", text: "Funds global outreach missions and community programs" },
            { icon: "users", text: "Supports youth empowerment and mentorship initiatives" },
            { icon: "tv", text: "Keeps LCCI TV and Radio broadcasting 24/7" },
            { icon: "book-open", text: "Resources for Bibles, study materials, and teaching" },
          ].map((item, i) => (
            <View key={i} style={styles.impactRow}>
              <View style={[styles.impactIcon, { backgroundColor: colors.navy + "15" }]}>
                <Feather name={item.icon as any} size={16} color={colors.gold} />
              </View>
              <Text style={[styles.impactText, { color: colors.text }]}>{item.text}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  backBtn: { width: 40, height: 40, justifyContent: "center", alignItems: "center" },
  headerTitle: { fontSize: 20, color: "#fff", fontFamily: "Inter_700Bold" },
  giveBanner: {
    alignItems: "center",
    padding: 28,
    gap: 10,
  },
  giveTitleText: { color: "#fff", fontSize: 22, fontFamily: "Inter_700Bold" },
  giveScripture: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 280,
    fontStyle: "italic",
  },
  giveRef: { color: "#C9A84C", fontSize: 12, fontFamily: "Inter_600SemiBold" },
  section: { paddingHorizontal: 16, marginTop: 24 },
  sectionLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, marginBottom: 12 },
  typeScroll: { marginLeft: -4 },
  typeCard: {
    width: 130,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    marginRight: 10,
    gap: 6,
  },
  typeLabel: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  typeDesc: { fontSize: 11, fontFamily: "Inter_400Regular" },
  amountGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 14 },
  amountBtn: {
    width: "30%",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  amountText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  customInput: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 4,
  },
  currencySign: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  customInputText: { flex: 1, fontSize: 16, fontFamily: "Inter_600SemiBold" },
  summary: {
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 4 },
  summaryKey: { fontSize: 14, fontFamily: "Inter_400Regular" },
  summaryVal: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  summaryDivider: { height: 1, marginVertical: 8 },
  btnWrap: { marginHorizontal: 16, marginTop: 20, alignItems: "center", gap: 10 },
  donateBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    width: "100%",
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: "#C9A84C",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  donateBtnText: { color: "#fff", fontSize: 17, fontFamily: "Inter_700Bold" },
  secureText: { fontSize: 12, fontFamily: "Inter_400Regular" },
  impactRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  impactIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: "center", alignItems: "center" },
  impactText: { flex: 1, fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 19 },
});
