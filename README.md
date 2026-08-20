# PharmaNear — دوا كريب

> **Morocco-only pharmacy finder.**
> Find pharmacies, pharmacies de garde, and medicine stock near you — powered entirely by real geographic data (OpenStreetMap + Geoapify), never hardcoded lists.

---

## What it is

A React Native / Expo mobile app targeting Morocco, with:

- **Map + list** views of nearby pharmacies from OpenStreetMap (Overpass API)
- **Pharmacies de garde** (night/day duty) sourced from community feeds, clearly labelled as such
- **Medicine catalogue** based on the CNOPS référentiel des médicaments
- **Favorites** persisted locally
- **Trilingual UI** — French (default), Arabic (RTL), English
- **Moroccan fusion design system** — zellige-inspired palette and card geometry without tourist-brochure aesthetics

---

## Data sources

| Layer | Source | Confidence | Notes |
|-------|--------|-----------|-------|
| Pharmacy locations | OpenStreetMap / Overpass API | community | Primary. ODbL license — attribution required (shown in Settings and map). Coverage varies by city. |
| Geocoding / autocomplete | Geoapify (primary) → Nominatim (fallback) | — | Geoapify free tier: 3,000 credits/day. Nominatim: max 1 req/s, real `User-Agent` required. |
| Pharmacies de garde | Community source(s) | community | **No official real-time API exists in Morocco.** Community sources wired through `DutyPharmacyProvider`. Always shows neutral "Source communautaire" badge, never the green verified badge. |
| Medicine catalogue | CNOPS référentiel (demo data in MVP) | community | Prices from 2021 — indicative only. Always show the "verify with pharmacist" disclaimer. |
| City/region list | Maroc_Regions_Villes_API (static seed) | — | Bundled at `src/data/moroccan-cities.ts` |

### Known data gaps

1. **No official government duty-pharmacy feed exists yet.** `data.gov.ma` has only a data request page, not a live API. Community scraper sources are used with explicit attribution; verified sources can be added to `DutyPharmacyProvider` when available.
2. **Medicine prices may be several years stale.** The CNOPS référentiel bundled here dates from ~2021. The "verify with pharmacist" notice is shown everywhere prices appear — this is by design, not a bug.
3. **OSM pharmacy coverage is thinner outside major cities.** The app handles sparse results gracefully (empty states, not blank screens).

---

## Setup

### Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- iOS: Xcode 15+ with Simulator
- Android: Android Studio or physical device

### Install

```bash
cd pharma_project
npm install
```

### API keys

Copy `.env.example` to `.env` and fill in:

```
GOOGLE_MAPS_API_KEY=   # Required for Android map basemap only
GEOAPIFY_API_KEY=      # Optional — enhances geocoding; fallback to Nominatim if empty
```

Add the Google Maps key to `app.json` under `expo.android.config.googleMaps.apiKey` before building for Android. Without it, the map basemap will be blank on Android (pharmacy markers still work — they use Overpass data, not Google).

To add the Geoapify key at runtime, pass it to `AppProvider`:

```tsx
// App.tsx
<AppProvider geoapifyKey="your-geoapify-key">
```

### Run

```bash
npm start          # Expo Go
npm run android    # Android emulator/device
npm run ios        # iOS simulator
```

---

## Architecture

```
src/
├── theme/              Design tokens (colors, typography, spacing)
├── types/              TypeScript interfaces (Pharmacy, Medicine, Duty, DataEnvelope)
├── localization/       i18next strings — fr (default), ar (RTL), en
├── utils/              haversine, normalization, formatting, debounce
├── data/               Seed data (Moroccan cities, demo medicine catalogue)
├── services/           CacheService, LocationService, GeocodingService, InventoryService
├── providers/
│   ├── pharmacy/       OverpassProvider → GeoapifyProvider (chain + fallback)
│   ├── duty/           DutyPharmacyProvider + CommunityDutySource
│   └── medicine/       MedicineCatalogueService + CNOPSCatalogueSource
├── hooks/              useLocation, useNearbyPharmacies, useFavorites, etc.
├── context/            AppContext (global state, service singletons)
├── components/         PharmacyCard, MedicineCard, DutyBadge, FilterChips, etc.
├── screens/            Map, List, PharmacyDetail, Duty, Medicines, Favorites, Settings
└── navigation/         RootNavigator (stack) + TabNavigator (5 tabs)
```

### Provider chain

```
PharmacyProviderChain
  → OverpassProvider (primary: Overpass API, OSM data)
  → GeoapifyProvider (secondary: only called if Overpass returns 0 results or fails)

DutyPharmacyProvider
  → CommunityDutySource(s) [confidence: "community"]
  → AdminVerifiedSource    [confidence: "verified"]    ← add when official data exists
  → PharmacySelfReportSource [confidence: "pharmacy"]  ← add for pharmacy claims flow

MedicineCatalogueService
  → CNOPSCatalogueSource   [demo in MVP, replace with real CNOPS import]
```

### Confidence + badge rules

| `confidence` | UI badge | When used |
|---|---|---|
| `verified` | Green "✓ Vérifié" | Admin cross-checked against Ordre des Pharmaciens bulletin |
| `pharmacy` | Teal "Signalé par la pharmacie" | Pharmacy self-reported via claimed account |
| `community` | Neutral gray "Source communautaire" | OSM, scrapers, community APIs — **default** |

**Test 6 (spec):** In any city where only community duty data exists, pharmacies must show the neutral badge and the disclaimer *"Ces horaires de garde proviennent d'une source communautaire…"* — never the green badge. `ConfidenceBadge` enforces this at the component level.

---

## Adding a real duty-pharmacy data source

1. Create a new class implementing the same interface as `CommunityDutySource`:

```typescript
class MyDutySource {
  async fetchDutyPharmacies(city: string, date: string): Promise<DutySchedule[]> { ... }
}
```

2. Set `confidence: 'community'` in the returned envelopes, or `'verified'` if you have confirmed official attribution.
3. Register it in `AppContext.tsx`:

```typescript
const dutyProvider = new DutyPharmacyProvider([new MyDutySource(...)]);
```

4. **Before production use:** confirm ToS / permission with the source maintainer. Do not silently scrape sites that forbid it.

---

## Replacing demo medicine data with real CNOPS data

1. Download the CNOPS référentiel XLSX from `data.gov.ma`
2. Convert to JSON (e.g., with `xlsx` npm package)
3. Replace `DEMO_MEDICINES` in `src/data/demo-medicines.ts` with the real array
4. Set `isDemo: false` and `source: 'community'` on each record (it remains 'community' since CNOPS hasn't published a real-time API)
5. Update `fetchedAt` to the actual download date

---

## Nominatim usage policy compliance

This app sends at most **1 request per second** to Nominatim (`nominatimThrottle()` in `GeocodingService.ts`) and includes a real `User-Agent` and `Referer` header identifying the app. Heavy geocoding uses Geoapify instead. See [OSM Nominatim Usage Policy](https://operations.osmfoundation.org/policies/nominatim/).

---

## OSM attribution

Required by the ODbL license. Attribution is shown:
- On the map screen (bottom attribution bar)
- In Settings → Data sources

Text: **"© OpenStreetMap contributors"** with license **ODbL**.

---

## Acceptance tests

| # | Test | Pass condition |
|---|------|---------------|
| 1 | Location permission | App requests permission; shows clear copy on deny |
| 2 | Nearby pharmacy search | Returns real OSM pharmacies within ~2km, sorted by distance |
| 3 | Pharmacy details | Name, address, phone, hours, directions, favorite — all functional |
| 4 | Medicine search | Returns results from CNOPS catalogue with price disclaimer visible |
| 5 | Favourites | Persists across app restart via AsyncStorage |
| 6 | Duty data honesty | City with only community duty data → neutral gray badge + disclaimer, NOT green verified badge |

---

## License

App code: MIT
Map data: © OpenStreetMap contributors, ODbL
Medicine data: CNOPS référentiel, ODbL
Geocoding: Geoapify (attribution required on free tier)
