import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Property } from "@/shared/types";

const STORAGE_KEY = "@gharjaamin_properties";
const FAVORITES_KEY = "@gharjaamin_favorites";
const VIEWS_KEY = "@gharjaamin_views";

const SAMPLE_PROPERTIES: Property[] = [
  {
    id: "1",
    title: "Modern Villa with Mountain View",
    type: "house",
    listingType: "sale",
    description: "A stunning modern villa nestled in the foothills of Shivapuri with breathtaking mountain views. Fully furnished with premium fittings, 3-car parking, and landscaped garden. Perfect for families seeking luxury living with nature's backdrop.",
    price: 45000000,
    area: 8,
    bedrooms: 5,
    bathrooms: 4,
    builtYear: 2021,
    locationDistrict: "Kathmandu",
    locationWard: 4,
    locationTole: "Budhanilkantha",
    locationCity: "Kathmandu",
    province: "Bagmati Province",
    country: "Nepal",
    amenities: ["Water Supply", "Electricity", "Parking", "Garden", "Security", "Solar Panel", "Internet"],
    mediaUrls: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800",
    ],
    contactPhone: "+9779801234567",
    postedBy: "Rajesh Sharma",
    views: 234,
    isFeatured: true,
    createdAt: "2025-01-15T10:00:00Z",
  },
  {
    id: "2",
    title: "Prime Land in Pokhara Lakeside",
    type: "land",
    listingType: "sale",
    description: "Exceptional land plot with direct lake view in Pokhara Lakeside. Ideal for hotel, resort, or luxury residential development. All infrastructure in place — road, electricity, water. One of Pokhara's last prime lakeside plots.",
    price: 32000000,
    area: 12,
    locationDistrict: "Kaski",
    locationWard: 6,
    locationTole: "Lakeside",
    locationCity: "Pokhara",
    province: "Gandaki Province",
    country: "Nepal",
    amenities: ["Water Supply", "Electricity", "Road Access"],
    mediaUrls: [
      "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=800",
      "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800",
    ],
    contactPhone: "+9779807654321",
    postedBy: "Sunita Gurung",
    views: 187,
    isFeatured: true,
    createdAt: "2025-01-20T09:00:00Z",
  },
  {
    id: "3",
    title: "Luxury Apartment in Jhamsikhel",
    type: "apartment",
    listingType: "rent",
    description: "Fully furnished luxury apartment in the heart of Jhamsikhel, Lalitpur. Modern kitchen, spacious living area, rooftop terrace with city views. Walking distance to restaurants, cafes, and embassies.",
    price: 85000,
    area: 3,
    bedrooms: 3,
    bathrooms: 2,
    builtYear: 2020,
    locationDistrict: "Lalitpur",
    locationWard: 2,
    locationTole: "Jhamsikhel",
    locationCity: "Lalitpur",
    province: "Bagmati Province",
    country: "Nepal",
    amenities: ["Water Supply", "Electricity", "Parking", "Security", "Internet", "Elevator", "Balcony"],
    mediaUrls: [
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800",
      "https://images.unsplash.com/photo-1571055107559-3e67626fa8be?w=800",
    ],
    contactPhone: "+9779812345678",
    postedBy: "Priya Shrestha",
    views: 312,
    isFeatured: true,
    createdAt: "2025-02-01T08:00:00Z",
  },
  {
    id: "4",
    title: "Farmhouse Land in Chitwan",
    type: "land",
    listingType: "sale",
    description: "Flat fertile land in Chitwan, perfect for organic farming or eco-resort. Near Sauraha tourist area. Surrounded by nature with access road and irrigation facility.",
    price: 8500000,
    area: 40,
    locationDistrict: "Chitwan",
    locationWard: 10,
    locationTole: "Sauraha",
    locationCity: "Bharatpur",
    province: "Bagmati Province",
    country: "Nepal",
    amenities: ["Water Supply", "Electricity", "Road Access"],
    mediaUrls: [
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800",
    ],
    contactPhone: "+9779898765432",
    postedBy: "Binod Thapa",
    views: 95,
    createdAt: "2025-02-10T11:00:00Z",
  },
  {
    id: "5",
    title: "3BHK House in Bhaktapur Old Town",
    type: "house",
    listingType: "sale",
    description: "Traditional Newari-style house with modern amenities in the historic city of Bhaktapur. Stone masonry construction, wooden carved windows, courtyard garden. Near Durbar Square with excellent tourist rental potential.",
    price: 18500000,
    area: 5,
    bedrooms: 3,
    bathrooms: 2,
    builtYear: 2018,
    locationDistrict: "Bhaktapur",
    locationWard: 1,
    locationTole: "Taumadhi",
    locationCity: "Bhaktapur",
    province: "Bagmati Province",
    country: "Nepal",
    amenities: ["Water Supply", "Electricity", "Road Access", "Rooftop", "Storage Room"],
    mediaUrls: [
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800",
      "https://images.unsplash.com/photo-1600573472550-8090733a21e0?w=800",
    ],
    contactPhone: "+9779876543210",
    postedBy: "Kiran Maharjan",
    views: 156,
    createdAt: "2025-02-15T10:30:00Z",
  },
  {
    id: "6",
    title: "Commercial Space in New Road",
    type: "commercial",
    listingType: "rent",
    description: "Prime commercial space on New Road, Kathmandu's busiest street. Ground floor shop with high footfall, suitable for retail, bank, or restaurant. 24/7 security, generator backup.",
    price: 150000,
    area: 2,
    locationDistrict: "Kathmandu",
    locationWard: 23,
    locationTole: "New Road",
    locationCity: "Kathmandu",
    province: "Bagmati Province",
    country: "Nepal",
    amenities: ["Electricity", "Security", "Generator", "Internet"],
    mediaUrls: [
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800",
    ],
    contactPhone: "+9779823456789",
    postedBy: "Anil Acharya",
    views: 421,
    createdAt: "2025-02-20T09:00:00Z",
  },
];

interface PropertyContextType {
  properties: Property[];
  favorites: string[];
  addProperty: (property: Omit<Property, "id" | "views" | "createdAt">) => void;
  updateProperty: (id: string, updates: Partial<Property>) => void;
  deleteProperty: (id: string) => void;
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  incrementViews: (id: string) => void;
  getProperty: (id: string) => Property | undefined;
  isLoading: boolean;
}

const PropertyContext = createContext<PropertyContextType | null>(null);

export function PropertyProvider({ children }: { children: React.ReactNode }) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [storedProperties, storedFavorites] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEY),
        AsyncStorage.getItem(FAVORITES_KEY),
      ]);

      if (storedProperties) {
        setProperties(JSON.parse(storedProperties));
      } else {
        setProperties(SAMPLE_PROPERTIES);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_PROPERTIES));
      }

      if (storedFavorites) {
        setFavorites(JSON.parse(storedFavorites));
      }
    } catch (e) {
      setProperties(SAMPLE_PROPERTIES);
    } finally {
      setIsLoading(false);
    }
  };

  const saveProperties = async (updated: Property[]) => {
    setProperties(updated);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const addProperty = useCallback(async (property: Omit<Property, "id" | "views" | "createdAt">) => {
    const newProperty: Property = {
      ...property,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      views: 0,
      createdAt: new Date().toISOString(),
    };
    const updated = [newProperty, ...properties];
    await saveProperties(updated);
  }, [properties]);

  const updateProperty = useCallback(async (id: string, updates: Partial<Property>) => {
    const updated = properties.map((p) => (p.id === id ? { ...p, ...updates } : p));
    await saveProperties(updated);
  }, [properties]);

  const deleteProperty = useCallback(async (id: string) => {
    const updated = properties.filter((p) => p.id !== id);
    await saveProperties(updated);
  }, [properties]);

  const toggleFavorite = useCallback(async (id: string) => {
    const updated = favorites.includes(id)
      ? favorites.filter((f) => f !== id)
      : [...favorites, id];
    setFavorites(updated);
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  }, [favorites]);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  const incrementViews = useCallback(async (id: string) => {
    const updated = properties.map((p) =>
      p.id === id ? { ...p, views: p.views + 1 } : p
    );
    await saveProperties(updated);
  }, [properties]);

  const getProperty = useCallback((id: string) => properties.find((p) => p.id === id), [properties]);

  return (
    <PropertyContext.Provider
      value={{
        properties,
        favorites,
        addProperty,
        updateProperty,
        deleteProperty,
        toggleFavorite,
        isFavorite,
        incrementViews,
        getProperty,
        isLoading,
      }}
    >
      {children}
    </PropertyContext.Provider>
  );
}

export function useProperties() {
  const ctx = useContext(PropertyContext);
  if (!ctx) throw new Error("useProperties must be used inside PropertyProvider");
  return ctx;
}
