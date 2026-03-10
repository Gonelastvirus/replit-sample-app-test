import React, { useState, useMemo } from "react";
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
  Modal,
  useWindowDimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useProperties } from "@/context/PropertyContext";
import { useLanguage } from "@/context/LanguageContext";
import { PropertyCard } from "@/components/PropertyCard";
import { NEPAL_DISTRICTS, PropertyType, ListingType } from "@/shared/types";

export default function SearchScreen() {
  const { width } = useWindowDimensions();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { properties } = useProperties();
  const { t } = useLanguage();

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const [searchText, setSearchText] = useState("");
  const [listingType, setListingType] = useState<ListingType | "all">("all");
  const [propertyType, setPropertyType] = useState<PropertyType | "all">("all");
  const [selectedDistrict, setSelectedDistrict] = useState("all");
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<"newest" | "price_asc" | "price_desc" | "views">("newest");

  const CARD_GAP = 12;
  const H_PADDING = 16;
  const cardWidth = (width - H_PADDING * 2 - CARD_GAP) / 2;

  const propertyTypes: Array<{ key: PropertyType | "all"; label: string }> = [
    { key: "all", label: "All" },
    { key: "house", label: t.house },
    { key: "land", label: t.land },
    { key: "apartment", label: t.apartment },
    { key: "commercial", label: t.commercial },
  ];

  const listingTypes = [
    { key: "all" as const, label: "All" },
    { key: "sale" as const, label: t.forSale },
    { key: "rent" as const, label: t.forRent },
  ];

  const sortOptions = [
    { key: "newest" as const, label: "Newest" },
    { key: "price_asc" as const, label: "Price ↑" },
    { key: "price_desc" as const, label: "Price ↓" },
    { key: "views" as const, label: "Popular" },
  ];

  const filtered = useMemo(() => {
    let result = properties.filter((p) => {
      if (listingType !== "all" && p.listingType !== listingType) return false;
      if (propertyType !== "all" && p.type !== propertyType) return false;
      if (selectedDistrict !== "all" && p.locationDistrict !== selectedDistrict) return false;
      if (searchText) {
        const q = searchText.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.locationDistrict.toLowerCase().includes(q) ||
          p.locationCity.toLowerCase().includes(q) ||
          (p.locationTole?.toLowerCase().includes(q) ?? false) ||
          p.description.toLowerCase().includes(q)
        );
      }
      return true;
    });

    if (sortBy === "newest") result = [...result].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    else if (sortBy === "price_asc") result = [...result].sort((a, b) => a.price - b.price);
    else if (sortBy === "price_desc") result = [...result].sort((a, b) => b.price - a.price);
    else if (sortBy === "views") result = [...result].sort((a, b) => b.views - a.views);

    return result;
  }, [properties, searchText, listingType, propertyType, selectedDistrict, sortBy]);

  const hasActiveFilters = listingType !== "all" || propertyType !== "all" || selectedDistrict !== "all";

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>

      {/* ── Top header: search bar + filter button ── */}
      <View
        style={[
          styles.header,
          { backgroundColor: C.surface, paddingTop: topInset + 12, borderBottomColor: C.border },
        ]}
      >
        <Text style={[styles.pageTitle, { color: C.text }]}>Search</Text>

        <View style={styles.searchRow}>
          {/* Search input */}
          <View
            style={[
              styles.searchBox,
              { backgroundColor: C.surfaceSecondary, borderColor: C.border },
            ]}
          >
            <Ionicons name="search" size={18} color={C.textMuted} />
            <TextInput
              value={searchText}
              onChangeText={setSearchText}
              placeholder={t.searchPlaceholder}
              placeholderTextColor={C.textMuted}
              style={[styles.searchInput, { color: C.text }]}
              autoCapitalize="none"
              returnKeyType="search"
            />
            {searchText.length > 0 && (
              <Pressable onPress={() => setSearchText("")} hitSlop={8}>
                <Ionicons name="close-circle" size={18} color={C.textMuted} />
              </Pressable>
            )}
          </View>

          {/* Filter button */}
          <Pressable
            onPress={() => setShowFilters(true)}
            style={[
              styles.filterBtn,
              { backgroundColor: hasActiveFilters ? C.primary : C.surfaceSecondary },
            ]}
          >
            <Ionicons
              name="options-outline"
              size={20}
              color={hasActiveFilters ? "#fff" : C.text}
            />
            {hasActiveFilters && <View style={styles.filterDot} />}
          </Pressable>
        </View>

        {/* ── Listing-type pills ── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.pillRow}
        >
          {listingTypes.map((lt) => (
            <Pressable
              key={lt.key}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setListingType(lt.key);
              }}
              style={[
                styles.pill,
                { borderColor: C.border },
                listingType === lt.key && { backgroundColor: C.primary, borderColor: C.primary },
              ]}
            >
              <Text
                style={[
                  styles.pillText,
                  { color: listingType === lt.key ? "#fff" : C.text },
                ]}
              >
                {lt.label}
              </Text>
            </Pressable>
          ))}

          {/* Thin separator */}
          <View style={[styles.pillSep, { backgroundColor: C.border }]} />

          {/* Property-type pills */}
          {propertyTypes.map((pt) => (
            <Pressable
              key={pt.key}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setPropertyType(pt.key);
              }}
              style={[
                styles.pill,
                { borderColor: C.border },
                propertyType === pt.key && {
                  backgroundColor: C.primaryLight,
                  borderColor: C.primaryLight,
                },
              ]}
            >
              <Text
                style={[
                  styles.pillText,
                  { color: propertyType === pt.key ? "#fff" : C.text },
                ]}
              >
                {pt.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* ── Results toolbar: count + sort ── */}
      <View style={[styles.toolbar, { backgroundColor: C.background }]}>
        <Text style={[styles.resultsCount, { color: C.textSecondary }]}>
          {filtered.length} {filtered.length === 1 ? "property" : "properties"}
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sortRow}
        >
          {sortOptions.map((s) => (
            <Pressable
              key={s.key}
              onPress={() => setSortBy(s.key)}
              style={[
                styles.sortChip,
                {
                  backgroundColor:
                    sortBy === s.key ? C.primary : C.surfaceSecondary,
                },
              ]}
            >
              <Text
                style={[
                  styles.sortChipText,
                  { color: sortBy === s.key ? "#fff" : C.textSecondary },
                ]}
              >
                {s.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* ── Results grid ── */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={{ gap: CARD_GAP }}
        contentContainerStyle={{
          paddingHorizontal: H_PADDING,
          gap: CARD_GAP,
          paddingBottom: bottomInset + 100,
          paddingTop: 8,
        }}
        showsVerticalScrollIndicator={false}
        scrollEnabled={filtered.length > 0}
        ListEmptyComponent={
          <View style={[styles.empty, { backgroundColor: C.surfaceSecondary }]}>
            <Ionicons name="search-outline" size={48} color={C.textMuted} />
            <Text style={[styles.emptyTitle, { color: C.text }]}>{t.noResults}</Text>
            <Text style={[styles.emptyDesc, { color: C.textSecondary }]}>
              {t.noResultsDesc}
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <PropertyCard property={item} style={{ width: cardWidth }} />
        )}
      />

      {/* ── Filter bottom sheet ── */}
      <Modal visible={showFilters} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View
            style={[styles.filterSheet, { backgroundColor: C.surface }]}
          >
            {/* Sheet header */}
            <View
              style={[
                styles.sheetHeader,
                { borderBottomColor: C.border },
              ]}
            >
              <Text style={[styles.sheetTitle, { color: C.text }]}>
                Filters
              </Text>
              <Pressable
                onPress={() => setShowFilters(false)}
                hitSlop={12}
              >
                <Ionicons name="close" size={24} color={C.text} />
              </Pressable>
            </View>

            <ScrollView
              contentContainerStyle={styles.sheetBody}
              keyboardShouldPersistTaps="handled"
            >
              {/* Listing type */}
              <View>
                <Text style={[styles.filterSectionLabel, { color: C.textSecondary }]}>
                  LISTING TYPE
                </Text>
                <View style={styles.filterChipWrap}>
                  {listingTypes.map((lt) => (
                    <Pressable
                      key={lt.key}
                      onPress={() => setListingType(lt.key)}
                      style={[
                        styles.filterChip,
                        { borderColor: C.border, backgroundColor: C.surfaceSecondary },
                        listingType === lt.key && {
                          backgroundColor: C.primary,
                          borderColor: C.primary,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          { color: listingType === lt.key ? "#fff" : C.text },
                        ]}
                      >
                        {lt.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Property type */}
              <View>
                <Text style={[styles.filterSectionLabel, { color: C.textSecondary }]}>
                  PROPERTY TYPE
                </Text>
                <View style={styles.filterChipWrap}>
                  {propertyTypes.map((pt) => (
                    <Pressable
                      key={pt.key}
                      onPress={() => setPropertyType(pt.key)}
                      style={[
                        styles.filterChip,
                        { borderColor: C.border, backgroundColor: C.surfaceSecondary },
                        propertyType === pt.key && {
                          backgroundColor: C.primaryLight,
                          borderColor: C.primaryLight,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          { color: propertyType === pt.key ? "#fff" : C.text },
                        ]}
                      >
                        {pt.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* District */}
              <View>
                <Text style={[styles.filterSectionLabel, { color: C.textSecondary }]}>
                  DISTRICT
                </Text>
                <View style={styles.filterChipWrap}>
                  <Pressable
                    onPress={() => setSelectedDistrict("all")}
                    style={[
                      styles.filterChip,
                      { borderColor: C.border, backgroundColor: C.surfaceSecondary },
                      selectedDistrict === "all" && {
                        backgroundColor: C.primary,
                        borderColor: C.primary,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        { color: selectedDistrict === "all" ? "#fff" : C.text },
                      ]}
                    >
                      All Districts
                    </Text>
                  </Pressable>
                  {NEPAL_DISTRICTS.map((d) => (
                    <Pressable
                      key={d}
                      onPress={() =>
                        setSelectedDistrict(selectedDistrict === d ? "all" : d)
                      }
                      style={[
                        styles.filterChip,
                        { borderColor: C.border, backgroundColor: C.surfaceSecondary },
                        selectedDistrict === d && {
                          backgroundColor: C.primary,
                          borderColor: C.primary,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterChipText,
                          { color: selectedDistrict === d ? "#fff" : C.text },
                        ]}
                      >
                        {d}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Reset */}
              <Pressable
                onPress={() => {
                  setListingType("all");
                  setPropertyType("all");
                  setSelectedDistrict("all");
                  setSortBy("newest");
                }}
                style={[styles.resetBtn, { borderColor: C.accent }]}
              >
                <Text style={[styles.resetBtnText, { color: C.accent }]}>
                  Reset All Filters
                </Text>
              </Pressable>
            </ScrollView>

            <View
              style={[
                styles.sheetFooter,
                {
                  borderTopColor: C.border,
                  paddingBottom: insets.bottom + 16,
                },
              ]}
            >
              <Pressable
                onPress={() => setShowFilters(false)}
                style={[styles.applyBtn, { backgroundColor: C.primary }]}
              >
                <Text style={styles.applyBtnText}>
                  Show {filtered.length} Results
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  /* Header */
  header: {
    paddingHorizontal: 16,
    paddingBottom: 0,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  pageTitle: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    marginBottom: 10,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
    minWidth: 0,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    minWidth: 0,
  },
  filterBtn: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  filterDot: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#E53E3E",
  },

  /* Listing/property type pills */
  pillRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingBottom: 12,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  pillText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  pillSep: {
    width: 1,
    height: 20,
    marginHorizontal: 4,
  },

  /* Results toolbar */
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 16,
    paddingVertical: 8,
    gap: 10,
  },
  resultsCount: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    flexShrink: 0,
  },
  sortRow: {
    flexDirection: "row",
    gap: 6,
    paddingRight: 16,
  },
  sortChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
  },
  sortChipText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },

  /* Empty */
  empty: {
    margin: 16,
    padding: 40,
    borderRadius: 16,
    alignItems: "center",
    gap: 10,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  emptyDesc: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },

  /* Filter bottom sheet */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  filterSheet: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    maxHeight: "90%",
  },
  sheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sheetTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  sheetBody: {
    padding: 20,
    gap: 22,
  },
  filterSectionLabel: {
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  filterChipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  resetBtn: {
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
    marginTop: 4,
  },
  resetBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  sheetFooter: {
    padding: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  applyBtn: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  applyBtnText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
