import {
  AFRICAN_REGIONS,
  DATE_PRECISIONS,
  EVENT_CATEGORIES,
  LOCATION_PRECISIONS,
  RELATIONSHIP_TYPES,
  SOURCE_TYPES,
} from './constants';
import type {
  AfricanRegion,
  DatasetValidationResult,
  DatePrecision,
  EventCategory,
  HistoricalEvent,
  HistoricalRelationship,
  LocationPrecision,
  RelationshipType,
  SourceType,
  ValidationIssue,
} from './types';

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidHistoricalYearInt(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    Number.isInteger(value) &&
    value !== 0
  );
}

function validateSources(
  sources: unknown,
  entityType: 'event' | 'relationship',
  entityId: string,
  issues: ValidationIssue[]
): void {
  if (!Array.isArray(sources) || sources.length === 0) {
    issues.push({
      entityType,
      entityId,
      field: 'sources',
      message: 'At least one supporting historical source is required.',
    });
    return;
  }

  sources.forEach((src, index) => {
    if (!src || typeof src !== 'object') {
      issues.push({
        entityType,
        entityId,
        field: `sources[${index}]`,
        message: 'Source entry must be an object.',
      });
      return;
    }

    const record = src as Record<string, unknown>;
    if (!isNonEmptyString(record.id)) {
      issues.push({
        entityType,
        entityId,
        field: `sources[${index}].id`,
        message: 'Source id is required.',
      });
    }
    if (!isNonEmptyString(record.title)) {
      issues.push({
        entityType,
        entityId,
        field: `sources[${index}].title`,
        message: 'Source title is required.',
      });
    }
    if (!isNonEmptyString(record.authorOrInstitution)) {
      issues.push({
        entityType,
        entityId,
        field: `sources[${index}].authorOrInstitution`,
        message: 'Source author or institution is required.',
      });
    }
    if (!SOURCE_TYPES.includes(record.type as SourceType)) {
      issues.push({
        entityType,
        entityId,
        field: `sources[${index}].type`,
        message: `Invalid source type "${String(record.type)}".`,
      });
    }
  });
}

export function validateHistoricalEvent(event: unknown): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!event || typeof event !== 'object') {
    issues.push({
      entityType: 'event',
      entityId: '(unknown)',
      field: 'root',
      message: 'Historical event must be an object.',
    });
    return issues;
  }

  const record = event as Record<string, unknown>;
  const entityId = isNonEmptyString(record.id) ? record.id : '(missing-id)';

  if (!isNonEmptyString(record.id)) {
    issues.push({
      entityType: 'event',
      entityId,
      field: 'id',
      message: 'Event id is required and must be a non-empty string.',
    });
  }

  if (!isNonEmptyString(record.title)) {
    issues.push({
      entityType: 'event',
      entityId,
      field: 'title',
      message: 'Event title is required.',
    });
  }

  if (!isNonEmptyString(record.description)) {
    issues.push({
      entityType: 'event',
      entityId,
      field: 'description',
      message: 'Event description is required.',
    });
  }

  if (!isNonEmptyString(record.dateDisplay)) {
    issues.push({
      entityType: 'event',
      entityId,
      field: 'dateDisplay',
      message: 'Event dateDisplay is required.',
    });
  }

  const precision = record.datePrecision as DatePrecision;
  if (!DATE_PRECISIONS.includes(precision)) {
    issues.push({
      entityType: 'event',
      entityId,
      field: 'datePrecision',
      message: `Invalid datePrecision "${String(record.datePrecision)}".`,
    });
  } else if (precision === 'unknown') {
    if (record.startYear !== null && record.startYear !== undefined) {
      issues.push({
        entityType: 'event',
        entityId,
        field: 'startYear',
        message: 'startYear must be null when datePrecision is "unknown".',
      });
    }
    if (record.endYear !== undefined) {
      issues.push({
        entityType: 'event',
        entityId,
        field: 'endYear',
        message: 'endYear must be omitted when datePrecision is "unknown".',
      });
    }
  } else {
    if (!isValidHistoricalYearInt(record.startYear)) {
      issues.push({
        entityType: 'event',
        entityId,
        field: 'startYear',
        message: 'startYear must be a non-zero integer (negative for BCE, positive for CE).',
      });
    }

    if (record.endYear !== undefined) {
      if (!isValidHistoricalYearInt(record.endYear)) {
        issues.push({
          entityType: 'event',
          entityId,
          field: 'endYear',
          message: 'endYear must be a non-zero integer when provided.',
        });
      } else if (
        isValidHistoricalYearInt(record.startYear) &&
        record.endYear < record.startYear
      ) {
        issues.push({
          entityType: 'event',
          entityId,
          field: 'endYear',
          message: 'endYear cannot be earlier than startYear.',
        });
      }
    } else if (precision === 'range') {
      issues.push({
        entityType: 'event',
        entityId,
        field: 'endYear',
        message: 'endYear is required when datePrecision is "range".',
      });
    }
  }

  if (!EVENT_CATEGORIES.includes(record.category as EventCategory)) {
    issues.push({
      entityType: 'event',
      entityId,
      field: 'category',
      message: `Invalid category "${String(record.category)}".`,
    });
  }

  if (!AFRICAN_REGIONS.includes(record.region as AfricanRegion)) {
    issues.push({
      entityType: 'event',
      entityId,
      field: 'region',
      message: `Invalid region "${String(record.region)}".`,
    });
  }

  if (
    record.locationPrecision !== undefined &&
    !LOCATION_PRECISIONS.includes(record.locationPrecision as LocationPrecision)
  ) {
    issues.push({
      entityType: 'event',
      entityId,
      field: 'locationPrecision',
      message: `Invalid locationPrecision "${String(record.locationPrecision)}".`,
    });
  }

  if (record.entities !== undefined) {
    if (
      !Array.isArray(record.entities) ||
      !record.entities.every((item) => isNonEmptyString(item))
    ) {
      issues.push({
        entityType: 'event',
        entityId,
        field: 'entities',
        message: 'entities must be an array of non-empty strings when provided.',
      });
    }
  }

  if (!record.location || typeof record.location !== 'object') {
    issues.push({
      entityType: 'event',
      entityId,
      field: 'location',
      message: 'Event location object is required.',
    });
  } else {
    const loc = record.location as Record<string, unknown>;
    if (!isNonEmptyString(loc.name)) {
      issues.push({
        entityType: 'event',
        entityId,
        field: 'location.name',
        message: 'Location name is required.',
      });
    }
    if (!AFRICAN_REGIONS.includes(loc.region as AfricanRegion)) {
      issues.push({
        entityType: 'event',
        entityId,
        field: 'location.region',
        message: `Invalid location region "${String(loc.region)}".`,
      });
    }
  }

  if (record.latitude !== undefined) {
    if (
      typeof record.latitude !== 'number' ||
      !Number.isFinite(record.latitude) ||
      record.latitude < -90 ||
      record.latitude > 90
    ) {
      issues.push({
        entityType: 'event',
        entityId,
        field: 'latitude',
        message: 'latitude must be a number between -90 and 90.',
      });
    }
  }

  if (record.longitude !== undefined) {
    if (
      typeof record.longitude !== 'number' ||
      !Number.isFinite(record.longitude) ||
      record.longitude < -180 ||
      record.longitude > 180
    ) {
      issues.push({
        entityType: 'event',
        entityId,
        field: 'longitude',
        message: 'longitude must be a number between -180 and 180.',
      });
    }
  }

  validateSources(record.sources, 'event', entityId, issues);

  return issues;
}

export function validateHistoricalRelationship(
  relationship: unknown,
  knownEventIds: ReadonlySet<string>
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!relationship || typeof relationship !== 'object') {
    issues.push({
      entityType: 'relationship',
      entityId: '(unknown)',
      field: 'root',
      message: 'Historical relationship must be an object.',
    });
    return issues;
  }

  const record = relationship as Record<string, unknown>;
  const entityId = isNonEmptyString(record.id) ? record.id : '(missing-id)';

  if (!isNonEmptyString(record.id)) {
    issues.push({
      entityType: 'relationship',
      entityId,
      field: 'id',
      message: 'Relationship id is required.',
    });
  }

  if (!isNonEmptyString(record.sourceEventId) || !knownEventIds.has(record.sourceEventId)) {
    issues.push({
      entityType: 'relationship',
      entityId,
      field: 'sourceEventId',
      message: `sourceEventId "${String(record.sourceEventId)}" does not match any known event.`,
    });
  }

  if (!isNonEmptyString(record.targetEventId) || !knownEventIds.has(record.targetEventId)) {
    issues.push({
      entityType: 'relationship',
      entityId,
      field: 'targetEventId',
      message: `targetEventId "${String(record.targetEventId)}" does not match any known event.`,
    });
  }

  if (
    isNonEmptyString(record.sourceEventId) &&
    record.sourceEventId === record.targetEventId
  ) {
    issues.push({
      entityType: 'relationship',
      entityId,
      field: 'targetEventId',
      message: 'Relationship cannot connect an event to itself.',
    });
  }

  if (!RELATIONSHIP_TYPES.includes(record.type as RelationshipType)) {
    issues.push({
      entityType: 'relationship',
      entityId,
      field: 'type',
      message: `Invalid relationship type "${String(record.type)}".`,
    });
  }

  if (!isNonEmptyString(record.description)) {
    issues.push({
      entityType: 'relationship',
      entityId,
      field: 'description',
      message: 'Relationship description is required.',
    });
  }

  validateSources(record.sources, 'relationship', entityId, issues);

  return issues;
}

export function validateHistoricalDataset(
  events: unknown[],
  relationships: unknown[] = []
): DatasetValidationResult {
  const issues: ValidationIssue[] = [];
  const seenEventIds = new Set<string>();
  const seenRelationshipIds = new Set<string>();

  for (const event of events) {
    const eventIssues = validateHistoricalEvent(event);
    issues.push(...eventIssues);

    if (event && typeof event === 'object') {
      const id = (event as Partial<HistoricalEvent>).id;
      if (isNonEmptyString(id)) {
        if (seenEventIds.has(id)) {
          issues.push({
            entityType: 'event',
            entityId: id,
            field: 'id',
            message: `Duplicate event id "${id}".`,
          });
        } else {
          seenEventIds.add(id);
        }
      }
    }
  }

  for (const rel of relationships) {
    const relIssues = validateHistoricalRelationship(rel, seenEventIds);
    issues.push(...relIssues);

    if (rel && typeof rel === 'object') {
      const id = (rel as Partial<HistoricalRelationship>).id;
      if (isNonEmptyString(id)) {
        if (seenRelationshipIds.has(id)) {
          issues.push({
            entityType: 'relationship',
            entityId: id,
            field: 'id',
            message: `Duplicate relationship id "${id}".`,
          });
        } else {
          seenRelationshipIds.add(id);
        }
      }
    }
  }

  return {
    valid: issues.length === 0,
    issues,
  };
}
