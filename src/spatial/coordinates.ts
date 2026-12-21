import type {
  HistoricalEvent,
  HistoricalRelationship,
  MapScope,
} from '../domain/types';
import { getEventAnchorYear } from '../chronology/dateUtils';
import { isKenyaEvent } from '../chronology/timeFilter';
import {
  latLonToXZ,
  resolveEventCoordinates,
  sampleLandscapeElevation,
} from './geoProjection';
import type {
  LandscapeLayoutOptions,
  SpatialEventNode,
  SpatialRelationshipArc,
  TemporalNodeState,
  Vec3,
} from './types';

export interface RegionalClusterNode {
  id: string;
  label: string;
  subtitle: string;
  count: number;
  eventIds: string[];
  groundPosition: Vec3;
  position: Vec3;
  hasActiveEvents: boolean;
  hasCompareEvents: boolean;
}

const BASE_PIN_HEIGHT = 0.72;
const STACK_VERTICAL_STEP = 0.78;
const GOLDEN_ANGLE = 2.399963229728653;

function distance2D(ax: number, az: number, bx: number, bz: number): number {
  return Math.hypot(ax - bx, az - bz);
}

function distance3D(a: Vec3, b: Vec3): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

/**
 * Computes the base ground position for a single historical event on the landscape.
 * Strictly geographic — independent of chronology.
 */
export function computeGeographicAnchor(
  event: HistoricalEvent,
  scope: MapScope
): {
  groundPosition: Vec3;
  latitude: number;
  longitude: number;
  isApproximateLocation: boolean;
} {
  const { latitude, longitude, isApproximateLocation } =
    resolveEventCoordinates(event);
  const [x, z] = latLonToXZ(latitude, longitude, scope);
  const sample = sampleLandscapeElevation(latitude, longitude, scope);
  const yGround = Math.max(0.15, sample.height);

  return {
    groundPosition: [x, yGround, z],
    latitude,
    longitude,
    isApproximateLocation,
  };
}

interface KenyaRegionalBucketDef {
  id: string;
  label: string;
  subtitle: string;
  latitude: number;
  longitude: number;
}

const KENYA_REGIONAL_BUCKETS: readonly KenyaRegionalBucketDef[] = [
  {
    id: 'cluster-kenya-turkana',
    label: 'Turkana Basin',
    subtitle: 'Prehistory & Northern Rift',
    latitude: 3.7,
    longitude: 35.95,
  },
  {
    id: 'cluster-kenya-rift-west',
    label: 'Rift Valley & West',
    subtitle: 'Highlands, Lakes & Polities',
    latitude: 0.05,
    longitude: 35.0,
  },
  {
    id: 'cluster-kenya-central',
    label: 'Central Highlands',
    subtitle: 'Nairobi, Mt. Kenya & Nationhood',
    latitude: -1.1,
    longitude: 36.95,
  },
  {
    id: 'cluster-kenya-coast',
    label: 'Swahili Coast',
    subtitle: 'Mombasa, Malindi, Gedi & Lamu',
    latitude: -3.35,
    longitude: 39.85,
  },
];

function assignKenyaRegionalBucket(event: HistoricalEvent): KenyaRegionalBucketDef {
  const { latitude, longitude } = resolveEventCoordinates(event);
  if (latitude >= 2.0) return KENYA_REGIONAL_BUCKETS[0]; // Turkana Basin
  if (longitude >= 38.15) return KENYA_REGIONAL_BUCKETS[3]; // Swahili Coast
  if (longitude <= 36.48) return KENYA_REGIONAL_BUCKETS[1]; // Rift Valley & West
  return KENYA_REGIONAL_BUCKETS[2]; // Central Highlands & Nairobi
}

/**
 * In continental Africa Atlas mode, collapses the 53 Kenyan events into 4 clean,
 * non-overlapping regional museum landmarks with event count badges.
 * Clicking any cluster zooms into Kenya Relief to explore individual sites.
 */
export function computeContinentalKenyaClusters(
  events: readonly HistoricalEvent[],
  options: {
    activeEventIds?: ReadonlySet<string>;
    compareEventIds?: ReadonlySet<string>;
  }
): {
  clusters: RegionalClusterNode[];
  clusteredEventIds: Set<string>;
} {
  const grouped = new Map<string, { def: KenyaRegionalBucketDef; events: HistoricalEvent[] }>();
  const clusteredEventIds = new Set<string>();

  for (const event of events) {
    if (!isKenyaEvent(event)) continue;
    const def = assignKenyaRegionalBucket(event);
    const entry = grouped.get(def.id) ?? { def, events: [] };
    entry.events.push(event);
    grouped.set(def.id, entry);
    clusteredEventIds.add(event.id);
  }

  const clusters: RegionalClusterNode[] = [];
  for (const { def, events: bucketEvents } of grouped.values()) {
    const activeCount = options.activeEventIds
      ? bucketEvents.filter((e) => options.activeEventIds!.has(e.id)).length
      : bucketEvents.length;
    const compareCount = options.compareEventIds
      ? bucketEvents.filter((e) => options.compareEventIds!.has(e.id)).length
      : 0;

    if (activeCount === 0 && compareCount === 0) continue;

    const [x, z] = latLonToXZ(def.latitude, def.longitude, 'africa');
    const sample = sampleLandscapeElevation(def.latitude, def.longitude, 'africa');
    const yGround = Math.max(0.25, sample.height);

    clusters.push({
      id: def.id,
      label: def.label,
      subtitle: def.subtitle,
      count: activeCount > 0 ? activeCount : compareCount,
      eventIds: bucketEvents.map((e) => e.id),
      groundPosition: [x, yGround, z],
      position: [x, yGround + 1.15, z],
      hasActiveEvents: activeCount > 0,
      hasCompareEvents: compareCount > 0,
    });
  }

  return { clusters, clusteredEventIds };
}

/**
 * Computes full 3D landscape placement for a set of historical events:
 * 1. Projects every event to its geographic (x, z) and sculpted terrain height yGround.
 * 2. Groups co-located sites and arranges multi-period events in low-profile chronological
 *    stacks with gentle spiral offsets so markers stay grounded and individually pickable.
 * 3. Applies strict collision-avoidance label budgeting so basalt pill labels never overlap.
 */
export function computeLandscapeNodes(
  events: readonly HistoricalEvent[],
  options: LandscapeLayoutOptions
): SpatialEventNode[] {
  const {
    scope,
    activeEventIds,
    compareEventIds,
    maxDefaultLabels = scope === 'kenya' ? 10 : 12,
  } = options;

  const clusterRadius = scope === 'kenya' ? 1.35 : 2.1;

  const sorted = [...events].sort((a, b) => {
    const ya = getEventAnchorYear(a) ?? -9_000_000;
    const yb = getEventAnchorYear(b) ?? -9_000_000;
    if (ya !== yb) return ya - yb;
    return a.id.localeCompare(b.id);
  });

  const anchored = sorted.map((event) => ({
    event,
    ...computeGeographicAnchor(event, scope),
  }));

  const clusters: (typeof anchored)[] = [];
  for (const item of anchored) {
    let matchedCluster: (typeof anchored) | null = null;
    for (const cluster of clusters) {
      const rep = cluster[0];
      if (
        distance2D(
          item.groundPosition[0],
          item.groundPosition[2],
          rep.groundPosition[0],
          rep.groundPosition[2]
        ) < clusterRadius
      ) {
        matchedCluster = cluster;
        break;
      }
    }
    if (matchedCluster) {
      matchedCluster.push(item);
    } else {
      clusters.push([item]);
    }
  }

  const stackStep = scope === 'kenya' ? STACK_VERTICAL_STEP : 0.48;
  const maxStackHeight = scope === 'kenya' ? 6.4 : 4.2;

  const nodes: SpatialEventNode[] = [];
  for (const cluster of clusters) {
    const stackTotal = cluster.length;
    cluster.forEach((item, stackIndex) => {
      const [gx, gy, gz] = item.groundPosition;
      const radialSpread =
        stackTotal > 1
          ? Math.min(scope === 'kenya' ? 1.45 : 1.9, 0.42 + stackIndex * 0.16)
          : 0;
      const angle = stackIndex * GOLDEN_ANGLE;
      const dx = stackIndex === 0 ? 0 : Math.cos(angle) * radialSpread;
      const dz = stackIndex === 0 ? 0 : Math.sin(angle) * radialSpread;
      const dy =
        BASE_PIN_HEIGHT + Math.min(maxStackHeight, stackIndex * stackStep);

      let temporalState: TemporalNodeState = 'active';
      if (activeEventIds && !activeEventIds.has(item.event.id)) {
        if (compareEventIds && compareEventIds.has(item.event.id)) {
          temporalState = 'compare';
        } else {
          temporalState = 'trace';
        }
      }

      nodes.push({
        event: item.event,
        groundPosition: [gx, gy, gz],
        position: [gx + dx, gy + dy, gz + dz],
        latitude: item.latitude,
        longitude: item.longitude,
        isApproximateLocation: item.isApproximateLocation,
        stackIndex,
        stackTotal,
        temporalState,
        showDefaultLabel: false,
      });
    });
  }

  // Strict spatial collision avoidance for compact basalt pill labels
  const minLabelSpacing = scope === 'kenya' ? 9.5 : 11.5;
  const labeledPositions: Vec3[] = [];
  const labelCandidates = [...nodes]
    .filter((n) => n.temporalState !== 'trace')
    .sort((a, b) => {
      const scoreA =
        (a.stackIndex === a.stackTotal - 1 ? 2 : 0) +
        (a.event.significance ? 1 : 0);
      const scoreB =
        (b.stackIndex === b.stackTotal - 1 ? 2 : 0) +
        (b.event.significance ? 1 : 0);
      if (scoreA !== scoreB) return scoreB - scoreA;
      return a.event.id.localeCompare(b.event.id);
    });

  for (const candidate of labelCandidates) {
    if (labeledPositions.length >= maxDefaultLabels) break;
    const tooClose = labeledPositions.some(
      (pos) =>
        distance2D(pos[0], pos[2], candidate.position[0], candidate.position[2]) <
        minLabelSpacing
    );
    if (!tooClose) {
      candidate.showDefaultLabel = true;
      labeledPositions.push(candidate.position);
    }
  }

  return nodes;
}

/**
 * Computes subtle quadratic Bezier survey arcs for explicitly documented relationships.
 */
export function computeRelationshipArcs(
  relationships: readonly HistoricalRelationship[],
  nodeById: ReadonlyMap<string, SpatialEventNode>
): SpatialRelationshipArc[] {
  const arcs: SpatialRelationshipArc[] = [];

  for (const relationship of relationships) {
    const sourceNode = nodeById.get(relationship.sourceEventId);
    const targetNode = nodeById.get(relationship.targetEventId);
    if (!sourceNode || !targetNode) continue;

    const start = sourceNode.position;
    const end = targetNode.position;
    const dist = distance3D(start, end);
    const lift = Math.min(7.5, Math.max(1.5, dist * 0.2));

    const control: Vec3 = [
      (start[0] + end[0]) / 2,
      Math.max(start[1], end[1]) + lift,
      (start[2] + end[2]) / 2,
    ];

    arcs.push({
      relationship,
      start,
      control,
      end,
    });
  }

  return arcs;
}
