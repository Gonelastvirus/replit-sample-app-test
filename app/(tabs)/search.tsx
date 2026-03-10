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
  Dimensions,
  Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useProperties } from "@/context/PropertyContext";
import { useLanguage } from "@/context/LanguageContext";
import { PropertyCard } from "@/components/PropertyCard";
import { NEPAL_DISTRICTS, PropertyType, ListingType, formatNPR } from "@/shared/types";

const { width } = Dimensions.get("window");

export default function SearchScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { properties } = useProperties();
  const { t } = useLanguage();

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : 0;

  const [searchText, setSearchText] = useState("");
  const [listingType, setListingType] = useState<ListingType | "all">("all");
  const [propertyType, setPropertyType] = useState<PropertyType | "all">("all");
  const [selectedDistrict, setSelectedDistrict] = useState("all");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(100000000);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<"newest" | "price_asc" | "price_desc" | "views">("newest");

  const propertyTypes: Array<{ key: PropertyType | "all"; label: string }> = [
    { key: "all", label: "All" },
    { key: "house", label: t.house },
    { key: "land", label: t.land },
    { key: "apartment", label: t.apartment },
    { key: "commercial", label: t.commercial },
  ];

  const filtered = useMemo(() => {
    let result = properties.filter((p) => {
      if (listingType !== "all" && p.listingType !== listingType) return false;
      if (propertyType !== "all" && p.type !== propertyType) return false;
      if (selectedDistrict !== "all" && p.locationDistrict !== selectedDistrict) return false;
      if (p.price < minPrice || p.price > maxPrice) return false;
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

    if (sortBy === "newest") result = result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    else if (sortBy === "price_asc") result = result.sort((a, b) => a.price - b.price);
    else if (sortBy === "price_desc") result = result.sort((a, b) => b.price - a.price);
    else if (sortBy === "views") result = result.sort((a, b) => b.views - a.views);

    return result;
  }, [properties, searchText, listingType, propertyType, selectedDistrict, minPrice, maxPrice, sortBy]);

  const hasActiveFilters = listingType !== "all" || propertyType !== "all" || selectedDistrict !== "all";

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      {/* Search Header */}
      <View style={[styles.header, { backgroundColor: C.surface, paddingTop: topInset + 12, borderBottomColor: C.border }]}>
        <View style={[styles.searchRow, { backgroundColor: C.surfaceSecondary, borderColor: C.border }]}>
          <Ionicons name="search" size={18} color={C.textMuted} />
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder={t.searchPlaceholder}
            placeholderTextColor={C.textMuted}
            style={[styles.searchInput, { color: C.text }]}
            autoCapitalize="none"
          />
          {searchText.length > 0 && (
            <Pressable onPress={() => setSearchText("")}>
              <Ionicons name="close-circle" size={18} color={C.textMuted} />
            </Pressable>
          )}
        </View>
        <Pressable
          onPress={() => setShowFilters(true)}
          style={[styles.filterBtn, { backgroundColor: hasActiveFilters ? C.primary : C.surfaceSecondary }]}
        >
          <Ionicons name="options" size={18} color={hasActiveFilters ? "#fff" : C.text} />
          {hasActiveFilters && <View style={styles.filterDot} />}
        </Pressable>
      </View>

      {/* Type Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[styles.typeTabs, { backgroundColor: C.surface }]}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8, paddingVertical: 10 }}
      >
        {(["all", "sale", "rent"] as const).map((type) => (
          <Pressable
            key={type}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setListingType(type);
            }}
            style={[styles.typeChip, { borderColor: C.border }, listingType === type && { backgroundColor: C.primary, borderColor: C.primary }]}
          >
            <Text style={[styles.typeChipText, { color: listingType === type ? "#fff" : C.text }]}>
              {type === "all" ? "All" : type === "sale" ? t.forSale : t.forRent}
            </Text>
          </Pressable>
        ))}
        <View style={[styles.divider, { backgroundColor: C.border }]} />
        {propertyTypes.slice(1).map((pt) => (
          <Pressable
            key={pt.key}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setPropertyType(pt.key);
            }}
            style={[styles.typeChip, { borderColor: C.border }, propertyType === pt.key && { backgroundColor: C.primaryLight, borderColor: C.primaryLight }]}
          >
            <Text style={[styles.typeChipText, { color: propertyType === pt.key ? "#fff" : C.text }]}>
              {pt.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Results Header */}
      <View style={[styles.resultsHeader, { backgroundColor: C.background }]}>
        <Text style={[styles.resultsCount, { color: C.textSecondary }]}>
          {filtered.length} {filtered.length === 1 ? "property" : "properties"} found
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {([
            { key: "newest", label: "Newest" },
            { key: "price_asc", label: "Price ↑" },
            { key: "price_desc", label: "Price ↓" },
            { key: "views", label: "Popular" },
          ] as const).map((s) => (
            <Pressable
              key={s.key}
              onPress={() => setSortBy(s.key)}
              style={[styles.sortChip, { backgroundColor: sortBy === s.key ? C.primary : C.surfaceSecondary }]}
            >
              <Text style={[styles.sortChipText, { color: sortBy === s.key ? "#fff" : C.textSecondary }]}>
                {s.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {/* Results */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 12, paddingBottom: bottomInset + 100 }}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!!filtered.length}
        ListEmptyComponent={
          <View style={[styles.empty, { backgroundColor: C.surfaceSecondary }]}>
            <Ionicons name="search-outline" size={48} color={C.textMuted} />
            <Text style={[styles.emptyTitle, { color: C.text }]}>{t.noResults}</Text>
            <Text style={[styles.emptyDesc, { color: C.textSecondary }]}>{t.noResultsDesc}</Text>
          </View>
        }
        renderItem={({ item }) => (
          <PropertyCard property={item} style={{ width: (width - 44) / 2 }} />
        )}
      />

      {/* Filter Modal */}
      <Modal visible={showFilters} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.filterSheet, { backgroundColor: C.surface }]}>
            <View style={[styles.filterSheetHeader, { borderBottomColor: C.border }]}>
              <Text style={[styles.filterTitle, { color: C.text }]}>Filters</Text>
              <Pressable onPress={() => setShowFilters(false)}>
                <Ionicons name="close" size={24} color={C.text} />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
              {/* District */}
              <View>
                <Text style={[styles.filterLabel, { color: C.text }]}>{t.district}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginTop: 8 }}>
                  <Pressable
                    onPress={() => setSelectedDistrict("all")}
                    style={[styles.filterChip, { borderColor: C.border, backgroundColor: selectedDistrict === "all" ? C.primary : C.surfaceSecondary }]}
                  >
                    <Text style={[styles.filterChipText, { color: selectedDistrict === "all" ? "#fff" : C.text }]}>All</Text>
                  </Pressable>
                  {NEPAL_DISTRICTS.slice(0, 15).map((d) => (
                    <Pressable
                      key={d}
                      onPress={() => setSelectedDistrict(selectedDistrict === d ? "all" : d)}
                      style={[styles.filterChip, { borderColor: C.border, backgroundColor: selectedDistrict === d ? C.primary : C.surfaceSecondary }]}
                    >
                      <Text style={[styles.filterChipText, { color: selectedDistrict === d ? "#fff" : C.text }]}>{d}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              {/* Reset */}
              <Pressable
                onPress={() => {
                  setListingType("all");
                  setPropertyType("all");
                  setSelectedDistrict("all");
                  setMinPrice(0);
                  setMaxPrice(100000000);
                }}
                style={[styles.resetBtn, { borderColor: C.accent }]}
              >
                <Text style={[styles.resetBtnText, { color: C.accent }]}>Reset Filters</Text>
              </Pressable>
            </ScrollView>

            <View style={[styles.filterFooter, { borderTopColor: C.border, paddingBottom: insets.bottom + 16 }]}>
              <Pressable
                onPress={() => setShowFilters(false)}
                style={[styles.applyBtn, { backgroundColor: C.primary }]}
              >
                <Text style={styles.applyBtnText}>Show {filtered.length} Results</Text>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  searchRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  filterBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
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
  typeTabs: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  typeChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  typeChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  divider: {
    width: 1,
    height: "100%",
    marginVertical: 4,
  },
  resultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  resultsCount: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  sortChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  sortChipText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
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
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  filterSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: "85%",
  },
  filterSheetHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  filterTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  filterLabel: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 4,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  resetBtn: {
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
  },
  resetBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  filterFooter: {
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
