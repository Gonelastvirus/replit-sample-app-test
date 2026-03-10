import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ABOUT_KEY = "@gharjaamin_about";

export interface AboutContent {
  companyName: string;
  tagline: string;
  description: string;
  mission: string;
  email: string;
  phone: string;
  address: string;
  website: string;
  established: string;
  services: string[];
  facebook: string;
  instagram: string;
  tiktok: string;
  logoUrl: string;
  heroImageUrl: string;
  teamNote: string;
}

const DEFAULT_ABOUT: AboutContent = {
  companyName: "GharJaamin Real Estate",
  tagline: "Your Trusted Property Partner in Nepal",
  description:
    "GharJaamin (घरजमिन) is Nepal's premier real estate platform, connecting buyers, sellers, and renters across all 7 provinces. We specialize in residential homes, agricultural land, commercial spaces, and luxury apartments — helping families find their dream properties since 2019.",
  mission:
    "Our mission is to make property buying and selling in Nepal transparent, accessible, and stress-free. We bring verified listings, honest pricing in NPR, and direct seller connections — no hidden fees, no middlemen.",
  email: "info@gharjaamin.com.np",
  phone: "+977 01-4XXXXXX",
  address: "New Baneshwor, Kathmandu 44600, Nepal",
  website: "www.gharjaamin.com.np",
  established: "2019",
  services: [
    "Residential Property Sales",
    "Land & Plot Listings",
    "Commercial Real Estate",
    "Property Rentals",
    "Valuation & Consultation",
    "Legal Documentation Support",
  ],
  facebook: "facebook.com/gharjaamin",
  instagram: "@gharjaamin",
  tiktok: "@gharjaamin",
  logoUrl: "",
  heroImageUrl:
    "https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=1200",
  teamNote:
    "Our team of 30+ experienced real estate professionals is spread across Kathmandu Valley, Pokhara, Chitwan, and Butwal — ready to guide you every step of the way.",
};

interface AboutContextType {
  about: AboutContent;
  updateAbout: (updates: Partial<AboutContent>) => Promise<void>;
  isLoading: boolean;
}

const AboutContext = createContext<AboutContextType | null>(null);

export function AboutProvider({ children }: { children: React.ReactNode }) {
  const [about, setAbout] = useState<AboutContent>(DEFAULT_ABOUT);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    load();
  }, []);

  const load = async () => {
    try {
      const stored = await AsyncStorage.getItem(ABOUT_KEY);
      if (stored) {
        setAbout({ ...DEFAULT_ABOUT, ...JSON.parse(stored) });
      }
    } catch {
      // keep defaults
    } finally {
      setIsLoading(false);
    }
  };

  const updateAbout = async (updates: Partial<AboutContent>) => {
    const updated = { ...about, ...updates };
    setAbout(updated);
    await AsyncStorage.setItem(ABOUT_KEY, JSON.stringify(updated));
  };

  return (
    <AboutContext.Provider value={{ about, updateAbout, isLoading }}>
      {children}
    </AboutContext.Provider>
  );
}

export function useAbout() {
  const ctx = useContext(AboutContext);
  if (!ctx) throw new Error("useAbout must be used inside AboutProvider");
  return ctx;
}
