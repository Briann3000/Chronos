import {
  AFRICAN_REGIONS,
  DATE_PRECISIONS,
  EVENT_CATEGORIES,
} from '../domain/constants';
import type {
  AfricanRegion,
  DatasetCoverageSummary,
  DatasetValidationResult,
  DatePrecision,
  EventCategory,
  HistoricalEvent,
  HistoricalRelationship,
} from '../domain/types';
import { validateHistoricalDataset } from '../domain/validation';
import { isKenyaEvent } from '../chronology/timeFilter';
import rawAfricaEvents from './seed/africa-events.json';
import rawAfricaRelationships from './seed/africa-relationships.json';
import rawKenyaEvents from './seed/kenya-events.json';
import rawKenyaRelationships from './seed/kenya-relationships.json';

export interface HistoricalDatasetPayload {
  events: HistoricalEvent[];
  relationships: HistoricalRelationship[];
  validation: DatasetValidationResult;
  coverage: DatasetCoverageSummary;
}

export function computeCoverageSummary(
  events: readonly HistoricalEvent[],
  relationships: readonly HistoricalRelationship[]
): DatasetCoverageSummary {
  const byRegion = Object.fromEntries(
    AFRICAN_REGIONS.map((r) => [r, 0])
  ) as Record<AfricanRegion, number>;
  const byCategory = Object.fromEntries(
    EVENT_CATEGORIES.map((c) => [c, 0])
  ) as Record<EventCategory, number>;
  const byPrecision = Object.fromEntries(
    DATE_PRECISIONS.map((p) => [p, 0])
  ) as Record<DatePrecision, number>;

  let kenyaEvents = 0;
  for (const event of events) {
    byRegion[event.region] += 1;
    byCategory[event.category] += 1;
    byPrecision[event.datePrecision] += 1;
    if (isKenyaEvent(event)) {
      kenyaEvents += 1;
    }
  }

  return {
    totalEvents: events.length,
    kenyaEvents,
    otherAfricanEvents: events.length - kenyaEvents,
    totalRelationships: relationships.length,
    byRegion,
    byCategory,
    byPrecision,
  };
}

/**
 * Data repository abstraction.
 * Phase 1.5 preserves all African seed data and merges modular Kenyan seed files.
 * Future phases can add additional country files or swap in a FastAPI/PostGIS backend.
 */
export interface HistoricalDataRepository {
  loadDataset(): Promise<HistoricalDatasetPayload>;
}

export class LocalJsonRepository implements HistoricalDataRepository {
  async loadDataset(): Promise<HistoricalDatasetPayload> {
    const mergedEvents = [...rawAfricaEvents, ...rawKenyaEvents];
    const mergedRelationships = [
      ...rawAfricaRelationships,
      ...rawKenyaRelationships,
    ];

    const validation = validateHistoricalDataset(mergedEvents, mergedRelationships);
    if (!validation.valid) {
      const summary = validation.issues
        .slice(0, 5)
        .map((i) => `${i.entityType}:${i.entityId}.${i.field} — ${i.message}`)
        .join('; ');
      throw new Error(`Historical dataset validation failed: ${summary}`);
    }

    const events = mergedEvents as HistoricalEvent[];
    const relationships = mergedRelationships as HistoricalRelationship[];

    return {
      events,
      relationships,
      validation,
      coverage: computeCoverageSummary(events, relationships),
    };
  }
}

export const defaultRepository: HistoricalDataRepository = new LocalJsonRepository();
