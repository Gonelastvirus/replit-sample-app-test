import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Linking,
  useColorScheme,
  Platform,
  Dimensions,
  FlatList,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useProperties } from "@/context/PropertyContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatNPR, formatDhur } from "@/shared/types";

const { width } = Dimensions.get("window");

export default function PropertyDetailScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getProperty, toggleFavorite, isFavorite, incrementViews } = useProperties();
  const { t } = useLanguage();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const property = getProperty(id);
  const fav = property ? isFavorite(property.id) : false;

  useEffect(() => {
    if (property) {
      incrementViews(property.id);
    }
  }, [property?.id]);

  if (!property) {
    return (
      <View style={[styles.notFound, { backgroundColor: C.background }]}>
        <Ionicons name="home-outline" size={60} color={C.textMuted} />
        <Text style={[styles.notFoundText, { color: C.text }]}>Property not found</Text>
        <Pressable onPress={() => router.back()} style={[styles.backBtnAlt, { backgroundColor: C.primary }]}>
          <Text style={{ color: "#fff", fontFamily: "Inter_600SemiBold", fontSize: 16 }}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const images = property.mediaUrls.length > 0 ? property.mediaUrls : [
    "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
  ];

  const handleWhatsApp = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const phone = property.contactPhone.replace(/\D/g, "");
    const message = encodeURIComponent(`Hi, I'm interested in: "${property.title}"\n${formatNPR(property.price)}\nLocation: ${property.locationDistrict}`);
    const url = `whatsapp://send?phone=${phone}&text=${message}`;
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) {
      await Linking.openURL(url);
    } else {
      const webUrl = `https://wa.me/${phone}?text=${message}`;
      await Linking.openURL(webUrl);
    }
  };

  const handleCall = async () => {
    const url = `tel:${property.contactPhone}`;
    await Linking.openURL(url);
  };

  const handleFavorite = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(property.id);
  };

  const typeColors: Record<string, string> = {
    house: "#2D7A4A",
    land: "#D4A017",
    apartment: "#2563EB",
    commercial: "#7C3AED",
  };

  const specs = [
    property.bedrooms !== undefined && { icon: "bed-outline", label: t.beds, value: `${property.bedrooms}` },
    property.bathrooms !== undefined && { icon: "water-outline", label: t.baths, value: `${property.bathrooms}` },
    { icon: "resize-outline", label: t.area, value: formatDhur(property.area) },
    property.builtYear && { icon: "calendar-outline", label: t.builtYear, value: `${property.builtYear}` },
    { icon: "eye-outline", label: t.viewCount, value: `${property.views}` },
  ].filter(Boolean) as Array<{ icon: string; label: string; value: string }>;

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomInset + 100 }}
      >
        {/* Image Gallery */}
        <View style={styles.galleryContainer}>
          <FlatList
            ref={flatListRef}
            data={images}
            keyExtractor={(_, i) => i.toString()}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              setCurrentImageIndex(Math.round(e.nativeEvent.contentOffset.x / width));
            }}
            renderItem={({ item }) => (
              <Image source={{ uri: item }} style={{ width, height: 320 }} contentFit="cover" />
            )}
          />

          {/* Overlay Gradient */}
          <View style={styles.galleryOverlay} />

          {/* Back & Favorite Buttons */}
          <View style={[styles.galleryHeader, { paddingTop: topInset + 10 }]}>
            <Pressable
              onPress={() => router.back()}
              style={[styles.circleBtn, { backgroundColor: "rgba(0,0,0,0.5)" }]}
            >
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </Pressable>
            <Pressable
              onPress={handleFavorite}
              style={[styles.circleBtn, { backgroundColor: "rgba(0,0,0,0.5)" }]}
            >
              <Ionicons name={fav ? "heart" : "heart-outline"} size={22} color={fav ? "#E53E3E" : "#fff"} />
            </Pressable>
          </View>

          {/* Image Counter */}
          {images.length > 1 && (
            <View style={styles.imageCounter}>
              <Text style={styles.imageCounterText}>{currentImageIndex + 1}/{images.length}</Text>
            </View>
          )}

          {/* Dot indicators */}
          {images.length > 1 && (
            <View style={styles.dotRow}>
              {images.map((_, i) => (
                <View
                  key={i}
                  style={[styles.dot, { backgroundColor: i === currentImageIndex ? "#fff" : "rgba(255,255,255,0.5)" }]}
                />
              ))}
            </View>
          )}

          {/* Badges */}
          <View style={styles.galleryBadges}>
            <View style={[styles.galleryBadge, { backgroundColor: typeColors[property.type] || C.primary }]}>
              <Text style={styles.galleryBadgeText}>{property.type.charAt(0).toUpperCase() + property.type.slice(1)}</Text>
            </View>
            <View style={[styles.galleryBadge, { backgroundColor: property.listingType === "sale" ? C.accent : C.gold }]}>
              <Text style={styles.galleryBadgeText}>{property.listingType === "sale" ? t.forSale : t.forRent}</Text>
            </View>
          </View>
        </View>

        {/* Content */}
        <View style={[styles.content, { backgroundColor: C.background }]}>
          {/* Price & Title */}
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: C.primary }]}>
              {formatNPR(property.price)}
              {property.listingType === "rent" && (
                <Text style={[styles.perMonth, { color: C.textSecondary }]}>/mo</Text>
              )}
            </Text>
            <View style={[styles.viewsBadge, { backgroundColor: C.surfaceSecondary }]}>
              <Ionicons name="eye-outline" size={14} color={C.textMuted} />
              <Text style={[styles.viewsText, { color: C.textMuted }]}>{property.views}</Text>
            </View>
          </View>

          <Text style={[styles.title, { color: C.text }]}>{property.title}</Text>

          <View style={styles.locationRow}>
            <Ionicons name="location" size={16} color={C.accent} />
            <Text style={[styles.location, { color: C.textSecondary }]}>
              {[property.locationTole, property.locationDistrict, property.province].filter(Boolean).join(", ")}
            </Text>
          </View>

          {/* Specs Row */}
          <View style={[styles.specsContainer, { backgroundColor: C.surface, borderColor: C.border }]}>
            {specs.map((spec, i) => (
              <React.Fragment key={spec.label}>
                <View style={styles.specItem}>
                  <Ionicons name={spec.icon as any} size={22} color={C.primary} />
                  <Text style={[styles.specValue, { color: C.text }]}>{spec.value}</Text>
                  <Text style={[styles.specLabel, { color: C.textMuted }]}>{spec.label}</Text>
                </View>
                {i < specs.length - 1 && <View style={[styles.specDivider, { backgroundColor: C.border }]} />}
              </React.Fragment>
            ))}
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: C.text }]}>Description</Text>
            <Text style={[styles.description, { color: C.textSecondary }]}>{property.description}</Text>
          </View>

          {/* Location Details */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: C.text }]}>{t.location}</Text>
            <View style={[styles.locationCard, { backgroundColor: C.surface, borderColor: C.border }]}>
              {[
                { label: t.district, value: property.locationDistrict },
                property.locationWard && { label: t.ward, value: `${property.locationWard}` },
                property.locationTole && { label: t.tole, value: property.locationTole },
                { label: "City", value: property.locationCity },
                { label: t.province, value: property.province },
                { label: "Country", value: property.country },
              ].filter(Boolean).map((item: any, i) => (
                <View key={i} style={[styles.locationRow2, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: C.border }]}>
                  <Text style={[styles.locationLabel, { color: C.textMuted }]}>{item.label}</Text>
                  <Text style={[styles.locationValue, { color: C.text }]}>{item.value}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Amenities */}
          {property.amenities.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: C.text }]}>{t.amenities}</Text>
              <View style={styles.amenitiesGrid}>
                {property.amenities.map((a) => (
                  <View key={a} style={[styles.amenityTag, { backgroundColor: C.primary + "14", borderColor: C.primary + "30" }]}>
                    <Ionicons name="checkmark-circle" size={14} color={C.primary} />
                    <Text style={[styles.amenityTagText, { color: C.primary }]}>{a}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Posted By */}
          <View style={[styles.postedBy, { backgroundColor: C.surface, borderColor: C.border }]}>
            <View style={[styles.avatarCircle, { backgroundColor: C.primary }]}>
              <Text style={styles.avatarText}>{property.postedBy.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.postedByLabel, { color: C.textMuted }]}>Listed by</Text>
              <Text style={[styles.postedByName, { color: C.text }]}>{property.postedBy}</Text>
            </View>
            <Pressable onPress={handleCall} style={[styles.callBtn, { backgroundColor: C.surfaceSecondary }]}>
              <Ionicons name="call-outline" size={18} color={C.primary} />
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Bottom Contact Bar */}
      <View style={[styles.bottomBar, { backgroundColor: C.surface, borderTopColor: C.border, paddingBottom: bottomInset + 12 }]}>
        <Pressable
          onPress={handleCall}
          style={[styles.callButton, { backgroundColor: C.surfaceSecondary, borderColor: C.border }]}
        >
          <Ionicons name="call-outline" size={20} color={C.primary} />
          <Text style={[styles.callButtonText, { color: C.primary }]}>Call</Text>
        </Pressable>
        <Pressable
          onPress={handleWhatsApp}
          style={[styles.whatsappButton, { backgroundColor: "#25D366" }]}
        >
          <Ionicons name="logo-whatsapp" size={22} color="#fff" />
          <Text style={styles.whatsappText}>{t.contactSeller}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  notFoundText: {
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  backBtnAlt: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 14,
  },
  galleryContainer: {
    position: "relative",
    height: 320,
  },
  galleryOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  galleryHeader: {
    position: "absolute",
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  imageCounter: {
    position: "absolute",
    top: 16,
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  imageCounterText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  dotRow: {
    position: "absolute",
    bottom: 14,
    alignSelf: "center",
    flexDirection: "row",
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  galleryBadges: {
    position: "absolute",
    bottom: 14,
    left: 16,
    flexDirection: "row",
    gap: 6,
  },
  galleryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  galleryBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  content: {
    padding: 16,
    gap: 0,
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  price: {
    fontSize: 26,
    fontFamily: "Inter_700Bold",
  },
  perMonth: {
    fontSize: 16,
    fontFamily: "Inter_400Regular",
  },
  viewsBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  viewsText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  title: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    lineHeight: 28,
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 16,
  },
  location: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    flex: 1,
  },
  specsContainer: {
    flexDirection: "row",
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
    justifyContent: "space-around",
  },
  specItem: {
    alignItems: "center",
    gap: 4,
  },
  specValue: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
  },
  specLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  specDivider: {
    width: 1,
    alignSelf: "stretch",
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    marginBottom: 10,
  },
  description: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 24,
  },
  locationCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  locationRow2: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  locationLabel: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  locationValue: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  amenitiesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  amenityTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  amenityTagText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  postedBy: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#fff",
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  postedByLabel: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  postedByName: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  callBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  bottomBar: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  callButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  callButtonText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  whatsappButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  whatsappText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
});
