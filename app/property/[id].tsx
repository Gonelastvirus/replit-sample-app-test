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
  FlatList,
  useWindowDimensions,
} from "react-native";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useProperties } from "@/context/PropertyContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatNPR, formatDhur } from "@/shared/types";

const THUMB_SIZE = 68;
const THUMB_GAP = 8;

export default function PropertyDetailScreen() {
  const { width } = useWindowDimensions();
  const GALLERY_HEIGHT = Math.min(Math.round(width * 0.65), 300);

  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getProperty, toggleFavorite, isFavorite, incrementViews } = useProperties();
  const { t } = useLanguage();

  const [currentIndex, setCurrentIndex] = useState(0);
  const mainListRef = useRef<FlatList>(null);
  const thumbListRef = useRef<FlatList>(null);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const property = getProperty(id);
  const fav = property ? isFavorite(property.id) : false;

  useEffect(() => {
    if (property) incrementViews(property.id);
  }, [property?.id]);

  if (!property) {
    return (
      <View style={[styles.notFound, { backgroundColor: C.background }]}>
        <Ionicons name="home-outline" size={60} color={C.textMuted} />
        <Text style={[styles.notFoundText, { color: C.text }]}>Property not found</Text>
        <Pressable
          onPress={() => router.back()}
          style={[styles.backBtnAlt, { backgroundColor: C.primary }]}
        >
          <Text style={styles.backBtnAltText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const images =
    property.mediaUrls.length > 0
      ? property.mediaUrls
      : ["https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800"];

  const scrollToIndex = (index: number) => {
    setCurrentIndex(index);
    mainListRef.current?.scrollToIndex({ index, animated: true });
    thumbListRef.current?.scrollToIndex({
      index,
      animated: true,
      viewPosition: 0.5,
    });
  };

  const handleWhatsApp = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const phone = property.contactPhone.replace(/\D/g, "");
    const message = encodeURIComponent(
      `Hi, I'm interested in: "${property.title}"\n${formatNPR(property.price)}\nLocation: ${property.locationDistrict}`
    );
    const url = `whatsapp://send?phone=${phone}&text=${message}`;
    const canOpen = await Linking.canOpenURL(url);
    if (canOpen) {
      await Linking.openURL(url);
    } else {
      await Linking.openURL(`https://wa.me/${phone}?text=${message}`);
    }
  };

  const handleCall = async () => {
    await Linking.openURL(`tel:${property.contactPhone}`);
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
    property.bedrooms !== undefined && {
      icon: "bed-outline",
      label: t.beds,
      value: `${property.bedrooms}`,
    },
    property.bathrooms !== undefined && {
      icon: "water-outline",
      label: t.baths,
      value: `${property.bathrooms}`,
    },
    {
      icon: "resize-outline",
      label: t.area,
      value: formatDhur(property.area),
    },
    property.builtYear && {
      icon: "calendar-outline",
      label: t.builtYear,
      value: `${property.builtYear}`,
    },
    {
      icon: "eye-outline",
      label: "Views",
      value: `${property.views}`,
    },
  ].filter(Boolean) as Array<{ icon: string; label: string; value: string }>;

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: bottomInset + 100 }}
      >
        {/* ── Main image carousel ── */}
        <View style={[styles.galleryWrap, { height: GALLERY_HEIGHT }]}>
          <FlatList
            ref={mainListRef}
            data={images}
            keyExtractor={(_, i) => `img-${i}`}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            bounces={false}
            getItemLayout={(_, index) => ({
              length: width,
              offset: width * index,
              index,
            })}
            onMomentumScrollEnd={(e) => {
              const index = Math.round(
                e.nativeEvent.contentOffset.x / width
              );
              setCurrentIndex(index);
              thumbListRef.current?.scrollToIndex({
                index,
                animated: true,
                viewPosition: 0.5,
              });
            }}
            renderItem={({ item }) => (
              <Image
                source={{ uri: item }}
                style={{ width, height: GALLERY_HEIGHT }}
                contentFit="cover"
              />
            )}
          />

          {/* Top gradient overlay */}
          <View
            style={[
              styles.galleryTopOverlay,
              { paddingTop: topInset + 10 },
            ]}
          >
            {/* Back & heart buttons */}
            <Pressable
              onPress={() => router.back()}
              style={styles.circleBtn}
            >
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </Pressable>

            <View style={styles.headerRight}>
              {/* Image counter pill */}
              {images.length > 1 && (
                <View style={styles.counterPill}>
                  <Ionicons name="images-outline" size={12} color="#fff" />
                  <Text style={styles.counterText}>
                    {currentIndex + 1} / {images.length}
                  </Text>
                </View>
              )}
              <Pressable onPress={handleFavorite} style={styles.circleBtn}>
                <Ionicons
                  name={fav ? "heart" : "heart-outline"}
                  size={22}
                  color={fav ? "#FF4D4D" : "#fff"}
                />
              </Pressable>
            </View>
          </View>

          {/* Bottom type badges + dot row */}
          <View style={styles.galleryBottom}>
            <View style={styles.galleryBadges}>
              <View
                style={[
                  styles.badge,
                  { backgroundColor: typeColors[property.type] || C.primary },
                ]}
              >
                <Text style={styles.badgeText}>
                  {property.type.charAt(0).toUpperCase() +
                    property.type.slice(1)}
                </Text>
              </View>
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor:
                      property.listingType === "sale" ? C.accent : C.gold,
                  },
                ]}
              >
                <Text style={styles.badgeText}>
                  {property.listingType === "sale"
                    ? t.forSale
                    : t.forRent}
                </Text>
              </View>
            </View>

            {images.length > 1 && (
              <View style={styles.dotRow}>
                {images.map((_, i) => (
                  <Pressable key={i} onPress={() => scrollToIndex(i)}>
                    <View
                      style={[
                        styles.dot,
                        {
                          backgroundColor:
                            i === currentIndex
                              ? "#fff"
                              : "rgba(255,255,255,0.45)",
                          width: i === currentIndex ? 18 : 6,
                        },
                      ]}
                    />
                  </Pressable>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* ── Thumbnail strip (shown when ≥2 photos) ── */}
        {images.length > 1 && (
          <View
            style={[
              styles.thumbStrip,
              { backgroundColor: C.surface, borderBottomColor: C.border },
            ]}
          >
            <FlatList
              ref={thumbListRef}
              data={images}
              keyExtractor={(_, i) => `thumb-${i}`}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{
                paddingHorizontal: 14,
                gap: THUMB_GAP,
              }}
              getItemLayout={(_, index) => ({
                length: THUMB_SIZE + THUMB_GAP,
                offset: (THUMB_SIZE + THUMB_GAP) * index,
                index,
              })}
              renderItem={({ item, index }) => (
                <Pressable
                  onPress={() => scrollToIndex(index)}
                  style={[
                    styles.thumb,
                    {
                      borderColor:
                        index === currentIndex ? C.primary : "transparent",
                    },
                  ]}
                >
                  <Image
                    source={{ uri: item }}
                    style={styles.thumbImg}
                    contentFit="cover"
                  />
                  {index === currentIndex && (
                    <View style={styles.thumbActiveOverlay} />
                  )}
                </Pressable>
              )}
            />
          </View>
        )}

        {/* ── Content ── */}
        <View style={[styles.content]}>
          {/* Price */}
          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: C.primary }]}>
              {formatNPR(property.price)}
              {property.listingType === "rent" && (
                <Text style={[styles.perMonth, { color: C.textSecondary }]}>
                  /mo
                </Text>
              )}
            </Text>
            <View
              style={[
                styles.viewsBadge,
                { backgroundColor: C.surfaceSecondary },
              ]}
            >
              <Ionicons name="eye-outline" size={13} color={C.textMuted} />
              <Text style={[styles.viewsText, { color: C.textMuted }]}>
                {property.views}
              </Text>
            </View>
          </View>

          {/* Title */}
          <Text style={[styles.title, { color: C.text }]}>
            {property.title}
          </Text>

          {/* Location */}
          <View style={styles.locationRow}>
            <Ionicons name="location" size={15} color={C.accent} />
            <Text
              style={[styles.locationText, { color: C.textSecondary }]}
              numberOfLines={2}
            >
              {[property.locationTole, property.locationDistrict, property.province]
                .filter(Boolean)
                .join(", ")}
            </Text>
          </View>

          {/* ── Specs card ── */}
          <View
            style={[
              styles.specsCard,
              { backgroundColor: C.surface, borderColor: C.border },
            ]}
          >
            {specs.map((spec, i) => (
              <React.Fragment key={spec.label}>
                <View style={styles.specItem}>
                  <Ionicons
                    name={spec.icon as any}
                    size={22}
                    color={C.primary}
                  />
                  <Text style={[styles.specValue, { color: C.text }]}>
                    {spec.value}
                  </Text>
                  <Text style={[styles.specLabel, { color: C.textMuted }]}>
                    {spec.label}
                  </Text>
                </View>
                {i < specs.length - 1 && (
                  <View
                    style={[
                      styles.specDivider,
                      { backgroundColor: C.border },
                    ]}
                  />
                )}
              </React.Fragment>
            ))}
          </View>

          {/* ── All photos strip (full view) ── */}
          {images.length > 1 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: C.text }]}>
                Photos
                <Text style={[styles.sectionCount, { color: C.textMuted }]}>
                  {" "}({images.length})
                </Text>
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8 }}
              >
                {images.map((uri, i) => (
                  <Pressable
                    key={i}
                    onPress={() => {
                      scrollToIndex(i);
                      // scroll to top so user sees the carousel
                    }}
                    style={[
                      styles.photoThumb,
                      {
                        borderColor: i === currentIndex ? C.primary : "transparent",
                        borderWidth: i === currentIndex ? 2 : 0,
                      },
                    ]}
                  >
                    <Image
                      source={{ uri }}
                      style={styles.photoThumbImg}
                      contentFit="cover"
                    />
                    {i === currentIndex && (
                      <View style={[styles.photoThumbActive, { backgroundColor: C.primary + "33" }]} />
                    )}
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}

          {/* ── Description ── */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: C.text }]}>
              Description
            </Text>
            <Text
              style={[styles.description, { color: C.textSecondary }]}
            >
              {property.description}
            </Text>
          </View>

          {/* ── Location details ── */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: C.text }]}>
              {t.location}
            </Text>
            <View
              style={[
                styles.locationCard,
                { backgroundColor: C.surface, borderColor: C.border },
              ]}
            >
              {[
                { label: t.district, value: property.locationDistrict },
                property.locationWard != null && {
                  label: t.ward,
                  value: `${property.locationWard}`,
                },
                property.locationTole && {
                  label: t.tole,
                  value: property.locationTole,
                },
                { label: "City", value: property.locationCity },
                { label: t.province, value: property.province },
                { label: "Country", value: property.country },
              ]
                .filter(Boolean)
                .map((item: any, i, arr) => (
                  <View
                    key={i}
                    style={[
                      styles.locationDetailRow,
                      i < arr.length - 1 && {
                        borderBottomWidth: StyleSheet.hairlineWidth,
                        borderBottomColor: C.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.locationDetailLabel,
                        { color: C.textMuted },
                      ]}
                    >
                      {item.label}
                    </Text>
                    <Text
                      style={[
                        styles.locationDetailValue,
                        { color: C.text },
                      ]}
                    >
                      {item.value}
                    </Text>
                  </View>
                ))}
            </View>
          </View>

          {/* ── Amenities ── */}
          {property.amenities.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: C.text }]}>
                {t.amenities}
              </Text>
              <View style={styles.amenitiesWrap}>
                {property.amenities.map((a) => (
                  <View
                    key={a}
                    style={[
                      styles.amenityTag,
                      {
                        backgroundColor: C.primary + "12",
                        borderColor: C.primary + "30",
                      },
                    ]}
                  >
                    <Ionicons
                      name="checkmark-circle"
                      size={14}
                      color={C.primary}
                    />
                    <Text
                      style={[styles.amenityTagText, { color: C.primary }]}
                    >
                      {a}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ── Posted by ── */}
          <View
            style={[
              styles.postedByCard,
              { backgroundColor: C.surface, borderColor: C.border },
            ]}
          >
            <View
              style={[
                styles.avatarCircle,
                { backgroundColor: C.primary },
              ]}
            >
              <Text style={styles.avatarText}>
                {property.postedBy.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.postedByLabel, { color: C.textMuted }]}>
                Listed by
              </Text>
              <Text style={[styles.postedByName, { color: C.text }]}>
                {property.postedBy}
              </Text>
            </View>
            <Pressable
              onPress={handleCall}
              style={[
                styles.smallCircleBtn,
                { backgroundColor: C.surfaceSecondary },
              ]}
            >
              <Ionicons name="call-outline" size={18} color={C.primary} />
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* ── Bottom contact bar ── */}
      <View
        style={[
          styles.bottomBar,
          {
            backgroundColor: C.surface,
            borderTopColor: C.border,
            paddingBottom: bottomInset + 12,
          },
        ]}
      >
        <Pressable
          onPress={handleCall}
          style={[
            styles.callBtn,
            { backgroundColor: C.surfaceSecondary, borderColor: C.border },
          ]}
        >
          <Ionicons name="call-outline" size={20} color={C.primary} />
          <Text style={[styles.callBtnText, { color: C.primary }]}>Call</Text>
        </Pressable>
        <Pressable
          onPress={handleWhatsApp}
          style={[styles.waBtn, { backgroundColor: "#25D366" }]}
        >
          <Ionicons name="logo-whatsapp" size={22} color="#fff" />
          <Text style={styles.waBtnText}>{t.contactSeller}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  /* Not found */
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
    padding: 24,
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
  backBtnAltText: {
    color: "#fff",
    fontFamily: "Inter_600SemiBold",
    fontSize: 16,
  },

  /* Gallery */
  galleryWrap: {
    position: "relative",
    overflow: "hidden",
  },
  galleryTopOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    backgroundColor: "rgba(0,0,0,0)",
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  counterPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  counterText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  galleryBottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 14,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    backgroundColor: "rgba(0,0,0,0)",
  },
  galleryBadges: {
    flexDirection: "row",
    gap: 6,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
  },
  dotRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },

  /* Thumbnail strip */
  thumbStrip: {
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: 10,
    overflow: "hidden",
    borderWidth: 2,
  },
  thumbImg: {
    width: "100%",
    height: "100%",
  },
  thumbActiveOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(27,77,46,0.15)",
  },

  /* Content */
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
    fontSize: 24,
    fontFamily: "Inter_700Bold",
  },
  perMonth: {
    fontSize: 14,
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
    alignItems: "flex-start",
    gap: 4,
    marginBottom: 16,
  },
  locationText: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },

  /* Specs */
  specsCard: {
    flexDirection: "row",
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
    paddingHorizontal: 8,
    marginBottom: 20,
    justifyContent: "space-around",
    flexWrap: "wrap",
    gap: 8,
  },
  specItem: {
    alignItems: "center",
    gap: 3,
    minWidth: 56,
  },
  specValue: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  specLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  specDivider: {
    width: 1,
    alignSelf: "stretch",
  },

  /* Sections */
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    marginBottom: 10,
  },
  sectionCount: {
    fontFamily: "Inter_400Regular",
    fontSize: 14,
  },

  /* Photos strip in content */
  photoThumb: {
    width: 100,
    height: 80,
    borderRadius: 10,
    overflow: "hidden",
  },
  photoThumbImg: {
    width: "100%",
    height: "100%",
  },
  photoThumbActive: {
    ...StyleSheet.absoluteFillObject,
  },

  /* Description */
  description: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    lineHeight: 24,
  },

  /* Location card */
  locationCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  locationDetailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  locationDetailLabel: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  locationDetailValue: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    textAlign: "right",
    flex: 1,
    marginLeft: 12,
  },

  /* Amenities */
  amenitiesWrap: {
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

  /* Posted by */
  postedByCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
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
  smallCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },

  /* Bottom bar */
  bottomBar: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  callBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  callBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  waBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  waBtnText: {
    color: "#fff",
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
});
