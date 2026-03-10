import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  useColorScheme,
  Platform,
  useWindowDimensions,
} from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useProperties } from "@/context/PropertyContext";
import { useLanguage } from "@/context/LanguageContext";
import { PropertyCard } from "@/components/PropertyCard";
import { formatNPR } from "@/shared/types";
import { useAbout } from "@/context/AboutContext";

const HERO_IMAGE = "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200";

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { properties, isLoading } = useProperties();
  const { t, toggleLanguage, language } = useLanguage();
  const { about } = useAbout();
  const [listingTab, setListingTab] = useState<"sale" | "rent">("sale");
  const [searchText, setSearchText] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : 0;

  const featured = properties.filter((p) => p.isFeatured);
  const filtered = properties.filter((p) => {
    if (p.listingType !== listingTab) return false;
    if (searchText && !p.title.toLowerCase().includes(searchText.toLowerCase()) &&
      !p.locationDistrict.toLowerCase().includes(searchText.toLowerCase()) &&
      !p.locationCity.toLowerCase().includes(searchText.toLowerCase())) return false;
    if (selectedDistrict && p.locationDistrict !== selectedDistrict) return false;
    return true;
  });

  const handleSearch = () => {
    router.push({ pathname: "/(tabs)/search", params: { q: searchText } });
  };

  const quickDistricts = ["Kathmandu", "Lalitpur", "Pokhara", "Chitwan", "Bhaktapur"];

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: C.background }]}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: bottomInset + 100 }}
    >
      {/* Hero Section */}
      <View style={[styles.hero, { paddingTop: topInset + 8 }]}>
        <Image
          source={{ uri: HERO_IMAGE }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
        <View style={styles.heroOverlay} />

        {/* Header row */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.appName}>{about.companyName || "GharJaamin"}</Text>
            <Text style={styles.appSubtitle}>घरजमिन</Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable onPress={() => router.push("/about")} style={styles.iconBtn} hitSlop={8}>
              <Ionicons name="information-circle-outline" size={24} color="#fff" />
            </Pressable>
            <Pressable onPress={toggleLanguage} style={styles.langBtn}>
              <Text style={styles.langBtnText}>{language === "en" ? "नेपाली" : "EN"}</Text>
            </Pressable>
          </View>
        </View>

        {/* Hero text */}
        <View style={styles.heroText}>
          <Text style={styles.heroTitle}>{t.heroTitle}</Text>
          <Text style={styles.heroSubtitle}>{t.heroSubtitle}</Text>
        </View>

        {/* Sale/Rent Tabs */}
        <View style={styles.tabRow}>
          {(["sale", "rent"] as const).map((tab) => (
            <Pressable
              key={tab}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setListingTab(tab);
              }}
              style={[styles.tabBtn, listingTab === tab && styles.tabBtnActive]}
            >
              <Text style={[styles.tabBtnText, listingTab === tab && styles.tabBtnTextActive]}>
                {tab === "sale" ? t.forSale : t.forRent}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Search Bar */}
        <Pressable onPress={handleSearch} style={styles.searchBar}>
          <Ionicons name="search" size={18} color="#999" />
          <Text style={styles.searchPlaceholder}>{t.searchPlaceholder}</Text>
          <View style={styles.searchBtn}>
            <Ionicons name="options-outline" size={18} color="#fff" />
          </View>
        </Pressable>
      </View>

      {/* District Quick Filters */}
      <View style={styles.section}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.districtScroll}>
          {quickDistricts.map((d) => (
            <Pressable
              key={d}
              onPress={() => setSelectedDistrict(selectedDistrict === d ? "" : d)}
              style={[styles.districtChip, { borderColor: C.border, backgroundColor: selectedDistrict === d ? C.primary : C.surface }]}
            >
              <Text style={[styles.districtChipText, { color: selectedDistrict === d ? "#fff" : C.text }]}>{d}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Featured */}
      {featured.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: C.text }]}>{t.featured}</Text>
            <Pressable onPress={() => router.push("/(tabs)/search")}>
              <Text style={[styles.seeAll, { color: C.primary }]}>See All</Text>
            </Pressable>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: 16 }}>
            {featured.map((p) => (
              <PropertyCard key={p.id} property={p} compact style={{ width: width * 0.65 }} />
            ))}
          </ScrollView>
        </View>
      )}

      {/* Listings */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: C.text }]}>
            {listingTab === "sale" ? t.forSale : t.forRent}
            <Text style={[styles.countText, { color: C.textMuted }]}> ({filtered.length})</Text>
          </Text>
        </View>
        {filtered.length === 0 ? (
          <View style={[styles.empty, { backgroundColor: C.surfaceSecondary }]}>
            <Ionicons name="home-outline" size={40} color={C.textMuted} />
            <Text style={[styles.emptyText, { color: C.textSecondary }]}>{t.noResults}</Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {filtered.map((p) => (
              <PropertyCard key={p.id} property={p} style={{ width: (width - 48) / 2 }} />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  hero: {
    height: 420,
    paddingHorizontal: 16,
    paddingBottom: 20,
    justifyContent: "space-between",
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  appName: {
    color: "#fff",
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  appSubtitle: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  langBtn: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  langBtnText: {
    color: "#fff",
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  heroText: {
    gap: 6,
  },
  heroTitle: {
    color: "#fff",
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    lineHeight: 36,
  },
  heroSubtitle: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  tabRow: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.15)",
    borderRadius: 12,
    padding: 3,
    gap: 3,
    alignSelf: "flex-start",
  },
  tabBtn: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 10,
  },
  tabBtnActive: {
    backgroundColor: "#fff",
  },
  tabBtnText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  tabBtnTextActive: {
    color: "#1B4D2E",
    fontFamily: "Inter_600SemiBold",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
  },
  searchPlaceholder: {
    flex: 1,
    color: "#999",
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  searchBtn: {
    backgroundColor: "#1B4D2E",
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  countText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  seeAll: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  districtScroll: {
    gap: 8,
    paddingRight: 8,
  },
  districtChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  districtChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    borderRadius: 16,
    gap: 10,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
});
