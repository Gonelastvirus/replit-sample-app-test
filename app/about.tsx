import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Linking,
  useColorScheme,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useAbout } from "@/context/AboutContext";

export default function AboutScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { about } = useAbout();

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const open = (url: string) => {
    if (!url) return;
    const full = url.startsWith("http") ? url : `https://${url}`;
    Linking.openURL(full);
  };

  const socialLinks = [
    {
      key: "facebook",
      icon: "logo-facebook",
      value: about.facebook,
      color: "#1877F2",
      label: "Facebook",
    },
    {
      key: "instagram",
      icon: "logo-instagram",
      value: about.instagram,
      color: "#E1306C",
      label: "Instagram",
    },
    {
      key: "tiktok",
      icon: "logo-tiktok",
      value: about.tiktok,
      color: "#010101",
      label: "TikTok",
    },
  ].filter((s) => !!s.value);

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      {/* Header */}
      <View
        style={[
          styles.header,
          { paddingTop: topInset + 10, backgroundColor: C.surface, borderBottomColor: C.border },
        ]}
      >
        <Pressable onPress={() => router.back()} style={styles.backBtn} hitSlop={12}>
          <Ionicons name="arrow-back" size={22} color={C.text} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: C.text }]}>About Us</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomInset + 40 }}
      >
        {/* Hero image */}
        <View style={styles.heroWrap}>
          <Image
            source={{ uri: about.heroImageUrl || "https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=1200" }}
            style={styles.heroImg}
            contentFit="cover"
          />
          <View style={styles.heroOverlay} />
          <View style={styles.heroContent}>
            <Text style={styles.heroCompany}>{about.companyName}</Text>
            <Text style={styles.heroTagline}>{about.tagline}</Text>
            {about.established ? (
              <View style={styles.estBadge}>
                <Ionicons name="calendar-outline" size={13} color="#fff" />
                <Text style={styles.estText}>Est. {about.established}</Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* About description */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <View style={[styles.sectionAccent, { backgroundColor: C.primary }]} />
            <Text style={[styles.sectionTitle, { color: C.text }]}>Who We Are</Text>
          </View>
          <Text style={[styles.bodyText, { color: C.textSecondary }]}>
            {about.description}
          </Text>
        </View>

        {/* Mission */}
        {!!about.mission && (
          <View style={[styles.missionCard, { backgroundColor: C.primary + "12", borderColor: C.primary + "30" }]}>
            <View style={styles.missionIconRow}>
              <View style={[styles.missionIcon, { backgroundColor: C.primary }]}>
                <Ionicons name="flag" size={18} color="#fff" />
              </View>
              <Text style={[styles.missionLabel, { color: C.primary }]}>Our Mission</Text>
            </View>
            <Text style={[styles.missionText, { color: C.text }]}>{about.mission}</Text>
          </View>
        )}

        {/* Services */}
        {about.services.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <View style={[styles.sectionAccent, { backgroundColor: C.primary }]} />
              <Text style={[styles.sectionTitle, { color: C.text }]}>What We Offer</Text>
            </View>
            <View style={styles.servicesGrid}>
              {about.services.map((s, i) => (
                <View
                  key={i}
                  style={[styles.serviceCard, { backgroundColor: C.surface, borderColor: C.border }]}
                >
                  <View style={[styles.serviceIconWrap, { backgroundColor: C.primary + "14" }]}>
                    <Ionicons name="checkmark-circle" size={20} color={C.primary} />
                  </View>
                  <Text style={[styles.serviceText, { color: C.text }]}>{s}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Team note */}
        {!!about.teamNote && (
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <View style={[styles.sectionAccent, { backgroundColor: C.gold }]} />
              <Text style={[styles.sectionTitle, { color: C.text }]}>Our Team</Text>
            </View>
            <Text style={[styles.bodyText, { color: C.textSecondary }]}>{about.teamNote}</Text>
          </View>
        )}

        {/* Contact details */}
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <View style={[styles.sectionAccent, { backgroundColor: C.accent }]} />
            <Text style={[styles.sectionTitle, { color: C.text }]}>Contact Us</Text>
          </View>
          <View style={[styles.contactCard, { backgroundColor: C.surface, borderColor: C.border }]}>
            {[
              { icon: "mail-outline", label: "Email", value: about.email, action: () => Linking.openURL(`mailto:${about.email}`) },
              { icon: "call-outline", label: "Phone", value: about.phone, action: () => Linking.openURL(`tel:${about.phone}`) },
              { icon: "location-outline", label: "Address", value: about.address, action: undefined },
              { icon: "globe-outline", label: "Website", value: about.website, action: () => open(about.website) },
            ]
              .filter((c) => !!c.value)
              .map((c, i, arr) => (
                <Pressable
                  key={c.label}
                  onPress={c.action}
                  style={[
                    styles.contactRow,
                    i < arr.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.border },
                  ]}
                >
                  <View style={[styles.contactIconWrap, { backgroundColor: C.primary + "14" }]}>
                    <Ionicons name={c.icon as any} size={18} color={C.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.contactLabel, { color: C.textMuted }]}>{c.label}</Text>
                    <Text style={[styles.contactValue, { color: C.text }]}>{c.value}</Text>
                  </View>
                  {c.action && (
                    <Ionicons name="chevron-forward" size={16} color={C.textMuted} />
                  )}
                </Pressable>
              ))}
          </View>
        </View>

        {/* Social links */}
        {socialLinks.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionTitleRow}>
              <View style={[styles.sectionAccent, { backgroundColor: C.primaryLight }]} />
              <Text style={[styles.sectionTitle, { color: C.text }]}>Follow Us</Text>
            </View>
            <View style={styles.socialRow}>
              {socialLinks.map((s) => (
                <Pressable
                  key={s.key}
                  onPress={() => open(s.value)}
                  style={[styles.socialBtn, { backgroundColor: s.color + "18", borderColor: s.color + "40" }]}
                >
                  <Ionicons name={s.icon as any} size={22} color={s.color} />
                  <Text style={[styles.socialLabel, { color: s.color }]}>{s.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        {/* Footer note */}
        <View style={styles.footerNote}>
          <Text style={[styles.footerText, { color: C.textMuted }]}>
            © {new Date().getFullYear()} {about.companyName}. All rights reserved.
          </Text>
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
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  heroWrap: {
    height: 220,
    position: "relative",
  },
  heroImg: {
    width: "100%",
    height: "100%",
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.52)",
  },
  heroContent: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "flex-end",
    padding: 20,
    gap: 4,
  },
  heroCompany: {
    color: "#fff",
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    lineHeight: 28,
  },
  heroTagline: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  estBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    marginTop: 4,
  },
  estText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 22,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  sectionAccent: {
    width: 4,
    height: 20,
    borderRadius: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
  },
  bodyText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 24,
  },
  missionCard: {
    marginHorizontal: 16,
    marginTop: 20,
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  missionIconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  missionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  missionLabel: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  missionText: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 24,
  },
  servicesGrid: {
    gap: 10,
  },
  serviceCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  serviceIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  serviceText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    flex: 1,
  },
  contactCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  contactIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  contactLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginBottom: 1,
  },
  contactValue: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  socialRow: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
  },
  socialBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  socialLabel: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  footerNote: {
    alignItems: "center",
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  footerText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
