# GharJaamin (घरजमिन) — Technical Documentation

Nepal real estate mobile app built with **Expo React Native** (frontend) and **Express.js** (backend).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Mobile App | Expo SDK / React Native (Expo Router for navigation) |
| Backend API | Express.js + TypeScript |
| Data Storage | AsyncStorage (device-local, no server DB) |
| State Management | React Context API + `useState` |
| Fonts | Inter (via `@expo-google-fonts/inter`) |
| Icons | `@expo/vector-icons` (Ionicons) |
| Images | `expo-image` |
| Haptics | `expo-haptics` |

---

## Project Structure

```
app/                        # All screens (Expo Router file-based routing)
  _layout.tsx               # Root layout — providers + Stack navigator
  about.tsx                 # About Us screen (read-only for users)
  property/
    [id].tsx                # Property detail screen
  (tabs)/                   # Bottom tab bar group
    _layout.tsx             # Tab bar configuration
    index.tsx               # Home screen (hero, featured, listings)
    search.tsx              # Search & filter screen
    add.tsx                 # Add new listing form
    favorites.tsx           # Saved/favorited properties
    admin.tsx               # Admin panel (password protected)

components/
  PropertyCard.tsx          # Reusable card for property listings
  ErrorBoundary.tsx         # App crash recovery component

context/
  PropertyContext.tsx       # All property data + CRUD (AsyncStorage backed)
  LanguageContext.tsx       # EN/Nepali language toggle
  AboutContext.tsx          # About page content (AsyncStorage backed)

shared/
  types.ts                  # TypeScript interfaces, formatNPR, formatDhur

constants/
  colors.ts                 # Design tokens (primary, accent, gold, etc.)

server/
  index.ts                  # Express server entry point
  routes/                   # API routes
  templates/
    landing-page.html       # Static landing page served at port 5000
```

---

## Data Flow — How Everything Works

### Properties (listings)

All property data lives **on the device** in AsyncStorage under the key `@gharjaamin_properties`.

```
User adds a listing
  → add.tsx form collects data
  → calls addProperty() from PropertyContext
  → PropertyContext saves to AsyncStorage
  → Context re-renders all consumers
  → Home/Search/Favorites screens instantly reflect new listing
```

**Admin changes (feature/delete):**
```
Admin toggles "Featured" star in admin.tsx
  → calls updateProperty(id, { isFeatured: true })
  → PropertyContext updates AsyncStorage
  → Home screen "Featured" carousel re-renders immediately
  → No page reload needed — React Context propagates change
```

**Seeding:** If AsyncStorage has no data on first launch, `PropertyContext` loads 6 sample Nepal properties automatically (defined in `SAMPLE_PROPERTIES` inside `context/PropertyContext.tsx`).

### About Page

About content lives in AsyncStorage under `@gharjaamin_about`. The flow is identical to properties:

```
Admin edits About fields in admin.tsx → About tab
  → hits "Save About Page" button
  → calls updateAbout() from AboutContext
  → saves to AsyncStorage
  → about.tsx screen (user-facing) re-renders with new content
  → Home screen company name in hero also updates
```

**Default content:** If no About data exists in AsyncStorage, `AboutContext` uses hardcoded defaults from `DEFAULT_ABOUT` in `context/AboutContext.tsx`.

### Favorites

Stored in AsyncStorage under `@gharjaamin_favorites` as an array of property IDs (strings). The full property objects are resolved from the main properties list at render time.

### Language Toggle

Current language (`"en"` or `"ne"`) stored in AsyncStorage under `@gharjaamin_lang`. All UI strings live in `context/LanguageContext.tsx` as two translation objects (`en` and `ne`). Toggling re-renders all screens instantly.

---

## AsyncStorage Keys Reference

| Key | Contents | Type |
|---|---|---|
| `@gharjaamin_properties` | All property listings | `Property[]` (JSON) |
| `@gharjaamin_favorites` | Favorited property IDs | `string[]` (JSON) |
| `@gharjaamin_lang` | Language setting | `"en"` or `"ne"` |
| `@gharjaamin_about` | About page content | `AboutContent` (JSON) |

---

## Admin Panel

**Password:** `nepal2025`  
Defined in `app/(tabs)/admin.tsx` → `const ADMIN_PASSWORD = "nepal2025";`

To change the password, edit that constant. In the future this should be moved to a server-side auth flow.

### Admin Capabilities

**Listings tab:**
- View all properties with stats (views, sale/rent type, price)
- Toggle "Featured" (⭐) — featured properties appear in the home screen carousel
- Delete a listing (with confirmation dialog)
- Search/filter listings by title or district

**About Page tab:**
- Edit all About screen content: company name, tagline, description, mission, team note
- Edit contact info: email, phone, address, website
- Edit services list (one per line — automatically parsed into array)
- Edit social media handles/URLs (Facebook, Instagram, TikTok)
- Hit **Save About Page** — saves immediately to AsyncStorage and updates user-facing About screen

---

## How Users See Admin Changes

Because all data is stored in React Context (backed by AsyncStorage), changes are **reactive**:

1. Admin modifies data → Context state updates
2. React re-renders all screens that consume that Context
3. **No server round-trip, no refresh needed** — users on the same device see changes instantly

For multi-device / multi-user use: the current architecture is single-device (no shared backend DB). To support multiple devices seeing the same data, migrate `PropertyContext` and `AboutContext` to use the Express backend API with a real database (PostgreSQL via Replit DB is recommended).

---

## Adding a New Property Field

1. Add the field to the `Property` interface in `shared/types.ts`
2. Add the input to `app/(tabs)/add.tsx` (the listing form)
3. Optionally display it in `app/property/[id].tsx` (detail screen)
4. Optionally show it on `components/PropertyCard.tsx`

No migrations needed — AsyncStorage stores JSON, new fields will be undefined on old listings.

---

## Adding a New About Field

1. Add the field to the `AboutContent` interface in `context/AboutContext.tsx`
2. Add a default value in `DEFAULT_ABOUT` in the same file
3. Add an input field in `app/(tabs)/admin.tsx` under the About tab (follow the existing pattern)
4. Display it in `app/about.tsx`

---

## Nepal-Specific Utilities (shared/types.ts)

```typescript
formatNPR(amount: number)   // Formats NPR as "50L", "1.2Cr", "75K"
formatDhur(area: number)    // Formats area as "5 Dhur", "1 Ropani 2 Aana"
```

The `Property` type uses:
- `priceUnit: "NPR" | "NPR_per_month"`
- `areaUnit: "dhur" | "ropani" | "sqft" | "sqm"`
- `locationProvince`: one of Nepal's 7 provinces
- `locationDistrict`: one of 77 Nepal districts

---

## Running Locally

Two workflows run simultaneously:

| Workflow | Command | Port | Purpose |
|---|---|---|---|
| Start Backend | `npm run server:dev` | 5000 | Express API + landing page |
| Start Frontend | `npm run expo:dev` | 8081 | Expo dev server (scan QR for phone) |

The Expo app communicates with the backend via `getApiUrl()` from `@/lib/query-client` which reads `process.env.EXPO_PUBLIC_DOMAIN` at build time.

---

## Styling System

All colors are in `constants/colors.ts`. The app supports dark mode automatically via `useColorScheme()`.

```typescript
const C = isDark ? Colors.dark : Colors.light;
// Use C.primary, C.accent, C.text, C.surface, etc.
```

Key design tokens:
- `primary`: Deep forest green `#1B4D2E`
- `accent`: Warm red `#C84B31`
- `gold`: `#D4A017`
- `background`: Warm cream `#F8F4EE`
- Font: Inter (400, 500, 600, 700 weights)

---

## WhatsApp Integration

Property detail screen builds a deep link:
```
whatsapp://send?phone=977XXXXXXXXXX&text=...
```
Falls back to `https://wa.me/977XXXXXXXXXX` on web. The contact number comes from `property.contactWhatsApp`.

---

## Deployment

The app is deployed via Replit. The Express backend serves a static marketing landing page at the root URL. The Expo app is distributed via Expo Go (QR code) or can be built into a standalone APK/IPA via EAS Build.

To publish: use Replit's "Publish" button — this deploys the Express backend. The Expo frontend is separate and is accessed by users via Expo Go scanning the QR code from Replit's URL bar.
