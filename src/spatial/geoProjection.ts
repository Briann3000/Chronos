import { REGION_META } from '../domain/constants';
import type { HistoricalEvent, MapScope } from '../domain/types';
import {
  AFRICA_MAINLAND_POLYGON,
  fbm2D,
  isPointInPolygon,
  LAKE_MALAWI_POLYGON,
  LAKE_TANGANYIKA_POLYGON,
  LAKE_TURKANA_POLYGON,
  LAKE_VICTORIA_POLYGON,
  MADAGASCAR_POLYGON,
  ridgedNoise2D,
  signedDistanceToPolygon,
} from './africaCoastline';
import type {
  ElevationSample,
  GeoBounds,
  TerrainPlaceLabel,
} from './types';

export const KENYA_GEO_BOUNDS: GeoBounds = {
  minLat: -5.15,
  maxLat: 5.45,
  minLon: 33.4,
  maxLon: 42.35,
  width: 66,
  depth: 74,
};

export const AFRICA_GEO_BOUNDS: GeoBounds = {
  minLat: -37.5,
  maxLat: 39.5,
  minLon: -22.0,
  maxLon: 55.5,
  width: 96,
  depth: 94,
};

export function getGeoBounds(scope: MapScope): GeoBounds {
  return scope === 'kenya' ? KENYA_GEO_BOUNDS : AFRICA_GEO_BOUNDS;
}

/**
 * Pure geographic projection: converts (latitude, longitude) into 3D horizontal
 * landscape coordinates (x, z) where West -> -X, East -> +X, North -> -Z, South -> +Z.
 * Strictly independent of chronology.
 */
export function latLonToXZ(
  latitude: number,
  longitude: number,
  scope: MapScope
): [number, number] {
  const bounds = getGeoBounds(scope);
  const clampedLon = Math.max(bounds.minLon, Math.min(bounds.maxLon, longitude));
  const clampedLat = Math.max(bounds.minLat, Math.min(bounds.maxLat, latitude));

  const nx = (clampedLon - bounds.minLon) / (bounds.maxLon - bounds.minLon);
  const nz = (bounds.maxLat - clampedLat) / (bounds.maxLat - bounds.minLat);

  const x = (nx - 0.5) * bounds.width;
  const z = (nz - 0.5) * bounds.depth;
  return [x, z];
}

export function xzToLatLon(
  x: number,
  z: number,
  scope: MapScope
): { latitude: number; longitude: number } {
  const bounds = getGeoBounds(scope);
  const nx = x / bounds.width + 0.5;
  const nz = z / bounds.depth + 0.5;
  const longitude = bounds.minLon + nx * (bounds.maxLon - bounds.minLon);
  const latitude = bounds.maxLat - nz * (bounds.maxLat - bounds.minLat);
  return { latitude, longitude };
}

/**
 * Resolves an event's geographic coordinates with explicit uncertainty handling.
 * Falls back cleanly to regional centroids when precise coordinates are unavailable.
 */
export function resolveEventCoordinates(event: HistoricalEvent): {
  latitude: number;
  longitude: number;
  isApproximateLocation: boolean;
} {
  const lat = event.latitude ?? event.location.latitude;
  const lon = event.longitude ?? event.location.longitude;

  if (
    typeof lat === 'number' &&
    Number.isFinite(lat) &&
    typeof lon === 'number' &&
    Number.isFinite(lon)
  ) {
    const isApprox =
      event.locationPrecision === 'approximate' ||
      event.locationPrecision === 'regional';
    return {
      latitude: lat,
      longitude: lon,
      isApproximateLocation: isApprox,
    };
  }

  const centroid = REGION_META[event.region].centroid;
  return {
    latitude: centroid.latitude,
    longitude: centroid.longitude,
    isApproximateLocation: true,
  };
}

function gaussian2D(
  lat: number,
  lon: number,
  cLat: number,
  cLon: number,
  sigmaLat: number,
  sigmaLon: number
): number {
  const dLat = (lat - cLat) / sigmaLat;
  const dLon = (lon - cLon) / sigmaLon;
  return Math.exp(-0.5 * (dLat * dLat + dLon * dLon));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Signed distance (degrees) inside continental Africa + Madagascar real coastline.
 */
export function africaLandMargin(lat: number, lon: number): number {
  const mainDist = signedDistanceToPolygon(lat, lon, AFRICA_MAINLAND_POLYGON);
  const madDist = signedDistanceToPolygon(lat, lon, MADAGASCAR_POLYGON);
  return Math.max(mainDist, madDist);
}

/**
 * Sculpted museum-relief elevation & biome model for Kenya (used by tests and fine Kenya detail).
 */
export function sampleKenyaElevation(
  lat: number,
  lon: number
): ElevationSample {
  const margin = signedDistanceToPolygon(lat, lon, AFRICA_MAINLAND_POLYGON);

  if (margin < -0.14) {
    return { height: -0.6, isWater: true, biome: 'ocean' };
  }
  if (margin < 0.08) {
    const cliffT = smoothstep(-0.14, 0.08, margin);
    return {
      height: -0.6 + cliffT * 1.25,
      isWater: false,
      isCliffEdge: true,
      biome: 'arid',
    };
  }

  if (
    isPointInPolygon(lat, lon, LAKE_VICTORIA_POLYGON) ||
    isPointInPolygon(lat, lon, LAKE_TURKANA_POLYGON)
  ) {
    return { height: 0.2, isWater: true, biome: 'lake' };
  }

  const coastalRise = smoothstep(0.08, 1.35, margin);
  let h = 0.65 + coastalRise * 0.8;

  const ridge = ridgedNoise2D(lon * 0.85, lat * 0.85, 3);
  const erosion = fbm2D(lon * 1.3, lat * 1.3, 4);

  h += 2.6 * gaussian2D(lat, lon, -0.35, 36.2, 1.55, 1.45);
  h += (4.8 + ridge * 1.1) * gaussian2D(lat, lon, -0.15, 37.31, 0.35, 0.35); // Mt. Kenya
  h += (2.9 + ridge * 0.6) * gaussian2D(lat, lon, -0.45, 36.68, 0.56, 0.24); // Aberdares
  h += (3.4 + ridge * 0.7) * gaussian2D(lat, lon, 1.13, 34.56, 0.35, 0.35); // Mt. Elgon
  h += 2.2 * gaussian2D(lat, lon, -0.35, 35.42, 0.85, 0.52); // Mau
  h += 1.9 * gaussian2D(lat, lon, 0.52, 35.15, 0.65, 0.4); // Nandi / Cherangani
  h += 3.2 * gaussian2D(lat, lon, -3.07, 37.35, 0.38, 0.38); // Kilimanjaro foothills

  // Great Rift Valley tectonic trough
  const riftCenterLon = 36.15 - (lat - 1.2) * 0.05;
  const riftLatMask =
    smoothstep(-2.5, -1.4, lat) * (1 - smoothstep(4.2, 5.1, lat));
  const distFromRift = Math.abs(lon - riftCenterLon);
  const riftTrough = Math.exp(-Math.pow(distFromRift / 0.3, 2)) * riftLatMask;
  const riftShoulders =
    Math.exp(-Math.pow((distFromRift - 0.56) / 0.22, 2)) * riftLatMask * 1.1;

  h = Math.max(0.45, h - riftTrough * 2.35 + riftShoulders + erosion * 0.35);

  let biome: ElevationSample['biome'] = 'savanna';
  if (h > 4.8) biome = 'peak';
  else if (h > 2.65) biome = 'highland';
  else if (riftTrough > 0.42 && h < 2.1) biome = 'rift';
  else if (lat > 1.35 || lon > 38.75) biome = 'arid';
  else if (lon < 35.5 && lat > -1.2 && lat < 0.8) biome = 'forest';

  return { height: h, isWater: false, biome };
}

/**
 * High-detail sculpted Continental Africa relief model using the real Africa + Madagascar
 * coastline polygons, real Great Lakes polygons, ridged mountain chains, and organic FBM erosion.
 */
export function sampleAfricaElevation(
  lat: number,
  lon: number
): ElevationSample {
  const margin = africaLandMargin(lat, lon);

  // 1. Dark carved basalt ocean bed with concentric stepped bathymetric shelves near coast
  if (margin < -0.32) {
    // Subtle physical stepped seabed shelf radiating out from the continent
    const oceanDist = Math.abs(margin);
    const shelf = Math.max(0, 1 - oceanDist / 9.0) * 0.18;
    return { height: -0.95 + shelf, isWater: true, biome: 'ocean' };
  }

  // 2. Crisp extruded beveled coastline cliff edge
  if (margin < 0.28) {
    const cliffT = smoothstep(-0.32, 0.28, margin);
    return {
      height: -0.78 + cliffT * 1.68,
      isWater: false,
      isCliffEdge: true,
      biome: 'arid',
    };
  }

  // 3. Real-polygon Great Lakes (recessed matte slate-blue)
  if (
    isPointInPolygon(lat, lon, LAKE_VICTORIA_POLYGON) ||
    isPointInPolygon(lat, lon, LAKE_TURKANA_POLYGON) ||
    isPointInPolygon(lat, lon, LAKE_TANGANYIKA_POLYGON) ||
    isPointInPolygon(lat, lon, LAKE_MALAWI_POLYGON)
  ) {
    return { height: 0.62, isWater: true, biome: 'lake' };
  }

  // Natural procedural ridge & erosion detail (crisp mountain spines & valleys)
  const ridge = ridgedNoise2D(lon * 0.16, lat * 0.16, 4);
  const fineErosion = fbm2D(lon * 0.34, lat * 0.34, 4);
  const broadTerrain = fbm2D(lon * 0.09, lat * 0.09, 3);

  // Base continental table
  let h = 0.92 + broadTerrain * 0.28;

  // Major sculpted mountain ranges & volcanic massifs
  const atlas = gaussian2D(lat, lon, 32.3, -4.2, 2.1, 6.2);
  const ethiopia = gaussian2D(lat, lon, 9.6, 38.6, 3.6, 3.1);
  const eastAfricaDome = gaussian2D(lat, lon, -0.5, 36.2, 4.4, 3.2);
  const mtKenya = gaussian2D(lat, lon, -0.15, 37.31, 0.85, 0.85);
  const kilimanjaro = gaussian2D(lat, lon, -3.07, 37.35, 0.9, 0.9);
  const drakensberg = gaussian2D(lat, lon, -28.0, 28.4, 4.2, 3.6);
  const hoggar = gaussian2D(lat, lon, 23.0, 5.8, 2.8, 3.8);
  const tibesti = gaussian2D(lat, lon, 21.0, 17.6, 2.6, 3.2);
  const cameroon = gaussian2D(lat, lon, 5.8, 10.4, 2.4, 1.9);
  const madagascarSpine = gaussian2D(lat, lon, -18.8, 47.2, 4.5, 1.3);

  h += atlas * (2.6 + ridge * 1.4);
  h += ethiopia * (3.6 + ridge * 1.6);
  h += eastAfricaDome * (2.1 + ridge * 0.9);
  h += mtKenya * 2.2;
  h += kilimanjaro * 2.1;
  h += drakensberg * (2.3 + ridge * 1.1);
  h += hoggar * (1.7 + ridge * 0.8);
  h += tibesti * (1.9 + ridge * 0.9);
  h += cameroon * (1.5 + ridge * 0.7);
  h += madagascarSpine * (1.6 + ridge * 0.6);

  // East African Rift Valley trench
  const riftTrough =
    Math.exp(-Math.pow((lon - 35.8) / 0.85, 2)) *
    smoothstep(-9, -2, lat) *
    (1 - smoothstep(4, 9, lat));
  h -= riftTrough * 1.15;

  // Congo Basin & Nile Valley depressions
  const congoMask = gaussian2D(lat, lon, -0.6, 20.8, 5.0, 5.4);
  h -= congoMask * 0.42;

  const nileTrough =
    Math.exp(-Math.pow((lon - (31.3 + Math.sin(lat * 0.25) * 0.8)) / 0.75, 2)) *
    smoothstep(12, 18, lat) *
    (1 - smoothstep(30, 32, lat));
  h -= nileTrough * 0.35;

  h = Math.max(0.75, h + fineErosion * 0.26);

  // Smooth natural biome classification with organic noise transition
  const ecoNoise = broadTerrain * 2.2;
  let biome: ElevationSample['biome'] = 'savanna';
  if (h > 4.2) {
    biome = 'peak';
  } else if (h > 2.35) {
    biome = 'highland';
  } else if (riftTrough > 0.45) {
    biome = 'rift';
  } else if (
    congoMask + ecoNoise * 0.08 > 0.28 ||
    (lat > -4.0 && lat < 6.0 && lon > 8.5 && lon < 28.5 && ecoNoise > -0.6)
  ) {
    biome = 'forest';
  } else if (
    lat + ecoNoise > 14.2 ||
    (lat > 1.5 && lon > 41.2) ||
    (lat < -18.5 && lon < 21.5)
  ) {
    biome = 'arid';
  }

  return { height: h, isWater: false, biome };
}

export function sampleLandscapeElevation(
  lat: number,
  lon: number,
  scope: MapScope
): ElevationSample {
  return scope === 'kenya'
    ? sampleKenyaElevation(lat, lon)
    : sampleAfricaElevation(lat, lon);
}

/**
 * Quiet cartographic geographic place markers for the 3D sculpted terrain.
 */
export function getTerrainPlaceLabels(scope: MapScope): TerrainPlaceLabel[] {
  const features: {
    id: string;
    label: string;
    kind: TerrainPlaceLabel['kind'];
    lat: number;
    lon: number;
    yLift: number;
  }[] =
    scope === 'kenya'
      ? [
          { id: 'geo-turkana', label: 'LAKE TURKANA', kind: 'water', lat: 3.55, lon: 36.12, yLift: 0.35 },
          { id: 'geo-rift', label: 'GREAT RIFT VALLEY', kind: 'region', lat: 0.9, lon: 36.15, yLift: 0.45 },
          { id: 'geo-mt-kenya', label: 'MT. KENYA', kind: 'peak', lat: -0.15, lon: 37.31, yLift: 0.7 },
          { id: 'geo-victoria', label: 'LAKE VICTORIA', kind: 'water', lat: -0.65, lon: 33.95, yLift: 0.35 },
          { id: 'geo-indian-ocean', label: 'INDIAN OCEAN', kind: 'coast', lat: -3.2, lon: 41.35, yLift: 0.3 },
        ]
      : [
          { id: 'geo-af-sahara', label: 'SAHARA', kind: 'region', lat: 23.8, lon: 11.5, yLift: 0.45 },
          { id: 'geo-af-nile', label: 'NILE VALLEY', kind: 'region', lat: 23.0, lon: 31.4, yLift: 0.45 },
          { id: 'geo-af-congo', label: 'CONGO BASIN', kind: 'region', lat: -1.2, lon: 21.5, yLift: 0.4 },
          { id: 'geo-af-indian', label: 'INDIAN OCEAN', kind: 'coast', lat: -16.0, lon: 47.5, yLift: 0.25 },
          { id: 'geo-af-atlantic', label: 'ATLANTIC OCEAN', kind: 'coast', lat: -12.0, lon: -7.5, yLift: 0.25 },
        ];

  return features.map((f) => {
    const [x, z] = latLonToXZ(f.lat, f.lon, scope);
    const sample = sampleLandscapeElevation(f.lat, f.lon, scope);
    return {
      id: f.id,
      label: f.label,
      kind: f.kind,
      position: [x, Math.max(0.1, sample.height) + f.yLift, z],
    };
  });
}
