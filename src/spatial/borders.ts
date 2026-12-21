import type { MapScope } from '../domain/types';
import { latLonToXZ, sampleLandscapeElevation } from './geoProjection';
import type { Vec3 } from './types';

export interface DrapedBorderPath {
  id: string;
  label: string;
  color: string;
  opacity: number;
  lineWidth: number;
  dashed?: boolean;
  points: Vec3[];
}

interface RawGeoPolyline {
  id: string;
  label: string;
  scopes: MapScope[];
  minYear: number;
  maxYear: number;
  color: string;
  opacity: number;
  lineWidth: number;
  dashed?: boolean;
  closed?: boolean;
  coords: [number, number][]; // [lat, lon]
}

const RAW_HISTORICAL_BORDERS: readonly RawGeoPolyline[] = [
  // Kenya territory outline (draped over mountains & Rift Valley)
  {
    id: 'border-kenya-outline',
    label: 'Kenya Territory Outline',
    scopes: ['kenya', 'africa'],
    minYear: 1895,
    maxYear: 2025,
    color: '#C5A059',
    opacity: 0.72,
    lineWidth: 1.5,
    closed: true,
    coords: [
      [4.62, 34.0],
      [4.65, 35.9],
      [4.18, 36.7],
      [3.52, 38.9],
      [3.95, 41.88],
      [1.65, 41.0],
      [-1.65, 41.55],
      [-2.27, 40.9],
      [-3.22, 40.12],
      [-4.05, 39.67],
      [-4.68, 39.2],
      [-3.08, 37.65],
      [-2.4, 36.45],
      [-1.0, 34.08],
      [0.25, 34.05],
      [1.15, 34.55],
      [2.9, 34.9],
    ],
  },
  // Swahili Coast maritime corridor (draped along littoral)
  {
    id: 'border-swahili-littoral',
    label: 'Swahili Maritime Littoral',
    scopes: ['kenya', 'africa'],
    minYear: 1000,
    maxYear: 1895,
    color: '#C5A059',
    opacity: 0.65,
    lineWidth: 1.4,
    dashed: true,
    coords: [
      [-1.65, 41.52],
      [-2.27, 40.9],
      [-3.22, 40.12],
      [-3.68, 39.78],
      [-4.05, 39.67],
      [-4.65, 39.22],
    ],
  },
  // Great Rift Valley Prehistoric Corridor (Kenya focus)
  {
    id: 'border-rift-corridor',
    label: 'East African Rift Corridor',
    scopes: ['kenya'],
    minYear: -3500000,
    maxYear: 1000,
    color: '#B85D43',
    opacity: 0.52,
    lineWidth: 1.2,
    dashed: true,
    coords: [
      [4.4, 35.95],
      [3.3, 36.05],
      [1.8, 36.12],
      [0.4, 36.15],
      [-0.7, 36.35],
      [-1.65, 36.45],
    ],
  },
  // Soft terracotta focus ring around Kenya in Continental Africa view
  {
    id: 'focus-ring-kenya',
    label: 'Kenya Focus Region',
    scopes: ['africa'],
    minYear: -3500000,
    maxYear: 2025,
    color: '#B85D43',
    opacity: 0.78,
    lineWidth: 1.8,
    closed: true,
    coords: [
      [5.4, 34.2],
      [5.5, 38.0],
      [4.4, 41.8],
      [0.5, 42.2],
      [-4.8, 40.2],
      [-5.1, 36.5],
      [-2.0, 33.6],
      [2.2, 33.7],
    ],
  },
  // Ancient Nile Valley corridor (Africa Atlas)
  {
    id: 'border-nile-corridor',
    label: 'Nile Valley Corridor',
    scopes: ['africa'],
    minYear: -3500,
    maxYear: 500,
    color: '#C5A059',
    opacity: 0.52,
    lineWidth: 1.25,
    coords: [
      [31.2, 31.1],
      [29.8, 31.25],
      [25.7, 32.6],
      [22.0, 31.4],
      [18.5, 31.8],
      [16.9, 33.7],
    ],
  },
  // West African Sahelian Empires belt (Mali / Songhai)
  {
    id: 'border-sahel-empires',
    label: 'Sahelian Trade & Imperial Belt',
    scopes: ['africa'],
    minYear: 1000,
    maxYear: 1650,
    color: '#C5A059',
    opacity: 0.5,
    lineWidth: 1.25,
    dashed: true,
    coords: [
      [11.4, -8.4],
      [14.0, -5.5],
      [16.75, -3.0],
      [16.3, -0.05],
      [13.5, 2.2],
    ],
  },
];

/**
 * Samples a geographic polyline densely onto the sculpted terrain mesh Y-elevation
 * (+0.08 vertical clearance to prevent z-fighting) so borders hug ridges and valleys.
 */
function drapePolylineOntoTerrain(
  coords: readonly [number, number][],
  scope: MapScope,
  closed = false
): Vec3[] {
  const ring = closed && coords.length > 1 ? [...coords, coords[0]] : coords;
  const sampled: Vec3[] = [];
  const subdivisionsPerSegment = scope === 'kenya' ? 10 : 8;

  for (let i = 0; i < ring.length - 1; i += 1) {
    const [latA, lonA] = ring[i];
    const [latB, lonB] = ring[i + 1];

    const steps = i === ring.length - 2 ? subdivisionsPerSegment : subdivisionsPerSegment - 1;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / subdivisionsPerSegment;
      const lat = latA + (latB - latA) * t;
      const lon = lonA + (lonB - lonA) * t;
      const [x, z] = latLonToXZ(lat, lon, scope);
      const elev = sampleLandscapeElevation(lat, lon, scope);
      sampled.push([x, Math.max(0.05, elev.height) + 0.08, z]);
    }
  }

  return sampled;
}

/**
 * Returns terrain-draped historical borders and focus rings filtered by scope and active time window.
 */
export function computeDrapedBorders(
  scope: MapScope,
  timeRange: [number, number]
): DrapedBorderPath[] {
  const [rangeStart, rangeEnd] = timeRange;

  return RAW_HISTORICAL_BORDERS.filter(
    (b) =>
      b.scopes.includes(scope) &&
      b.minYear <= rangeEnd &&
      b.maxYear >= rangeStart
  ).map((b) => ({
    id: b.id,
    label: b.label,
    color: b.color,
    opacity: b.opacity,
    lineWidth: b.lineWidth,
    dashed: b.dashed,
    points: drapePolylineOntoTerrain(b.coords, scope, b.closed),
  }));
}
