import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  useColorScheme,
  Platform,
  Alert,
  Image,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import Colors from "@/constants/colors";
import { useProperties } from "@/context/PropertyContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  NEPAL_DISTRICTS,
  NEPAL_PROVINCES,
  PROPERTY_AMENITIES,
  PropertyType,
  ListingType,
} from "@/shared/types";

export default function AddScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { addProperty } = useProperties();
  const { t } = useLanguage();

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const [form, setForm] = useState({
    title: "",
    description: "",
    type: "house" as PropertyType,
    listingType: "sale" as ListingType,
    price: "",
    area: "",
    bedrooms: "",
    bathrooms: "",
    builtYear: "",
    locationDistrict: "Kathmandu",
    locationWard: "",
    locationTole: "",
    locationCity: "",
    province: "Bagmati Province",
    contactPhone: "",
    postedBy: "",
  });
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDistrictPicker, setShowDistrictPicker] = useState(false);
  const [showProvincePicker, setShowProvincePicker] = useState(false);

  const propertyTypes: Array<{ key: PropertyType; label: string; icon: string }> = [
    { key: "house", label: t.house, icon: "home" },
    { key: "land", label: t.land, icon: "leaf" },
    { key: "apartment", label: t.apartment, icon: "business" },
    { key: "commercial", label: t.commercial, icon: "storefront" },
  ];

  const handlePickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (!result.canceled) {
      setImages([...images, ...result.assets.map((a) => a.uri)].slice(0, 6));
    }
  };

  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      Alert.alert("Required", "Please enter a title");
      return;
    }
    if (!form.price) {
      Alert.alert("Required", "Please enter a price");
      return;
    }
    if (!form.area) {
      Alert.alert("Required", "Please enter the area");
      return;
    }
    if (!form.contactPhone) {
      Alert.alert("Required", "Please enter a contact phone");
      return;
    }

    setIsSubmitting(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      await addProperty({
        title: form.title,
        description: form.description,
        type: form.type,
        listingType: form.listingType,
        price: parseFloat(form.price),
        area: parseFloat(form.area),
        bedrooms: form.bedrooms ? parseInt(form.bedrooms) : undefined,
        bathrooms: form.bathrooms ? parseInt(form.bathrooms) : undefined,
        builtYear: form.builtYear ? parseInt(form.builtYear) : undefined,
        locationDistrict: form.locationDistrict,
        locationWard: form.locationWard ? parseInt(form.locationWard) : undefined,
        locationTole: form.locationTole || undefined,
        locationCity: form.locationCity || form.locationDistrict,
        province: form.province,
        country: "Nepal",
        amenities: selectedAmenities,
        mediaUrls: images.length > 0 ? images : [
          "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
        ],
        contactPhone: form.contactPhone,
        postedBy: form.postedBy || "Anonymous",
      });

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Success!", "Your property has been listed.", [
        { text: "View Listings", onPress: () => router.replace("/(tabs)/") },
      ]);
    } catch (e) {
      Alert.alert("Error", "Failed to add property. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputStyle = [styles.input, { backgroundColor: C.surfaceSecondary, borderColor: C.border, color: C.text }];
  const labelStyle = [styles.label, { color: C.text }];

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      <View style={[styles.header, { paddingTop: topInset + 12, backgroundColor: C.surface, borderBottomColor: C.border }]}>
        <Text style={[styles.headerTitle, { color: C.text }]}>{t.addProperty}</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, gap: 20, paddingBottom: bottomInset + 100 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Listing Type */}
        <View>
          <Text style={labelStyle}>Listing Type</Text>
          <View style={styles.typeRow}>
            {(["sale", "rent"] as const).map((lt) => (
              <Pressable
                key={lt}
                onPress={() => setForm({ ...form, listingType: lt })}
                style={[styles.typeBtn, { borderColor: C.border, backgroundColor: form.listingType === lt ? C.primary : C.surface }]}
              >
                <Text style={[styles.typeBtnText, { color: form.listingType === lt ? "#fff" : C.text }]}>
                  {lt === "sale" ? t.forSale : t.forRent}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Property Type */}
        <View>
          <Text style={labelStyle}>{t.propertyType}</Text>
          <View style={styles.propTypeGrid}>
            {propertyTypes.map((pt) => (
              <Pressable
                key={pt.key}
                onPress={() => setForm({ ...form, type: pt.key })}
                style={[styles.propTypeBtn, {
                  borderColor: form.type === pt.key ? C.primary : C.border,
                  backgroundColor: form.type === pt.key ? C.primary + "18" : C.surface,
                }]}
              >
                <Ionicons name={pt.icon as any} size={22} color={form.type === pt.key ? C.primary : C.textMuted} />
                <Text style={[styles.propTypeBtnText, { color: form.type === pt.key ? C.primary : C.text }]}>
                  {pt.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Title */}
        <View>
          <Text style={labelStyle}>{t.title} *</Text>
          <TextInput
            value={form.title}
            onChangeText={(v) => setForm({ ...form, title: v })}
            placeholder="e.g. Modern Villa in Budhanilkantha"
            placeholderTextColor={C.textMuted}
            style={inputStyle}
          />
        </View>

        {/* Description */}
        <View>
          <Text style={labelStyle}>{t.description}</Text>
          <TextInput
            value={form.description}
            onChangeText={(v) => setForm({ ...form, description: v })}
            placeholder="Describe the property..."
            placeholderTextColor={C.textMuted}
            style={[inputStyle, { height: 100, textAlignVertical: "top", paddingTop: 12 }]}
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Price & Area */}
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={labelStyle}>{t.price} (NPR) *</Text>
            <TextInput
              value={form.price}
              onChangeText={(v) => setForm({ ...form, price: v })}
              placeholder="e.g. 5000000"
              placeholderTextColor={C.textMuted}
              style={inputStyle}
              keyboardType="numeric"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={labelStyle}>{t.area} (Dhur) *</Text>
            <TextInput
              value={form.area}
              onChangeText={(v) => setForm({ ...form, area: v })}
              placeholder="e.g. 8"
              placeholderTextColor={C.textMuted}
              style={inputStyle}
              keyboardType="numeric"
            />
          </View>
        </View>

        {/* Bedrooms & Bathrooms (only for house/apartment) */}
        {(form.type === "house" || form.type === "apartment") && (
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={labelStyle}>{t.beds}</Text>
              <TextInput
                value={form.bedrooms}
                onChangeText={(v) => setForm({ ...form, bedrooms: v })}
                placeholder="e.g. 3"
                placeholderTextColor={C.textMuted}
                style={inputStyle}
                keyboardType="numeric"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={labelStyle}>{t.baths}</Text>
              <TextInput
                value={form.bathrooms}
                onChangeText={(v) => setForm({ ...form, bathrooms: v })}
                placeholder="e.g. 2"
                placeholderTextColor={C.textMuted}
                style={inputStyle}
                keyboardType="numeric"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={labelStyle}>{t.builtYear}</Text>
              <TextInput
                value={form.builtYear}
                onChangeText={(v) => setForm({ ...form, builtYear: v })}
                placeholder="e.g. 2020"
                placeholderTextColor={C.textMuted}
                style={inputStyle}
                keyboardType="numeric"
              />
            </View>
          </View>
        )}

        {/* Location */}
        <View>
          <Text style={labelStyle}>{t.location}</Text>
          <View style={{ gap: 10 }}>
            <Pressable
              onPress={() => setShowDistrictPicker(!showDistrictPicker)}
              style={[inputStyle, styles.pickerBtn]}
            >
              <Text style={{ color: C.text, fontFamily: "Inter_400Regular", fontSize: 15 }}>{form.locationDistrict}</Text>
              <Ionicons name="chevron-down" size={18} color={C.textMuted} />
            </Pressable>
            {showDistrictPicker && (
              <ScrollView style={[styles.pickerList, { backgroundColor: C.surface, borderColor: C.border }]} nestedScrollEnabled>
                {NEPAL_DISTRICTS.map((d) => (
                  <Pressable
                    key={d}
                    onPress={() => { setForm({ ...form, locationDistrict: d }); setShowDistrictPicker(false); }}
                    style={[styles.pickerItem, { borderBottomColor: C.border }]}
                  >
                    <Text style={{ color: d === form.locationDistrict ? C.primary : C.text, fontFamily: d === form.locationDistrict ? "Inter_600SemiBold" : "Inter_400Regular", fontSize: 15 }}>{d}</Text>
                    {d === form.locationDistrict && <Ionicons name="checkmark" size={16} color={C.primary} />}
                  </Pressable>
                ))}
              </ScrollView>
            )}
            <View style={styles.row}>
              <TextInput
                value={form.locationTole}
                onChangeText={(v) => setForm({ ...form, locationTole: v })}
                placeholder={t.tole}
                placeholderTextColor={C.textMuted}
                style={[inputStyle, { flex: 1 }]}
              />
              <TextInput
                value={form.locationWard}
                onChangeText={(v) => setForm({ ...form, locationWard: v })}
                placeholder={t.ward}
                placeholderTextColor={C.textMuted}
                style={[inputStyle, { flex: 1 }]}
                keyboardType="numeric"
              />
            </View>
            <TextInput
              value={form.locationCity}
              onChangeText={(v) => setForm({ ...form, locationCity: v })}
              placeholder="City"
              placeholderTextColor={C.textMuted}
              style={inputStyle}
            />
          </View>
        </View>

        {/* Amenities */}
        <View>
          <Text style={labelStyle}>{t.amenities}</Text>
          <View style={styles.amenitiesGrid}>
            {PROPERTY_AMENITIES.map((a) => (
              <Pressable
                key={a}
                onPress={() => toggleAmenity(a)}
                style={[styles.amenityChip, {
                  borderColor: selectedAmenities.includes(a) ? C.primary : C.border,
                  backgroundColor: selectedAmenities.includes(a) ? C.primary + "18" : C.surface,
                }]}
              >
                <Text style={[styles.amenityText, { color: selectedAmenities.includes(a) ? C.primary : C.textSecondary }]}>
                  {a}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Images */}
        <View>
          <Text style={labelStyle}>Photos</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            <Pressable onPress={handlePickImages} style={[styles.addImageBtn, { borderColor: C.border, backgroundColor: C.surfaceSecondary }]}>
              <Ionicons name="camera-outline" size={28} color={C.textMuted} />
              <Text style={[styles.addImageText, { color: C.textMuted }]}>Add Photos</Text>
            </Pressable>
            {images.map((uri, i) => (
              <View key={i} style={styles.imagePreview}>
                <Image source={{ uri }} style={styles.previewImg} />
                <Pressable
                  onPress={() => setImages(images.filter((_, idx) => idx !== i))}
                  style={styles.removeImg}
                >
                  <Ionicons name="close-circle" size={20} color="#fff" />
                </Pressable>
              </View>
            ))}
          </ScrollView>
        </View>

        {/* Contact */}
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={labelStyle}>{t.contactPhone} *</Text>
            <TextInput
              value={form.contactPhone}
              onChangeText={(v) => setForm({ ...form, contactPhone: v })}
              placeholder="+977 98XXXXXXXX"
              placeholderTextColor={C.textMuted}
              style={inputStyle}
              keyboardType="phone-pad"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={labelStyle}>{t.postedBy}</Text>
            <TextInput
              value={form.postedBy}
              onChangeText={(v) => setForm({ ...form, postedBy: v })}
              placeholder="Your name"
              placeholderTextColor={C.textMuted}
              style={inputStyle}
            />
          </View>
        </View>

        {/* Submit */}
        <Pressable
          onPress={handleSubmit}
          disabled={isSubmitting}
          style={({ pressed }) => [styles.submitBtn, { backgroundColor: C.primary, opacity: pressed || isSubmitting ? 0.8 : 1 }]}
        >
          <Ionicons name="add-circle-outline" size={20} color="#fff" />
          <Text style={styles.submitBtnText}>{isSubmitting ? "Posting..." : t.submit}</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
  },
  label: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  row: {
    flexDirection: "row",
    gap: 10,
  },
  typeRow: {
    flexDirection: "row",
    gap: 10,
  },
  typeBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
  },
  typeBtnText: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  propTypeGrid: {
    flexDirection: "row",
    gap: 10,
    flexWrap: "wrap",
  },
  propTypeBtn: {
    flex: 1,
    minWidth: "45%",
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
    gap: 6,
  },
  propTypeBtnText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  pickerBtn: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  pickerList: {
    maxHeight: 200,
    borderWidth: 1,
    borderRadius: 12,
    overflow: "hidden",
  },
  pickerItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  amenitiesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  amenityChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  amenityText: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
  },
  addImageBtn: {
    width: 100,
    height: 100,
    borderRadius: 12,
    borderWidth: 1.5,
    borderStyle: "dashed",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  addImageText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  imagePreview: {
    width: 100,
    height: 100,
    borderRadius: 12,
    overflow: "hidden",
  },
  previewImg: {
    width: "100%",
    height: "100%",
  },
  removeImg: {
    position: "absolute",
    top: 4,
    right: 4,
  },
  submitBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
  },
  submitBtnText: {
    color: "#fff",
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
});
