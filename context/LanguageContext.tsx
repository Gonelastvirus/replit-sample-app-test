import React, { createContext, useContext, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Language = "en" | "ne";

const translations = {
  en: {
    home: "Home",
    search: "Search",
    favorites: "Favorites",
    addListing: "Add",
    admin: "Admin",
    forSale: "For Sale",
    forRent: "For Rent",
    allProperties: "All Properties",
    featured: "Featured",
    recentListings: "Recent Listings",
    searchPlaceholder: "Search by location, type...",
    district: "District",
    budget: "Budget",
    beds: "Beds",
    baths: "Baths",
    area: "Area",
    price: "Price",
    propertyType: "Property Type",
    house: "House",
    land: "Land",
    apartment: "Apartment",
    commercial: "Commercial",
    contactSeller: "Contact Seller",
    viewOnMap: "View on Map",
    noFavorites: "No favorites yet",
    noFavoritesDesc: "Save properties you love by tapping the heart icon",
    noResults: "No properties found",
    noResultsDesc: "Try adjusting your filters",
    addProperty: "Add Property",
    title: "Title",
    description: "Description",
    selectType: "Select Type",
    selectDistrict: "Select District",
    enterPrice: "Enter Price (NPR)",
    enterArea: "Enter Area (Dhur)",
    contactPhone: "Contact Phone",
    postedBy: "Posted By",
    submit: "Post Listing",
    cancel: "Cancel",
    delete: "Delete",
    edit: "Edit",
    viewCount: "views",
    amenities: "Amenities",
    specifications: "Specifications",
    location: "Location",
    builtYear: "Built Year",
    ward: "Ward",
    tole: "Tole",
    province: "Province",
    adminPanel: "Admin Panel",
    adminPassword: "Admin Password",
    enterPassword: "Enter password",
    loginAdmin: "Login",
    totalListings: "Total Listings",
    totalViews: "Total Views",
    manageListings: "Manage Listings",
    language: "Language",
    nepali: "नेपाली",
    english: "English",
    heroTitle: "Find Your Dream\nHome in Nepal",
    heroSubtitle: "Discover houses and land across Nepal",
    perMonth: "/month",
  },
  ne: {
    home: "गृह",
    search: "खोज्नुहोस्",
    favorites: "मनपर्ने",
    addListing: "थप्नुहोस्",
    admin: "प्रशासन",
    forSale: "बिक्रीको लागि",
    forRent: "भाडामा",
    allProperties: "सम्पत्तिहरू",
    featured: "विशेष",
    recentListings: "हालका सूचीहरू",
    searchPlaceholder: "स्थान, प्रकारले खोज्नुहोस्...",
    district: "जिल्ला",
    budget: "बजेट",
    beds: "कोठाहरू",
    baths: "बाथरूम",
    area: "क्षेत्रफल",
    price: "मूल्य",
    propertyType: "सम्पत्तिको प्रकार",
    house: "घर",
    land: "जग्गा",
    apartment: "अपार्टमेन्ट",
    commercial: "व्यापारिक",
    contactSeller: "विक्रेतालाई सम्पर्क गर्नुहोस्",
    viewOnMap: "नक्सामा हेर्नुहोस्",
    noFavorites: "मनपर्ने सम्पत्ति छैन",
    noFavoritesDesc: "मनपर्ने सम्पत्ति मुटु आइकनमा थिच्नुहोस्",
    noResults: "सम्पत्ति फेला परेन",
    noResultsDesc: "फिल्टरहरू समायोजन गर्नुहोस्",
    addProperty: "सम्पत्ति थप्नुहोस्",
    title: "शीर्षक",
    description: "विवरण",
    selectType: "प्रकार छान्नुहोस्",
    selectDistrict: "जिल्ला छान्नुहोस्",
    enterPrice: "मूल्य लेख्नुहोस् (NPR)",
    enterArea: "क्षेत्रफल लेख्नुहोस् (धुर)",
    contactPhone: "सम्पर्क नम्बर",
    postedBy: "पोस्ट गरिएको",
    submit: "सूची पोस्ट गर्नुहोस्",
    cancel: "रद्द गर्नुहोस्",
    delete: "मेटाउनुहोस्",
    edit: "सम्पादन गर्नुहोस्",
    viewCount: "हेराइहरू",
    amenities: "सुविधाहरू",
    specifications: "विशिष्टताहरू",
    location: "स्थान",
    builtYear: "निर्माण वर्ष",
    ward: "वार्ड",
    tole: "टोल",
    province: "प्रदेश",
    adminPanel: "प्रशासन प्यानल",
    adminPassword: "प्रशासन पासवर्ड",
    enterPassword: "पासवर्ड लेख्नुहोस्",
    loginAdmin: "लग इन",
    totalListings: "कुल सूचीहरू",
    totalViews: "कुल हेराइहरू",
    manageListings: "सूचीहरू व्यवस्थापन",
    language: "भाषा",
    nepali: "नेपाली",
    english: "English",
    heroTitle: "नेपालमा आफ्नो\nसपनाको घर खोज्नुहोस्",
    heroSubtitle: "नेपालभरका घर र जग्गा पत्ता लगाउनुहोस्",
    perMonth: "/महिना",
  },
};

interface LanguageContextType {
  language: Language;
  t: typeof translations.en;
  toggleLanguage: () => void;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");

  const toggleLanguage = async () => {
    const next = language === "en" ? "ne" : "en";
    setLanguage(next);
    await AsyncStorage.setItem("@gharjaamin_lang", next);
  };

  return (
    <LanguageContext.Provider value={{ language, t: translations[language], toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside LanguageProvider");
  return ctx;
}
