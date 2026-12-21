/**
 * Real-world simplified continental polygons ([lat, lon] in degrees) for
 * Africa, Madagascar, and the major African Great Lakes.
 * Used for sharp coastline silhouettes, beveled cliff edges, and concentric
 * bathymetric contour rings without external map tiles.
 */

export const AFRICA_MAINLAND_POLYGON: readonly [number, number][] = [
  // Mediterranean & North Africa (West to East)
  [35.8, -5.8],  // Tangier
  [35.2, -2.9],  // Rif coast
  [36.8, 3.0],   // Algiers
  [37.2, 9.9],   // Bizerte / Carthage
  [35.8, 10.9],  // Gulf of Hammamet
  [33.8, 10.9],  // Gulf of Gabes
  [32.9, 13.2],  // Tripoli
  [31.2, 16.5],  // Gulf of Sidra
  [32.1, 20.1],  // Benghazi
  [32.8, 22.6],  // Cyrenaica
  [31.5, 25.2],  // Sallum
  [31.2, 29.9],  // Alexandria
  [31.5, 32.3],  // Port Said / Suez
  // Red Sea & Horn of Africa
  [29.9, 32.6],  // Suez
  [27.8, 33.6],  // Hurghada
  [24.0, 35.5],  // Ras Banas
  [20.0, 37.2],  // Port Sudan
  [15.6, 39.5],  // Massawa / Eritrea
  [12.7, 43.3],  // Bab el-Mandeb / Djibouti
  [11.5, 43.2],  // Gulf of Tadjoura
  [10.5, 45.0],  // Berbera
  [11.9, 51.3],  // Cape Guardafui (Horn tip)
  [9.5, 50.8],   // Puntland
  [4.5, 48.0],   // Central Somalia
  [2.0, 45.3],   // Mogadishu
  [-0.3, 42.5],  // Kismayo
  // East Africa & Swahili Coast (Kenya, Tanzania, Mozambique)
  [-1.7, 41.5],  // Kiunga / Lamu north
  [-2.3, 40.9],  // Lamu
  [-3.2, 40.1],  // Malindi
  [-4.1, 39.7],  // Mombasa
  [-5.1, 39.1],  // Tanga
  [-6.8, 39.3],  // Dar es Salaam
  [-9.0, 39.5],  // Kilwa
  [-10.5, 40.5], // Cape Delgado
  [-14.5, 40.7], // Nacala / Mozambique Island
  [-17.5, 38.0], // Quelimane
  [-19.8, 34.8], // Beira / Sofala
  [-23.9, 35.4], // Inhambane
  [-26.0, 32.9], // Maputo
  // Southern Africa & Cape
  [-29.9, 31.0], // Durban
  [-33.0, 27.9], // East London
  [-34.0, 25.6], // Gqeberha
  [-34.8, 20.0], // Cape Agulhas
  [-33.9, 18.4], // Cape Town
  [-28.6, 16.5], // Orange River mouth
  [-22.9, 14.5], // Walvis Bay
  [-17.3, 11.8], // Cunene / Namibia-Angola
  // Central & West Africa Atlantic Coast
  [-12.6, 13.4], // Benguela
  [-8.8, 13.2],  // Luanda
  [-6.0, 12.3],  // Congo River mouth
  [-3.5, 10.6],  // Gabon south
  [0.4, 9.4],    // Libreville
  [3.9, 9.7],    // Douala / Cameroon bight
  [4.4, 7.0],    // Niger Delta
  [6.4, 3.4],    // Lagos
  [5.6, -0.2],   // Accra
  [4.7, -2.1],   // Cape Three Points
  [5.2, -4.0],   // Abidjan
  [4.4, -7.7],   // Cape Palmas
  [6.3, -10.8],  // Monrovia
  [8.5, -13.3],  // Freetown
  [11.8, -16.2], // Guinea-Bissau
  [14.7, -17.5], // Dakar / Cap-Vert
  [18.1, -16.0], // Nouakchott
  [21.0, -17.0], // Cap Blanc
  [27.2, -13.2], // Western Sahara
  [30.4, -9.6],  // Agadir
  [33.6, -7.6],  // Casablanca
];

export const MADAGASCAR_POLYGON: readonly [number, number][] = [
  [-12.0, 49.3],
  [-13.5, 50.0],
  [-15.7, 50.4],
  [-18.2, 49.4],
  [-21.5, 48.3],
  [-25.1, 46.9],
  [-25.6, 45.1],
  [-23.4, 43.7],
  [-20.3, 44.3],
  [-17.2, 44.0],
  [-15.7, 46.3],
  [-13.4, 48.3],
];

export const LAKE_VICTORIA_POLYGON: readonly [number, number][] = [
  [0.4, 32.5],
  [0.35, 33.9],
  [-0.1, 34.75],
  [-1.0, 34.0],
  [-2.5, 33.8],
  [-2.8, 32.6],
  [-2.2, 31.7],
  [-0.9, 31.7],
];

export const LAKE_TURKANA_POLYGON: readonly [number, number][] = [
  [4.55, 35.95],
  [4.4, 36.25],
  [3.4, 36.3],
  [2.45, 36.65],
  [2.35, 36.35],
  [3.35, 35.9],
];

export const LAKE_TANGANYIKA_POLYGON: readonly [number, number][] = [
  [-3.35, 29.2],
  [-3.5, 29.55],
  [-5.1, 29.75],
  [-6.8, 30.35],
  [-8.75, 31.15],
  [-8.7, 30.65],
  [-6.9, 29.7],
  [-5.0, 29.15],
];

export const LAKE_MALAWI_POLYGON: readonly [number, number][] = [
  [-9.5, 34.1],
  [-9.8, 34.55],
  [-11.8, 34.95],
  [-14.3, 35.25],
  [-14.2, 34.75],
  [-12.0, 34.25],
];

export function isPointInPolygon(
  lat: number,
  lon: number,
  poly: readonly [number, number][]
): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const yi = poly[i][0];
    const xi = poly[i][1];
    const yj = poly[j][0];
    const xj = poly[j][1];

    const intersect =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function pointToSegmentDistSq(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return (px - ax) * (px - ax) + (py - ay) * (py - ay);
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
  const projX = ax + t * dx;
  const projY = ay + t * dy;
  return (px - projX) * (px - projX) + (py - projY) * (py - projY);
}

/**
 * Signed distance in degrees from (lat, lon) to a closed polygon:
 * Positive = inside landmass, Negative = outside (ocean).
 */
export function signedDistanceToPolygon(
  lat: number,
  lon: number,
  poly: readonly [number, number][]
): number {
  let minDistSq = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const dSq = pointToSegmentDistSq(
      lon,
      lat,
      poly[j][1],
      poly[j][0],
      poly[i][1],
      poly[i][0]
    );
    if (dSq < minDistSq) minDistSq = dSq;
  }
  const dist = Math.sqrt(minDistSq);
  return isPointInPolygon(lat, lon, poly) ? dist : -dist;
}

/**
 * Fast deterministic 2D value noise + FBM for crisp natural mountain ridges & erosion detail.
 */
function hash2(ix: number, iy: number): number {
  const n = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

export function fbm2D(x: number, y: number, octaves = 4): number {
  let value = 0;
  let amplitude = 0.5;
  let freq = 1;
  for (let i = 0; i < octaves; i += 1) {
    value += amplitude * (valueNoise2D(x * freq, y * freq) * 2 - 1);
    freq *= 2.05;
    amplitude *= 0.5;
  }
  return value;
}

/**
 * Ridged multifractal noise for sharp mountain spines (Atlas, Ethiopian Highlands, Rift escarpments).
 */
export function ridgedNoise2D(x: number, y: number, octaves = 3): number {
  let value = 0;
  let amplitude = 0.55;
  let freq = 1;
  for (let i = 0; i < octaves; i += 1) {
    const n = 1 - Math.abs(valueNoise2D(x * freq, y * freq) * 2 - 1);
    value += amplitude * n * n;
    freq *= 2.1;
    amplitude *= 0.5;
  }
  return value;
}
