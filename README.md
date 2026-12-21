# CHRONOS — Phase 1.5: The Historical Landscape & Kenyan History Expansion

**CHRONOS** is an interactive 3D historical exploration engine that presents human history as an explorable, geographically grounded sculptural relief landscape.

Phase 1.5 preserves **100% of the Phase 1 African dataset (49 events, 19 relationships)** while adding **50 deeply researched Kenyan historical events** and **30 documented relationships** (total: **99 events, 49 relationships**), and replaces the Phase 1 corridor grid with an artistic, museum-inspired **3D Historical Relief Landscape** (`Kenya Relief` ↔ `Africa Atlas`).

---

## Technology Stack

- **Frontend:** React 19, TypeScript, Vite
- **3D Engine:** Three.js, React Three Fiber (`@react-three/fiber`), Drei (`@react-three/drei`)
- **State Management:** Zustand
- **Styling & Motion:** Tailwind CSS v4, Framer Motion, Lucide Icons
- **Testing:** Vitest, jsdom, React Testing Library

---

## Getting Started

```bash
npm install
npm run dev
```

### Verification Commands

```bash
npm run typecheck   # TypeScript strict check
npm test            # Run all Vitest suites
npm run build       # Production bundle verification
```

---

## Key Capabilities (Phase 1.5)

- **Dual-Scope Historical Landscape (`src/spatial/geoProjection.ts`, `src/engine/LandscapeTerrain.tsx`):**
  - **Kenya Relief (Default):** Sculpted artistic relief inspired by Kenya's real physiography—Great Rift Valley trough, Central & Western Highlands (Mount Kenya, Aberdare Range, Mount Elgon, Mau), Lake Turkana, Lake Victoria shoreline, and the Swahili Indian Ocean littoral.
  - **Africa Atlas (One-Click Toggle):** Sculpted continental relief displaying all 99 events (49 preserved African + 50 new Kenyan events) at their real latitude/longitude.
- **Comprehensive Kenyan Historical Coverage (`src/data/seed/kenya-events.json`):**
  - Prehistory & Early Human History (Lomekwi 3, Koobi Fora, Turkana Boy, Olorgesailie, Panga ya Saidi, Nataruk)
  - Early Societies & Settlement (Pastoral Neolithic, Namoratunga, Ironworking/Bantu settlement, Sirikwa hollows, Thimlich Ohinga)
  - Coastal & Indian Ocean History (Gedi, Lamu Old Town, Zheng He at Malindi, Fort Jesus, Mazrui Mombasa, Omani consolidation)
  - Inland Societies & Political Formations (Luo Winam settlement, Kikuyu highlands, Wanga Kingdom, Maasai Rift pastoralism, Kamba long-distance trade, Nandi/Kalenjin polities)
  - Nineteenth Century, Colonial Period (1895–1960), Independence & Nation-Building (1960–2001), and Contemporary Kenya (2002–Present)
- **Deep-Time Chronology & Period Comparison:**
  - Multi-scale scrubber spanning `3.3 Ma` through `2025 CE`, era presets, contextual stepping, **Memory Traces** toggle, and side-by-side **Period Comparison** mode.
- **Archaeological Museum & Atlas Visual Identity:**
  - Matte basalt (`#1B1916` / `#24221E`), aged parchment (`#E8DFCE` / `#B8A17B`), terracotta (`#98664A`), sage (`#777C62`), slate blue (`#536C78`), and antique gold (`#D1B66E`) paired with editorial serif (`Cormorant Garamond`) typography.

---

## How to Add New Historical Events

1. Add entries to `src/data/seed/kenya-events.json`, `src/data/seed/africa-events.json`, or a new country seed file merged in `src/data/repository.ts`.
2. Provide valid `id`, `title`, `description`, `startYear` (negative for BCE/deep time, positive for CE, or `null` when `datePrecision === "unknown"`), `dateDisplay`, `datePrecision`, `category`, `region`, `location`, optional `latitude`/`longitude`, `locationPrecision`, `entities`, `evidenceNotes`, and verifiable `sources`.
3. Run `npm test` to verify full schema, date, relationship, and geographic integrity automatically.
