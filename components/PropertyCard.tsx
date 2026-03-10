import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  useColorScheme,
  Dimensions,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons, Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { Property, formatNPR, formatDhur } from "@/shared/types";
import { useProperties } from "@/context/PropertyContext";

interface PropertyCardProps {
  property: Property;
  style?: object;
  compact?: boolean;
}

export function PropertyCard({ property, style, compact = false }: PropertyCardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const { toggleFavorite, isFavorite } = useProperties();
  const fav = isFavorite(property.id);

  const handlePress = () => {
    router.push({ pathname: "/property/[id]", params: { id: property.id } });
  };

  const handleFavorite = async (e: any) => {
    e.stopPropagation?.();
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(property.id);
  };

  const imageUrl = property.mediaUrls[0] || "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400";

  const typeColors: Record<string, string> = {
    house: "#2D7A4A",
    land: "#D4A017",
    apartment: "#2563EB",
    commercial: "#7C3AED",
  };

  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: C.surface, shadowColor: isDark ? "#000" : "#888" },
        compact && styles.cardCompact,
        pressed && { opacity: 0.95, transform: [{ scale: 0.98 }] },
        style,
      ]}
    >
      <View style={[styles.imageContainer, compact && styles.imageContainerCompact]}>
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          contentFit="cover"
          transition={300}
        />
        <View style={styles.imageBadgeRow}>
          <View style={[styles.badge, { backgroundColor: typeColors[property.type] || C.primary }]}>
            <Text style={styles.badgeText}>{property.type.charAt(0).toUpperCase() + property.type.slice(1)}</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: property.listingType === "sale" ? C.accent : C.gold }]}>
            <Text style={styles.badgeText}>{property.listingType === "sale" ? "For Sale" : "For Rent"}</Text>
          </View>
        </View>
        <Pressable
          onPress={handleFavorite}
          hitSlop={8}
          style={styles.favoriteBtn}
        >
          <Ionicons
            name={fav ? "heart" : "heart-outline"}
            size={20}
            color={fav ? "#E53E3E" : "#FFFFFF"}
          />
        </Pressable>
        {property.isFeatured && (
          <View style={[styles.featuredBadge, { backgroundColor: C.gold }]}>
            <Ionicons name="star" size={10} color="#fff" />
            <Text style={styles.featuredText}>Featured</Text>
          </View>
        )}
      </View>

      <View style={styles.content}>
        <Text style={[styles.price, { color: C.primary }]} numberOfLines={1}>
          {formatNPR(property.price)}
          {property.listingType === "rent" && <Text style={[styles.perMonth, { color: C.textSecondary }]}>/mo</Text>}
        </Text>
        <Text style={[styles.title, { color: C.text }]} numberOfLines={2}>
          {property.title}
        </Text>
        <View style={styles.locationRow}>
          <Ionicons name="location-outline" size={12} color={C.textMuted} />
          <Text style={[styles.location, { color: C.textSecondary }]} numberOfLines={1}>
            {property.locationTole ? `${property.locationTole}, ` : ""}{property.locationDistrict}
          </Text>
        </View>

        {!compact && (
          <View style={[styles.specsRow, { borderTopColor: C.border }]}>
            {property.bedrooms !== undefined && (
              <View style={styles.specItem}>
                <Ionicons name="bed-outline" size={13} color={C.textMuted} />
                <Text style={[styles.specText, { color: C.textSecondary }]}>{property.bedrooms}</Text>
              </View>
            )}
            {property.bathrooms !== undefined && (
              <View style={styles.specItem}>
                <Feather name="droplet" size={13} color={C.textMuted} />
                <Text style={[styles.specText, { color: C.textSecondary }]}>{property.bathrooms}</Text>
              </View>
            )}
            <View style={styles.specItem}>
              <Ionicons name="resize-outline" size={13} color={C.textMuted} />
              <Text style={[styles.specText, { color: C.textSecondary }]}>{formatDhur(property.area)}</Text>
            </View>
            <View style={[styles.specItem, styles.viewsItem]}>
              <Ionicons name="eye-outline" size={13} color={C.textMuted} />
              <Text style={[styles.specText, { color: C.textMuted }]}>{property.views}</Text>
            </View>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    overflow: "hidden",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardCompact: {
    width: 200,
  },
  imageContainer: {
    height: 180,
    position: "relative",
  },
  imageContainerCompact: {
    height: 130,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  imageBadgeRow: {
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    gap: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  favoriteBtn: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  featuredBadge: {
    position: "absolute",
    bottom: 10,
    left: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  featuredText: {
    color: "#fff",
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
  content: {
    padding: 12,
  },
  price: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    marginBottom: 2,
  },
  perMonth: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  title: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    marginBottom: 4,
    lineHeight: 20,
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  location: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    flex: 1,
  },
  specsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  specItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  viewsItem: {
    marginLeft: "auto",
  },
  specText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
});
