import type {
  AfricanRegion,
  DatePrecision,
  EraPreset,
  EventCategory,
  LocationPrecision,
  RelationshipType,
  SourceType,
} from './types';

export const TIMELINE_BOUNDS = {
  minYear: -3500000,
  maxYear: 2025,
} as const;

export const DATE_PRECISIONS: readonly DatePrecision[] = [
  'exact',
  'approximate',
  'range',
  'unknown',
] as const;

export const LOCATION_PRECISIONS: readonly LocationPrecision[] = [
  'exact',
  'approximate',
  'regional',
] as const;

export const EVENT_CATEGORIES: readonly EventCategory[] = [
  'political',
  'economic',
  'cultural',
  'scientific',
  'military',
  'religious',
  'diplomatic',
  'social',
] as const;

export const AFRICAN_REGIONS: readonly AfricanRegion[] = [
  'pan-african',
  'north-africa',
  'northeast-africa',
  'west-africa',
  'central-africa',
  'east-africa',
  'southern-africa',
] as const;

export const RELATIONSHIP_TYPES: readonly RelationshipType[] = [
  'influenced',
  'institutional_successor',
  'trade_connection',
  'diplomatic',
  'conflict',
  'cultural_exchange',
  'resistance_to',
] as const;

export const SOURCE_TYPES: readonly SourceType[] = [
  'institution',
  'reference',
  'academic',
  'primary',
  'archive',
] as const;

export type LandmarkFormKind =
  | 'obelisk'
  | 'cairn'
  | 'arch'
  | 'strata'
  | 'bastion'
  | 'sanctuary'
  | 'seal'
  | 'column';

export interface CategoryMetadata {
  id: EventCategory;
  label: string;
  shortLabel: string;
  color: string;
  accent: string;
  landmarkForm: LandmarkFormKind;
  order: number;
}

/**
 * Museum & Historical Atlas palette:
 * Basalt (#24221E), Aged Parchment (#B8A17B), Terracotta (#98664A),
 * Sage (#777C62), Slate Blue (#536C78), Antique Gold (#D1B66E).
 */
export const CATEGORY_META: Record<EventCategory, CategoryMetadata> = {
  political: {
    id: 'political',
    label: 'Political & State',
    shortLabel: 'Political',
    color: '#D1B66E', // Antique gold
    accent: '#8E7840',
    landmarkForm: 'obelisk',
    order: 0,
  },
  economic: {
    id: 'economic',
    label: 'Economic & Trade',
    shortLabel: 'Trade',
    color: '#C48B54', // Warm ochre-bronze
    accent: '#7D532B',
    landmarkForm: 'cairn',
    order: 1,
  },
  cultural: {
    id: 'cultural',
    label: 'Cultural & Architectural',
    shortLabel: 'Cultural',
    color: '#B8A17B', // Aged parchment stone
    accent: '#736347',
    landmarkForm: 'arch',
    order: 2,
  },
  scientific: {
    id: 'scientific',
    label: 'Archaeology & Knowledge',
    shortLabel: 'Archaeology',
    color: '#8EA28C', // Mineral sage-celadon
    accent: '#4F604D',
    landmarkForm: 'strata',
    order: 3,
  },
  military: {
    id: 'military',
    label: 'Military & Resistance',
    shortLabel: 'Resistance',
    color: '#A96649', // Terracotta
    accent: '#683A27',
    landmarkForm: 'bastion',
    order: 4,
  },
  religious: {
    id: 'religious',
    label: 'Religious & Philosophical',
    shortLabel: 'Religious',
    color: '#9A8C7A', // Warm limestone
    accent: '#5B5146',
    landmarkForm: 'sanctuary',
    order: 5,
  },
  diplomatic: {
    id: 'diplomatic',
    label: 'Diplomatic & Treaties',
    shortLabel: 'Diplomatic',
    color: '#6C8794', // Slate blue
    accent: '#3F545E',
    landmarkForm: 'seal',
    order: 6,
  },
  social: {
    id: 'social',
    label: 'Social & Civic',
    shortLabel: 'Civic',
    color: '#777C62', // Olive sage
    accent: '#494D3B',
    landmarkForm: 'column',
    order: 7,
  },
};

export interface RegionMetadata {
  id: AfricanRegion;
  label: string;
  shortLabel: string;
  order: number;
  centroid: { latitude: number; longitude: number };
}

export const REGION_META: Record<AfricanRegion, RegionMetadata> = {
  'pan-african': {
    id: 'pan-african',
    label: 'Continental / Pan-African',
    shortLabel: 'Pan-African',
    order: 6,
    centroid: { latitude: 2.0, longitude: 21.0 },
  },
  'north-africa': {
    id: 'north-africa',
    label: 'North Africa',
    shortLabel: 'North Africa',
    order: 5,
    centroid: { latitude: 29.0, longitude: 18.0 },
  },
  'northeast-africa': {
    id: 'northeast-africa',
    label: 'Northeast Africa (Nile & Horn)',
    shortLabel: 'Northeast',
    order: 4,
    centroid: { latitude: 13.5, longitude: 36.5 },
  },
  'west-africa': {
    id: 'west-africa',
    label: 'West Africa',
    shortLabel: 'West Africa',
    order: 3,
    centroid: { latitude: 12.5, longitude: -3.0 },
  },
  'central-africa': {
    id: 'central-africa',
    label: 'Central Africa',
    shortLabel: 'Central',
    order: 2,
    centroid: { latitude: -4.0, longitude: 16.5 },
  },
  'east-africa': {
    id: 'east-africa',
    label: 'East Africa & Swahili Coast',
    shortLabel: 'East Africa',
    order: 1,
    centroid: { latitude: -1.5, longitude: 37.5 },
  },
  'southern-africa': {
    id: 'southern-africa',
    label: 'Southern Africa',
    shortLabel: 'Southern',
    order: 0,
    centroid: { latitude: -22.5, longitude: 28.0 },
  },
};

export const PRECISION_META: Record<
  DatePrecision,
  { label: string; badgeClass: string; description: string }
> = {
  exact: {
    label: 'Exact Date',
    badgeClass: 'border-[#D1B66E]/45 bg-[#D1B66E]/10 text-[#E5CF91]',
    description: 'Documented to a specific historical year or calendar date.',
  },
  approximate: {
    label: 'Approximate',
    badgeClass: 'border-[#98664A]/55 bg-[#98664A]/15 text-[#D4A287]',
    description: 'Estimated from archaeological, radiometric, or historical evidence.',
  },
  range: {
    label: 'Date Range',
    badgeClass: 'border-[#536C78]/55 bg-[#536C78]/15 text-[#9BB7C4]',
    description: 'Spans a documented historical period or estimated interval.',
  },
  unknown: {
    label: 'Unknown Date',
    badgeClass: 'border-[#B8A17B]/35 bg-[#B8A17B]/10 text-[#C8B799]',
    description: 'Exact chronological placement remains uncertain.',
  },
};

export const RELATIONSHIP_META: Record<
  RelationshipType,
  { label: string; color: string; dashed: boolean }
> = {
  influenced: { label: 'Influenced', color: '#B8A17B', dashed: false },
  institutional_successor: {
    label: 'Institutional Successor',
    color: '#6C8794',
    dashed: false,
  },
  trade_connection: { label: 'Trade Network', color: '#D1B66E', dashed: false },
  diplomatic: { label: 'Diplomatic Link', color: '#7D99A6', dashed: false },
  conflict: { label: 'Conflict', color: '#A96649', dashed: true },
  cultural_exchange: {
    label: 'Cultural Exchange',
    color: '#8EA28C',
    dashed: false,
  },
  resistance_to: { label: 'Resistance To', color: '#C17A58', dashed: true },
};

export const ERA_PRESETS: readonly EraPreset[] = [
  {
    id: 'all',
    label: 'All Historical Eras (3.3 Ma – Present)',
    shortLabel: 'All Eras',
    startYear: TIMELINE_BOUNDS.minYear,
    endYear: TIMELINE_BOUNDS.maxYear,
    focusYear: 1895,
  },
  {
    id: 'prehistory',
    label: 'Prehistory & Early Human History (3.3 Ma – 3000 BCE)',
    shortLabel: 'Prehistory',
    startYear: -3500000,
    endYear: -3000,
    focusYear: -76000,
  },
  {
    id: 'early-societies',
    label: 'Early Societies & Antiquity (3000 BCE – 1000 CE)',
    shortLabel: 'Early Societies',
    startYear: -3000,
    endYear: 1000,
    focusYear: -300,
  },
  {
    id: 'swahili-polities',
    label: 'Swahili & Trade Networks (1000 – 1840 CE)',
    shortLabel: 'Swahili & Trade',
    startYear: 1000,
    endYear: 1840,
    focusYear: 1593,
  },
  {
    id: 'nineteenth-colonial',
    label: 'Colonial Era & Resistance (1840 – 1960 CE)',
    shortLabel: 'Colonial Era',
    startYear: 1840,
    endYear: 1960,
    focusYear: 1922,
  },
  {
    id: 'independence-modern',
    label: 'Modern Nation & Independence (1960 – Present)',
    shortLabel: 'Modern Nation',
    startYear: 1960,
    endYear: 2025,
    focusYear: 2010,
  },
] as const;
