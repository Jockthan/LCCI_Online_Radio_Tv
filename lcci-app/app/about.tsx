import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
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

const CORE_VALUES = [
  { icon: "book-open", title: "Word-Centered", desc: "Rooted in the truth of God's Word in every ministry." },
  { icon: "users", title: "Community", desc: "Building a family that supports and uplifts one another." },
  { icon: "globe", title: "Outreach", desc: "Reaching communities with the love and power of the Gospel." },
  { icon: "award", title: "Excellence", desc: "Pursuing the highest standard in all we do for God's glory." },
];

const LEADERSHIP = [
  { name: "Dr. Mike Okonkwo", title: "Founder & Senior Pastor" },
  { name: "Pastor Sarah Adeyemi", title: "Associate Pastor & Women's Ministry" },
  { name: "Pastor James Eze", title: "Youth & Outreach Pastor" },
];

export default function AboutScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: topPad + 8, backgroundColor: colors.navyDark }]}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.headerTitle}>About LCCI</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Banner */}
        <View style={[styles.heroBanner, { backgroundColor: colors.navy }]}>
          <Text style={styles.heroAbbr}>LCCI</Text>
          <Text style={styles.heroFull}>Life Changers Club International</Text>
          <Text style={styles.heroTag}>Transforming Lives • Impacting Nations</Text>
        </View>

        {/* Mission, Vision, Purpose */}
        {[
          {
            icon: "target",
            label: "Our Mission",
            text: "To raise a generation of believers who are transformed in spirit, soul, and body — equipped to impact their world with the love, power, and wisdom of God.",
          },
          {
            icon: "eye",
            label: "Our Vision",
            text: "To be a global community where every life is touched, healed, and empowered to fulfill their divine destiny — from our local communities to the ends of the earth.",
          },
          {
            icon: "compass",
            label: "Our Purpose",
            text: "We exist to make disciples who make disciples — championing life transformation through the Word of God, prayer, fellowship, and intentional community outreach.",
          },
        ].map((item) => (
          <View
            key={item.label}
            style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={[styles.infoIcon, { backgroundColor: colors.navy + "15" }]}>
              <Feather name={item.icon as any} size={20} color={colors.gold} />
            </View>
            <View style={styles.infoContent}>
              <Text style={[styles.infoLabel, { color: colors.gold }]}>{item.label}</Text>
              <Text style={[styles.infoText, { color: colors.text }]}>{item.text}</Text>
            </View>
          </View>
        ))}

        {/* Core Values */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>CORE VALUES</Text>
          <View style={styles.valuesGrid}>
            {CORE_VALUES.map((val) => (
              <View
                key={val.title}
                style={[styles.valueCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={[styles.valueIcon, { backgroundColor: colors.navy }]}>
                  <Feather name={val.icon as any} size={18} color={colors.gold} />
                </View>
                <Text style={[styles.valueTitle, { color: colors.text }]}>{val.title}</Text>
                <Text style={[styles.valueDesc, { color: colors.mutedForeground }]}>{val.desc}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Leadership */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>LEADERSHIP</Text>
          {LEADERSHIP.map((leader) => (
            <View
              key={leader.name}
              style={[styles.leaderCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={[styles.leaderAvatar, { backgroundColor: colors.navy }]}>
                <Feather name="user" size={22} color={colors.gold} />
              </View>
              <View>
                <Text style={[styles.leaderName, { color: colors.text }]}>{leader.name}</Text>
                <Text style={[styles.leaderTitle, { color: colors.mutedForeground }]}>{leader.title}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Contact */}
        <View style={styles.section}>
          <View style={[styles.contactCard, { backgroundColor: colors.navy }]}>
            <Text style={styles.contactTitle}>Get in Touch</Text>
            <View style={styles.contactRow}>
              <Feather name="mail" size={16} color="#C9A84C" />
              <Text style={styles.contactText}>info@lcciworld.org</Text>
            </View>
            <View style={styles.contactRow}>
              <Feather name="globe" size={16} color="#C9A84C" />
              <Text style={styles.contactText}>www.lcciworld.org</Text>
            </View>
            <View style={styles.contactRow}>
              <Feather name="phone" size={16} color="#C9A84C" />
              <Text style={styles.contactText}>+1 (555) 000-LCCI</Text>
            </View>
          </View>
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
  heroBanner: {
    alignItems: "center",
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  heroAbbr: { fontSize: 48, color: "#C9A84C", fontFamily: "Inter_700Bold", letterSpacing: 4 },
  heroFull: { color: "#fff", fontSize: 14, fontFamily: "Inter_600SemiBold", textAlign: "center", marginTop: 8 },
  heroTag: { color: "rgba(255,255,255,0.5)", fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 8, textAlign: "center" },
  infoCard: {
    flexDirection: "row",
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 14,
    alignItems: "flex-start",
  },
  infoIcon: { width: 44, height: 44, borderRadius: 22, justifyContent: "center", alignItems: "center" },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 12, fontFamily: "Inter_700Bold", letterSpacing: 0.5, marginBottom: 6 },
  infoText: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 20 },
  section: { paddingHorizontal: 16, marginTop: 28 },
  sectionLabel: { fontSize: 11, fontFamily: "Inter_600SemiBold", letterSpacing: 1.2, marginBottom: 14 },
  valuesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  valueCard: {
    width: "47%",
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  valueIcon: { width: 40, height: 40, borderRadius: 20, justifyContent: "center", alignItems: "center" },
  valueTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  valueDesc: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 17 },
  leaderCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 14,
  },
  leaderAvatar: { width: 50, height: 50, borderRadius: 25, justifyContent: "center", alignItems: "center" },
  leaderName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  leaderTitle: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  contactCard: { borderRadius: 16, padding: 20, gap: 12 },
  contactTitle: { color: "#fff", fontSize: 16, fontFamily: "Inter_600SemiBold", marginBottom: 4 },
  contactRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  contactText: { color: "rgba(255,255,255,0.7)", fontSize: 14, fontFamily: "Inter_400Regular" },
});
