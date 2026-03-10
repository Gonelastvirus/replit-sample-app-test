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
import { Ionicons, Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useProperties } from "@/context/PropertyContext";
import { useLanguage } from "@/context/LanguageContext";
import { formatNPR, formatDhur } from "@/shared/types";

const ADMIN_PASSWORD = "nepal2025";

export default function AdminScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { properties, deleteProperty, updateProperty } = useProperties();
  const { t } = useLanguage();

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const [searchText, setSearchText] = useState("");

  const totalViews = properties.reduce((sum, p) => sum + p.views, 0);

  const handleLogin = () => {
    if (password === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      setPasswordError(false);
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
      </View>

      {/* Search */}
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
});
