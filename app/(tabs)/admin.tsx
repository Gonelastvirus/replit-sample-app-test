import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  FlatList,
  useColorScheme,
  Platform,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useProperties } from "@/context/PropertyContext";
import { useLanguage } from "@/context/LanguageContext";
import { useAbout } from "@/context/AboutContext";
import { formatNPR } from "@/shared/types";

const ADMIN_PASSWORD = "nepal2025";

type AdminTab = "listings" | "about";

export default function AdminScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { properties, deleteProperty, updateProperty } = useProperties();
  const { t } = useLanguage();
  const { about, updateAbout } = useAbout();

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [activeTab, setActiveTab] = useState<AdminTab>("listings");

  const [aboutDraft, setAboutDraft] = useState({ ...about });
  const [aboutSaving, setAboutSaving] = useState(false);
  const [aboutSaved, setAboutSaved] = useState(false);
  const [servicesText, setServicesText] = useState(about.services.join("\n"));

  const totalViews = properties.reduce((sum, p) => sum + p.views, 0);

  const handleLogin = () => {
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      setPasswordError(false);
      setAboutDraft({ ...about });
      setServicesText(about.services.join("\n"));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      setPasswordError(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const handleDelete = (id: string, title: string) => {
    Alert.alert("Delete Property", `Delete "${title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteProperty(id);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        },
      },
    ]);
  };

  const handleToggleFeatured = async (id: string, current: boolean | undefined) => {
    await updateProperty(id, { isFeatured: !current });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleSaveAbout = async () => {
    setAboutSaving(true);
    const services = servicesText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    await updateAbout({ ...aboutDraft, services });
    setAboutSaving(false);
    setAboutSaved(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTimeout(() => setAboutSaved(false), 2500);
  };

  const filtered = properties.filter((p) => {
    if (!searchText) return true;
    const q = searchText.toLowerCase();
    return p.title.toLowerCase().includes(q) || p.locationDistrict.toLowerCase().includes(q);
  });

  if (!isAuthenticated) {
    return (
      <View style={[styles.loginContainer, { backgroundColor: C.background, paddingTop: topInset }]}>
        <View style={[styles.loginCard, { backgroundColor: C.surface }]}>
          <View style={[styles.loginIcon, { backgroundColor: C.primary + "18" }]}>
            <Ionicons name="shield-checkmark" size={40} color={C.primary} />
          </View>
          <Text style={[styles.loginTitle, { color: C.text }]}>{t.adminPanel}</Text>
          <Text style={[styles.loginSubtitle, { color: C.textSecondary }]}>
            Enter admin credentials to continue
          </Text>

          <View style={[styles.passwordInput, { backgroundColor: C.surfaceSecondary, borderColor: passwordError ? C.error : C.border }]}>
            <Ionicons name="lock-closed-outline" size={18} color={C.textMuted} />
            <TextInput
              value={password}
              onChangeText={(v) => { setPassword(v); setPasswordError(false); }}
              placeholder={t.enterPassword}
              placeholderTextColor={C.textMuted}
              style={[styles.passwordField, { color: C.text }]}
              secureTextEntry
              onSubmitEditing={handleLogin}
            />
          </View>
          {passwordError && (
            <Text style={[styles.errorText, { color: C.error }]}>Incorrect password. Try "nepal2025"</Text>
          )}

          <Pressable
            onPress={handleLogin}
            style={({ pressed }) => [styles.loginBtn, { backgroundColor: C.primary, opacity: pressed ? 0.85 : 1 }]}
          >
            <Text style={styles.loginBtnText}>{t.loginAdmin}</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      {/* Header */}
      <View style={[styles.header, { paddingTop: topInset + 12, backgroundColor: C.surface, borderBottomColor: C.border }]}>
        <View style={styles.headerRow}>
          <Text style={[styles.headerTitle, { color: C.text }]}>{t.adminPanel}</Text>
          <Pressable onPress={() => setIsAuthenticated(false)}>
            <Ionicons name="log-out-outline" size={22} color={C.textMuted} />
          </Pressable>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: C.primary + "18" }]}>
            <Text style={[styles.statNumber, { color: C.primary }]}>{properties.length}</Text>
            <Text style={[styles.statLabel, { color: C.textSecondary }]}>{t.totalListings}</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: C.gold + "22" }]}>
            <Text style={[styles.statNumber, { color: C.gold }]}>{totalViews}</Text>
            <Text style={[styles.statLabel, { color: C.textSecondary }]}>{t.totalViews}</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: C.accent + "18" }]}>
            <Text style={[styles.statNumber, { color: C.accent }]}>{properties.filter((p) => p.isFeatured).length}</Text>
            <Text style={[styles.statLabel, { color: C.textSecondary }]}>Featured</Text>
          </View>
        </View>

        {/* Tab switcher */}
        <View style={[styles.tabSwitcher, { backgroundColor: C.surfaceSecondary }]}>
          {([
            { id: "listings", label: "Listings", icon: "home-outline" },
            { id: "about", label: "About Page", icon: "information-circle-outline" },
          ] as const).map((tab) => (
            <Pressable
              key={tab.id}
              onPress={() => setActiveTab(tab.id)}
              style={[
                styles.tabSwitcherBtn,
                activeTab === tab.id && { backgroundColor: C.primary },
              ]}
            >
              <Ionicons
                name={tab.icon as any}
                size={15}
                color={activeTab === tab.id ? "#fff" : C.textMuted}
              />
              <Text style={[styles.tabSwitcherText, { color: activeTab === tab.id ? "#fff" : C.textMuted }]}>
                {tab.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {/* ── LISTINGS TAB ── */}
      {activeTab === "listings" && (
        <>
          <View style={[styles.searchContainer, { backgroundColor: C.surface, borderBottomColor: C.border }]}>
            <View style={[styles.searchRow, { backgroundColor: C.surfaceSecondary, borderColor: C.border }]}>
              <Ionicons name="search" size={16} color={C.textMuted} />
              <TextInput
                value={searchText}
                onChangeText={setSearchText}
                placeholder="Search listings..."
                placeholderTextColor={C.textMuted}
                style={[styles.searchInput, { color: C.text }]}
              />
            </View>
          </View>

          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: bottomInset + 100 }}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={[styles.empty, { backgroundColor: C.surfaceSecondary }]}>
                <Ionicons name="home-outline" size={40} color={C.textMuted} />
                <Text style={[styles.emptyText, { color: C.textSecondary }]}>No listings found</Text>
              </View>
            }
            renderItem={({ item }) => (
              <View style={[styles.listingRow, { backgroundColor: C.surface, borderColor: C.border }]}>
                <Image
                  source={{ uri: item.mediaUrls[0] || "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=200" }}
                  style={styles.listingImage}
                  contentFit="cover"
                />
                <View style={styles.listingInfo}>
                  <Text style={[styles.listingTitle, { color: C.text }]} numberOfLines={2}>{item.title}</Text>
                  <View style={styles.listingMeta}>
                    <Text style={[styles.listingPrice, { color: C.primary }]}>{formatNPR(item.price)}</Text>
                    <Text style={[styles.listingDistrict, { color: C.textMuted }]}>{item.locationDistrict}</Text>
                  </View>
                  <View style={styles.listingStats}>
                    <Ionicons name="eye-outline" size={12} color={C.textMuted} />
                    <Text style={[styles.listingStatText, { color: C.textMuted }]}>{item.views} views</Text>
                    <View style={[styles.typeBadge, { backgroundColor: item.listingType === "sale" ? C.accent + "22" : C.gold + "22" }]}>
                      <Text style={[styles.typeBadgeText, { color: item.listingType === "sale" ? C.accent : C.gold }]}>
                        {item.listingType === "sale" ? "Sale" : "Rent"}
                      </Text>
                    </View>
                  </View>
                </View>
                <View style={styles.listingActions}>
                  <Pressable
                    onPress={() => handleToggleFeatured(item.id, item.isFeatured)}
                    style={[styles.actionBtn, { backgroundColor: item.isFeatured ? C.gold + "22" : C.surfaceSecondary }]}
                  >
                    <Ionicons name={item.isFeatured ? "star" : "star-outline"} size={18} color={item.isFeatured ? C.gold : C.textMuted} />
                  </Pressable>
                  <Pressable
                    onPress={() => handleDelete(item.id, item.title)}
                    style={[styles.actionBtn, { backgroundColor: C.error + "18" }]}
                  >
                    <Ionicons name="trash-outline" size={18} color={C.error} />
                  </Pressable>
                </View>
              </View>
            )}
          />
        </>
      )}

      {/* ── ABOUT TAB ── */}
      {activeTab === "about" && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 16, gap: 18, paddingBottom: bottomInset + 100 }}
        >
          <View style={[styles.aboutInfoBanner, { backgroundColor: C.primary + "12", borderColor: C.primary + "30" }]}>
            <Ionicons name="information-circle" size={18} color={C.primary} />
            <Text style={[styles.aboutInfoText, { color: C.primary }]}>
              Changes here instantly update what users see on the About screen.
            </Text>
          </View>

          {/* Company identity */}
          <View style={[styles.aboutSection, { backgroundColor: C.surface, borderColor: C.border }]}>
            <Text style={[styles.aboutSectionTitle, { color: C.text }]}>Company Identity</Text>
            {[
              { label: "Company Name", key: "companyName", placeholder: "GharJaamin Real Estate" },
              { label: "Tagline", key: "tagline", placeholder: "Your Trusted Property Partner..." },
              { label: "Established Year", key: "established", placeholder: "2019" },
              { label: "Website", key: "website", placeholder: "www.yoursite.com.np" },
              { label: "Hero Image URL", key: "heroImageUrl", placeholder: "https://..." },
            ].map((field) => (
              <View key={field.key} style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: C.textMuted }]}>{field.label}</Text>
                <TextInput
                  value={(aboutDraft as any)[field.key]}
                  onChangeText={(v) => setAboutDraft((d) => ({ ...d, [field.key]: v }))}
                  placeholder={field.placeholder}
                  placeholderTextColor={C.textMuted}
                  style={[styles.fieldInput, { backgroundColor: C.surfaceSecondary, borderColor: C.border, color: C.text }]}
                />
              </View>
            ))}
          </View>

          {/* Description & Mission */}
          <View style={[styles.aboutSection, { backgroundColor: C.surface, borderColor: C.border }]}>
            <Text style={[styles.aboutSectionTitle, { color: C.text }]}>Content</Text>
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: C.textMuted }]}>About Description</Text>
              <TextInput
                value={aboutDraft.description}
                onChangeText={(v) => setAboutDraft((d) => ({ ...d, description: v }))}
                placeholder="Describe your company..."
                placeholderTextColor={C.textMuted}
                multiline
                numberOfLines={5}
                style={[styles.fieldInputMulti, { backgroundColor: C.surfaceSecondary, borderColor: C.border, color: C.text }]}
              />
            </View>
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: C.textMuted }]}>Mission Statement</Text>
              <TextInput
                value={aboutDraft.mission}
                onChangeText={(v) => setAboutDraft((d) => ({ ...d, mission: v }))}
                placeholder="Your mission..."
                placeholderTextColor={C.textMuted}
                multiline
                numberOfLines={4}
                style={[styles.fieldInputMulti, { backgroundColor: C.surfaceSecondary, borderColor: C.border, color: C.text }]}
              />
            </View>
            <View style={styles.fieldGroup}>
              <Text style={[styles.fieldLabel, { color: C.textMuted }]}>Team Note</Text>
              <TextInput
                value={aboutDraft.teamNote}
                onChangeText={(v) => setAboutDraft((d) => ({ ...d, teamNote: v }))}
                placeholder="Tell users about your team..."
                placeholderTextColor={C.textMuted}
                multiline
                numberOfLines={3}
                style={[styles.fieldInputMulti, { backgroundColor: C.surfaceSecondary, borderColor: C.border, color: C.text }]}
              />
            </View>
          </View>

          {/* Services */}
          <View style={[styles.aboutSection, { backgroundColor: C.surface, borderColor: C.border }]}>
            <Text style={[styles.aboutSectionTitle, { color: C.text }]}>Services Offered</Text>
            <Text style={[styles.fieldHint, { color: C.textMuted }]}>One service per line</Text>
            <TextInput
              value={servicesText}
              onChangeText={setServicesText}
              placeholder={"Residential Sales\nLand Listings\nProperty Rentals"}
              placeholderTextColor={C.textMuted}
              multiline
              numberOfLines={6}
              style={[styles.fieldInputMulti, { backgroundColor: C.surfaceSecondary, borderColor: C.border, color: C.text }]}
            />
          </View>

          {/* Contact */}
          <View style={[styles.aboutSection, { backgroundColor: C.surface, borderColor: C.border }]}>
            <Text style={[styles.aboutSectionTitle, { color: C.text }]}>Contact Information</Text>
            {[
              { label: "Email", key: "email", placeholder: "info@company.com.np" },
              { label: "Phone", key: "phone", placeholder: "+977 01-..." },
              { label: "Address", key: "address", placeholder: "Kathmandu, Nepal" },
            ].map((field) => (
              <View key={field.key} style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: C.textMuted }]}>{field.label}</Text>
                <TextInput
                  value={(aboutDraft as any)[field.key]}
                  onChangeText={(v) => setAboutDraft((d) => ({ ...d, [field.key]: v }))}
                  placeholder={field.placeholder}
                  placeholderTextColor={C.textMuted}
                  style={[styles.fieldInput, { backgroundColor: C.surfaceSecondary, borderColor: C.border, color: C.text }]}
                />
              </View>
            ))}
          </View>

          {/* Social Media */}
          <View style={[styles.aboutSection, { backgroundColor: C.surface, borderColor: C.border }]}>
            <Text style={[styles.aboutSectionTitle, { color: C.text }]}>Social Media</Text>
            {[
              { label: "Facebook URL", key: "facebook", placeholder: "facebook.com/yourpage" },
              { label: "Instagram Handle", key: "instagram", placeholder: "@yourhandle" },
              { label: "TikTok Handle", key: "tiktok", placeholder: "@yourhandle" },
            ].map((field) => (
              <View key={field.key} style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: C.textMuted }]}>{field.label}</Text>
                <TextInput
                  value={(aboutDraft as any)[field.key]}
                  onChangeText={(v) => setAboutDraft((d) => ({ ...d, [field.key]: v }))}
                  placeholder={field.placeholder}
                  placeholderTextColor={C.textMuted}
                  style={[styles.fieldInput, { backgroundColor: C.surfaceSecondary, borderColor: C.border, color: C.text }]}
                />
              </View>
            ))}
          </View>

          {/* Save button */}
          <Pressable
            onPress={handleSaveAbout}
            disabled={aboutSaving}
            style={({ pressed }) => [
              styles.saveBtn,
              { backgroundColor: aboutSaved ? "#2E7D32" : C.primary, opacity: pressed || aboutSaving ? 0.8 : 1 },
            ]}
          >
            <Ionicons name={aboutSaved ? "checkmark-circle" : "save-outline"} size={20} color="#fff" />
            <Text style={styles.saveBtnText}>
              {aboutSaving ? "Saving..." : aboutSaved ? "Saved!" : "Save About Page"}
            </Text>
          </Pressable>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loginContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  loginCard: {
    width: "100%",
    maxWidth: 380,
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    gap: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  loginIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  loginTitle: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  loginSubtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  passwordInput: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  passwordField: {
    flex: 1,
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
  errorText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  loginBtn: {
    width: "100%",
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 4,
  },
  loginBtnText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  headerTitle: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginTop: 2,
  },
  tabSwitcher: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 3,
    gap: 3,
  },
  tabSwitcherBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 9,
    borderRadius: 10,
  },
  tabSwitcherText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  listingRow: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    gap: 12,
    padding: 10,
  },
  listingImage: {
    width: 80,
    height: 80,
    borderRadius: 10,
  },
  listingInfo: {
    flex: 1,
    gap: 4,
    justifyContent: "center",
  },
  listingTitle: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    lineHeight: 20,
  },
  listingMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  listingPrice: {
    fontSize: 13,
    fontFamily: "Inter_700Bold",
  },
  listingDistrict: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  listingStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  listingStatText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginRight: 6,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  typeBadgeText: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
  },
  listingActions: {
    gap: 8,
    justifyContent: "center",
  },
  actionBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  empty: {
    padding: 40,
    borderRadius: 16,
    alignItems: "center",
    gap: 10,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  aboutInfoBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  aboutInfoText: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 19,
  },
  aboutSection: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 14,
  },
  aboutSectionTitle: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    marginBottom: 2,
  },
  fieldGroup: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  fieldHint: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    marginTop: -8,
  },
  fieldInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  fieldInputMulti: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlignVertical: "top",
    minHeight: 100,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 16,
    borderRadius: 14,
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
