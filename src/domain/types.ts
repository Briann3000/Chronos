export type DatePrecision = 'exact' | 'approximate' | 'range' | 'unknown';

export type LocationPrecision = 'exact' | 'approximate' | 'regional';

export type MapScope = 'kenya' | 'africa';

export type EventCategory =
  | 'political'
  | 'cultural'
  | 'economic'
  | 'scientific'
  | 'military'
  | 'religious'
  | 'diplomatic'
  | 'social';

export type AfricanRegion =
  | 'north-africa'
  | 'northeast-africa'
  | 'west-africa'
  | 'central-africa'
  | 'east-africa'
  | 'southern-africa'
  | 'pan-african';

export type SourceType =
  | 'institution'
  | 'reference'
  | 'academic'
  | 'primary'
  | 'archive';

export interface HistoricalLocation {
  name: string;
  modernCountry?: string;
  region: AfricanRegion;
  latitude?: number;
  longitude?: number;
}

export interface HistoricalSource {
  id: string;
  title: string;
  authorOrInstitution: string;
  year?: number;
  url?: string;
  type: SourceType;
}

export interface HistoricalEvent {
  id: string;
  title: string;
  description: string;
  /** Negative integers represent BCE (including deep-time prehistory), positive integers represent CE. Null only when datePrecision === 'unknown'. */
  startYear: number | null;
  /** Optional inclusive end year for ranged/duration events. */
  endYear?: number;
  /** Human-readable date string preserving scholarly convention (e.g. "c. 3.3 Ma", "c. 3100 BCE", "12 December 1963 CE"). */
  dateDisplay: string;
  datePrecision: DatePrecision;
  category: EventCategory;
  region: AfricanRegion;
  location: HistoricalLocation;
  latitude?: number;
  longitude?: number;
  /** Modern country association for filtering/grouping; does not imply modern borders existed historically. */
  country?: string;
  /** Spatial certainty of the location coordinates. */
  locationPrecision?: LocationPrecision;
  /** Key communities, historical figures, or institutions associated with the event. */
  entities?: string[];
  /** Explicit scholarly notes on dating uncertainty, archaeological evidence, or historiographical debate. */
  evidenceNotes?: string;
  significance?: string;
  sources: HistoricalSource[];
}

export type RelationshipType =
  | 'influenced'
  | 'institutional_successor'
  | 'trade_connection'
  | 'diplomatic'
  | 'conflict'
  | 'cultural_exchange'
  | 'resistance_to';

export interface HistoricalRelationship {
  id: string;
  sourceEventId: string;
  targetEventId: string;
  type: RelationshipType;
  description: string;
  sources: HistoricalSource[];
}

export type TimelineScaleMode = 'epoch' | 'linear';

export interface EraPreset {
  id: string;
  label: string;
  shortLabel: string;
  startYear: number;
  endYear: number;
  focusYear: number;
}

export interface ValidationIssue {
  entityType: 'event' | 'relationship';
  entityId: string;
  field: string;
  message: string;
}

export interface DatasetValidationResult {
  valid: boolean;
  issues: ValidationIssue[];
}

export interface DatasetCoverageSummary {
  totalEvents: number;
  kenyaEvents: number;
  otherAfricanEvents: number;
  totalRelationships: number;
  byRegion: Record<AfricanRegion, number>;
  byCategory: Record<EventCategory, number>;
  byPrecision: Record<DatePrecision, number>;
}
