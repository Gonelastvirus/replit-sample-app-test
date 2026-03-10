# GharJaamin (घरजमिन) — Nepal Real Estate App

A polished mobile app for browsing and listing houses and land in Nepal, built with Expo React Native.

## Tech Stack
- **Frontend**: Expo (React Native) with Expo Router file-based navigation
- **Backend**: Express.js (TypeScript) on port 5000
- **State**: AsyncStorage for persistence, React Context for shared state
- **Icons**: @expo/vector-icons (Ionicons, Feather)
- **Images**: expo-image, expo-image-picker
- **Fonts**: Inter (Google Fonts)

## Features
- **Home Screen** — Hero banner with scenic Nepal mountain image, Sale/Rent tabs, district quick-filter chips, featured properties carousel, property grid
- **Search Screen** — Full-text search, listing type filter (sale/rent), property type filter, district filter modal, sort options (newest, price, popularity)
- **Property Detail** — Image gallery carousel, specs table, amenities, location details, WhatsApp contact button, call button, view counter
- **Add Listing** — Full form with property type/listing type selector, image picker, district/province selector, amenities checkboxes
- **Favorites** — Heart-saved properties persisted with AsyncStorage
- **Admin Panel** — Password-protected (password: `nepal2025`), two tabs: Listings (manage/feature/delete) and About Page (edit all company content)
- **About Screen** — Company info page (hero image, description, mission, services, contact, social links) reachable via ⓘ button on home screen
- **Multi-language** — English/Nepali toggle on home screen

## Nepal-Specific Details
- Area units: Dhur (and Ropani for large plots)
- Currency: NPR with shorthand (L for Lakh, Cr for Crore)
- Districts: 43 Nepal districts in search/add forms
- Provinces: 7 Nepal provinces
- WhatsApp deep link: `whatsapp://send?phone={phone}&text={inquiry}`

## Theme Colors
- Primary: `#1B4D2E` (deep forest green)
- Accent: `#C84B31` (warm red, Nepal-inspired)
- Gold: `#D4A017` (featured badges)
- Background: `#F8F4EE` (warm cream)

## App Structure
```
app/
  _layout.tsx           — Root layout, providers (QueryClient, Language, About, Property)
  about.tsx             — About Us screen (user-facing company info)
  (tabs)/
    _layout.tsx         — NativeTabs (iOS 26 liquid glass) / Classic Tabs
    index.tsx           — Home screen
    search.tsx          — Search & filter
    favorites.tsx       — Saved properties
    add.tsx             — Add new listing
    admin.tsx           — Admin dashboard (password: nepal2025)
  property/
    [id].tsx            — Property detail screen

components/
  PropertyCard.tsx      — Reusable property card
  ErrorBoundary.tsx     — Error boundary

context/
  PropertyContext.tsx   — Properties CRUD + favorites
  LanguageContext.tsx   — EN/NE i18n
  AboutContext.tsx      — About page content (admin-editable, AsyncStorage backed)

shared/
  types.ts              — Property types, Nepal districts, formatters
```

## Running Locally
- Backend: `npm run server:dev` (port 5000)
- Frontend: `npm run expo:dev` (port 8081)
