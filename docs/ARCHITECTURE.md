# CHRONOS Architecture Overview (Phase 1.5)

## Core Architectural Separation

CHRONOS strictly separates five independent concerns so the 3D renderer never owns historical business logic:

1. **Geography (`src/spatial/geoProjection.ts`):** Pure `(latitude, longitude) -> (x, z)` projection and artistic procedural elevation sampling for both `kenya` and `africa` scopes. Strictly independent of chronology. Events missing coordinates fall back deterministically to regional centroids with `isApproximateLocation = true`.
2. **Chronology (`src/chronology/dateUtils.ts`, `timeFilter.ts`, `src/spatial/timelineScale.ts`):** Handles deep-time prehistory (`Ma`, `ka`), negative BCE integers, positive CE integers, historical year-`0` exclusion, date precision (`exact`, `approximate`, `range`, `unknown`), range overlap filtering, and multi-scale deep-time scrubbing.
3. **Historical Relationships (`src/data/seed/*-relationships.json`):** Explicitly typed, source-backed directed edges. Rendered exclusively as survey arcs in `TemporalPathLayer.tsx`; never inferred from geographic or temporal proximity.
4. **Visual Layout (`src/spatial/coordinates.ts`):** Combines geographic anchors with chronological site-stacking (so co-located multi-period events at Mombasa or Nairobi separate cleanly along vertical strata) and deterministic LOD label budgeting.
5. **Application State (`src/store/useChronosStore.ts`):** Manages `mapScope`, time window, comparison period, memory traces, filters, selection, and one-shot camera commands.

## Data Preservation & Extensibility

`LocalJsonRepository` (`src/data/repository.ts`) merges modular seed files (`africa-events.json`, `kenya-events.json`, `africa-relationships.json`, `kenya-relationships.json`) and validates global ID uniqueness and referential integrity on load. Future phases can add additional national/regional JSON modules or swap in a FastAPI + PostgreSQL/PostGIS repository implementing `HistoricalDataRepository` without modifying the 3D engine or UI.
