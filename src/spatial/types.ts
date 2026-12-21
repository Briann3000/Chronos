import type {
  HistoricalEvent,
  HistoricalRelationship,
  MapScope,
} from '../domain/types';

export type Vec3 = [number, number, number];

export interface GeoBounds {
  minLat: number;
  maxLat: number;
  minLon: number;
  maxLon: number;
  width: number;
  depth: number;
}

export type TerrainBiome =
  | 'ocean'
  | 'lake'
  | 'arid'
  | 'savanna'
  | 'forest'
  | 'rift'
  | 'highland'
  | 'peak';

export interface ElevationSample {
  height: number;
  isWater: boolean;
  isCliffEdge?: boolean;
  biome: TerrainBiome;
}

export type TemporalNodeState = 'active' | 'compare' | 'trace';

export interface SpatialEventNode {
  event: HistoricalEvent;
  /** Exact terrain surface anchor point (x, yGround, z). */
  groundPosition: Vec3;
  /** Sculptural landmark marker position (elevated above ground, stacked cleanly at shared sites). */
  position: Vec3;
  latitude: number;
  longitude: number;
  isApproximateLocation: boolean;
  stackIndex: number;
  stackTotal: number;
  temporalState: TemporalNodeState;
  /** True when the label passes LOD priority & spacing budget. */
  showDefaultLabel: boolean;
}

export interface SpatialRelationshipArc {
  relationship: HistoricalRelationship;
  start: Vec3;
  control: Vec3;
  end: Vec3;
}

export interface TerrainPlaceLabel {
  id: string;
  label: string;
  kind: 'region' | 'water' | 'peak' | 'coast';
  position: Vec3;
}

export interface LandscapeLayoutOptions {
  scope: MapScope;
  activeEventIds?: ReadonlySet<string>;
  compareEventIds?: ReadonlySet<string>;
  maxDefaultLabels?: number;
}
