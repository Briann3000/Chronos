import type {
  AfricanRegion,
  EventCategory,
  HistoricalEvent,
  MapScope,
} from '../domain/types';

export interface EventFilterCriteria {
  rangeStart: number;
  rangeEnd: number;
  activeCategories?: ReadonlySet<EventCategory> | null;
  activeRegions?: ReadonlySet<AfricanRegion> | null;
  mapScope?: MapScope;
  includeUnknownDates?: boolean;
  searchQuery?: string;
}

/**
 * Returns true if an event is geographically associated with Kenya.
 */
export function isKenyaEvent(
  event: Pick<HistoricalEvent, 'country' | 'location' | 'latitude' | 'longitude'>
): boolean {
  if (event.country && /kenya/i.test(event.country)) {
    return true;
  }
  if (event.location.modernCountry && /kenya/i.test(event.location.modernCountry)) {
    return true;
  }
  return false;
}

/**
 * Determines whether an event falls within or overlaps [rangeStart, rangeEnd].
 * Supports deep-time, BCE/CE, approximate dates, date ranges, and unknown dates.
 */
export function isEventInTimeRange(
  event: Pick<HistoricalEvent, 'startYear' | 'endYear' | 'datePrecision'>,
  rangeStart: number,
  rangeEnd: number,
  options: { includeUnknownDates?: boolean } = {}
): boolean {
  const minYear = Math.min(rangeStart, rangeEnd);
  const maxYear = Math.max(rangeStart, rangeEnd);

  if (event.datePrecision === 'unknown' || event.startYear === null) {
    return options.includeUnknownDates === true;
  }

  const effectiveEnd = event.endYear ?? event.startYear;
  return event.startYear <= maxYear && effectiveEnd >= minYear;
}

/**
 * Filters a collection of historical events by scope, time window, categories, regions, and search text.
 */
export function filterHistoricalEvents(
  events: readonly HistoricalEvent[],
  criteria: EventFilterCriteria
): HistoricalEvent[] {
  const normalizedQuery = criteria.searchQuery?.trim().toLowerCase() ?? '';

  return events.filter((event) => {
    if (criteria.mapScope === 'kenya' && !isKenyaEvent(event)) {
      return false;
    }

    if (
      !isEventInTimeRange(event, criteria.rangeStart, criteria.rangeEnd, {
        includeUnknownDates: criteria.includeUnknownDates,
      })
    ) {
      return false;
    }

    if (
      criteria.activeCategories &&
      criteria.activeCategories.size > 0 &&
      !criteria.activeCategories.has(event.category)
    ) {
      return false;
    }

    if (
      criteria.activeRegions &&
      criteria.activeRegions.size > 0 &&
      !criteria.activeRegions.has(event.region)
    ) {
      return false;
    }

    if (normalizedQuery.length > 0) {
      const entitiesText = event.entities?.join(' ') ?? '';
      const haystack = `${event.title} ${event.description} ${event.location.name} ${event.location.modernCountry ?? ''} ${event.country ?? ''} ${entitiesText} ${event.dateDisplay}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });
}
