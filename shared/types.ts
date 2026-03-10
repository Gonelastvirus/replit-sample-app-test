export type PropertyType = "house" | "land" | "apartment" | "commercial";
export type ListingType = "sale" | "rent";

export interface Property {
  id: string;
  title: string;
  type: PropertyType;
  listingType: ListingType;
  description: string;
  price: number;
  area: number;
  bedrooms?: number;
  bathrooms?: number;
  builtYear?: number;
  locationDistrict: string;
  locationWard?: number;
  locationTole?: string;
  locationCity: string;
  province: string;
  country: string;
  amenities: string[];
  mediaUrls: string[];
  contactPhone: string;
  postedBy: string;
  views: number;
  isFeatured?: boolean;
  createdAt: string;
}

export const NEPAL_DISTRICTS = [
  "Kathmandu", "Lalitpur", "Bhaktapur", "Chitwan", "Pokhara",
  "Kaski", "Rupandehi", "Butwal", "Dang", "Surkhet",
  "Nepalgunj", "Dhangadhi", "Biratnagar", "Dharan", "Morang",
  "Sunsari", "Jhapa", "Ilam", "Taplejung", "Panchthar",
  "Makwanpur", "Hetauda", "Sindhuli", "Kavrepalanchok", "Sindhupalchok",
  "Nuwakot", "Dhading", "Gorkha", "Lamjung", "Tanahu",
  "Syangja", "Palpa", "Nawalpur", "Parasi", "Kapilbastu",
  "Arghakhanchi", "Gulmi", "Baglung", "Myagdi", "Mustang",
  "Manang", "Parbat", "Waling"
];

export const NEPAL_PROVINCES = [
  "Koshi Province",
  "Madhesh Province",
  "Bagmati Province",
  "Gandaki Province",
  "Lumbini Province",
  "Karnali Province",
  "Sudurpashchim Province",
];

export const PROPERTY_AMENITIES = [
  "Water Supply", "Electricity", "Road Access", "Parking",
  "Garden", "Security", "Elevator", "Generator",
  "Solar Panel", "Internet", "Swimming Pool", "Gym",
  "Balcony", "Rooftop", "Storage Room", "Servant Quarter",
];

export function formatNPR(amount: number): string {
  if (amount >= 10000000) {
    return `NPR ${(amount / 10000000).toFixed(2)} Cr`;
  } else if (amount >= 100000) {
    return `NPR ${(amount / 100000).toFixed(2)} L`;
  } else if (amount >= 1000) {
    return `NPR ${(amount / 1000).toFixed(0)}K`;
  }
  return `NPR ${amount.toLocaleString()}`;
}

export function formatDhur(area: number): string {
  if (area >= 20) {
    return `${(area / 20).toFixed(2)} Ropani`;
  }
  return `${area} Dhur`;
}
