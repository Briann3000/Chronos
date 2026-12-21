import { create } from 'zustand';
import { TIMELINE_BOUNDS } from '../domain/constants';
import type {
  AfricanRegion,
  DatasetCoverageSummary,
  EraPreset,
  EventCategory,
  HistoricalEvent,
  HistoricalRelationship,
  MapScope,
} from '../domain/types';
import { stepHistoricalYear } from '../chronology/dateUtils';
import {
  defaultRepository,
  type HistoricalDataRepository,
} from '../data/repository';
import { latLonToXZ } from '../spatial/geoProjection';
import { getContextualStepDelta } from '../spatial/timelineScale';
import type { Vec3 } from '../spatial/types';

export interface CameraCommand {
  nonce: number;
  type: 'reset' | 'focus-position';
  target?: Vec3;
  position?: Vec3;
}

export interface ChronosState {
  status: 'idle' | 'loading' | 'ready' | 'error';
  errorMessage: string | null;
  events: HistoricalEvent[];
  relationships: HistoricalRelationship[];
  coverage: DatasetCoverageSummary | null;

  /** Unified full-map architecture: defaults to 'africa' showing the full continent. */
  mapScope: MapScope;
  /** True when camera is zoomed into Kenya's borders so all 53 individual Kenyan sites expand. */
  kenyaDetailExpanded: boolean;

  timeRange: [number, number];
  currentYear: number;
  comparePresetId: string | null;

  activeCategories: EventCategory[];
  activeRegion: AfricanRegion | 'all';
  searchQuery: string;

  selectedEventId: string | null;
  hoveredEventId: string | null;

  showRelationships: boolean;
  showGridGuides: boolean;
  showMemoryTraces: boolean;

  cameraCommand: CameraCommand | null;

  loadDataset: (repository?: HistoricalDataRepository) => Promise<void>;
  setMapScope: (scope: MapScope) => void;
  setKenyaDetailExpanded: (expanded: boolean) => void;
  focusKenyaRegion: (target?: Vec3) => void;
  setTimeRange: (startYear: number, endYear: number) => void;
  setCurrentYear: (year: number) => void;
  stepYear: (direction: 1 | -1) => void;
  applyEraPreset: (preset: EraPreset) => void;
  setComparePresetId: (presetId: string | null) => void;
  toggleCategory: (category: EventCategory) => void;
  clearCategories: () => void;
  setActiveRegion: (region: AfricanRegion | 'all') => void;
  setSearchQuery: (query: string) => void;
  selectEvent: (eventId: string | null, focusPosition?: Vec3) => void;
  setHoveredEvent: (eventId: string | null) => void;
  toggleRelationships: () => void;
  toggleGridGuides: () => void;
  toggleMemoryTraces: () => void;
  requestCameraReset: () => void;
  requestCameraFocus: (target: Vec3, position?: Vec3) => void;
  resetAllFilters: () => void;
}

let commandNonce = 0;

function nextNonce(): number {
  commandNonce += 1;
  return commandNonce;
}

export const CONTINENTAL_CAMERA_DEFAULT: { position: Vec3; target: Vec3 } = {
  position: [4, 54, 62],
  target: [6, 0.8, 3],
};

export const INITIAL_CHRONOS_DATA_STATE = {
  status: 'idle' as const,
  errorMessage: null as string | null,
  events: [] as HistoricalEvent[],
  relationships: [] as HistoricalRelationship[],
  coverage: null as DatasetCoverageSummary | null,
  mapScope: 'africa' as MapScope,
  kenyaDetailExpanded: false,
  timeRange: [TIMELINE_BOUNDS.minYear, TIMELINE_BOUNDS.maxYear] as [number, number],
  currentYear: 1895,
  comparePresetId: null as string | null,
  activeCategories: [] as EventCategory[],
  activeRegion: 'all' as AfricanRegion | 'all',
  searchQuery: '',
  selectedEventId: null as string | null,
  hoveredEventId: null as string | null,
  showRelationships: true,
  showGridGuides: true,
  showMemoryTraces: true,
  cameraCommand: null as CameraCommand | null,
};

export const useChronosStore = create<ChronosState>((set, get) => ({
  ...INITIAL_CHRONOS_DATA_STATE,

  loadDataset: async (repository = defaultRepository) => {
    set({ status: 'loading', errorMessage: null });
    try {
      const payload = await repository.loadDataset();
      set({
        status: 'ready',
        events: payload.events,
        relationships: payload.relationships,
        coverage: payload.coverage,
        errorMessage: null,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to load historical dataset.';
      set({
        status: 'error',
        errorMessage: message,
      });
    }
  },

  setMapScope: (scope) => {
    set({
      mapScope: scope,
      kenyaDetailExpanded: scope === 'kenya',
      activeRegion: 'all',
      selectedEventId: null,
      cameraCommand: {
        nonce: nextNonce(),
        type: 'reset',
        target: CONTINENTAL_CAMERA_DEFAULT.target,
        position: CONTINENTAL_CAMERA_DEFAULT.position,
      },
    });
  },

  setKenyaDetailExpanded: (expanded) => {
    if (get().kenyaDetailExpanded !== expanded) {
      set({ kenyaDetailExpanded: expanded });
    }
  },

  focusKenyaRegion: (target) => {
    const [kx, kz] = latLonToXZ(-0.4, 37.2, 'africa');
    const focusTarget: Vec3 = target ?? [kx, 2.0, kz];
    set({
      kenyaDetailExpanded: true,
      cameraCommand: {
        nonce: nextNonce(),
        type: 'focus-position',
        target: focusTarget,
        position: [focusTarget[0] + 4, focusTarget[1] + 15, focusTarget[2] + 18],
      },
    });
  },

  setTimeRange: (startYear, endYear) => {
    const clampedStart = Math.max(
      TIMELINE_BOUNDS.minYear,
      Math.min(TIMELINE_BOUNDS.maxYear, Math.min(startYear, endYear))
    );
    const clampedEnd = Math.max(
      TIMELINE_BOUNDS.minYear,
      Math.min(TIMELINE_BOUNDS.maxYear, Math.max(startYear, endYear))
    );

    const { currentYear } = get();
    const nextCurrent =
      currentYear < clampedStart
        ? clampedStart
        : currentYear > clampedEnd
          ? clampedEnd
          : currentYear;

    set({
      timeRange: [clampedStart, clampedEnd],
      currentYear: nextCurrent === 0 ? 1 : nextCurrent,
    });
  },

  setCurrentYear: (year) => {
    const safeYear = year === 0 ? 1 : year;
    const clamped = Math.max(
      TIMELINE_BOUNDS.minYear,
      Math.min(TIMELINE_BOUNDS.maxYear, safeYear)
    );
    const { timeRange } = get();
    const nextRange: [number, number] = [
      Math.min(timeRange[0], clamped),
      Math.max(timeRange[1], clamped),
    ];
    set({ currentYear: clamped, timeRange: nextRange });
  },

  stepYear: (direction) => {
    const { currentYear, timeRange } = get();
    const delta = getContextualStepDelta(currentYear, direction);
    const nextYear = stepHistoricalYear(
      currentYear,
      delta,
      timeRange[0],
      timeRange[1]
    );
    set({ currentYear: nextYear });
  },

  applyEraPreset: (preset) => {
    set((state) => ({
      timeRange: [preset.startYear, preset.endYear],
      currentYear: preset.focusYear,
      comparePresetId:
        state.comparePresetId === preset.id ? null : state.comparePresetId,
    }));
  },

  setComparePresetId: (presetId) => {
    set({ comparePresetId: presetId });
  },

  toggleCategory: (category) => {
    const { activeCategories } = get();
    if (activeCategories.includes(category)) {
      set({ activeCategories: activeCategories.filter((c) => c !== category) });
    } else {
      set({ activeCategories: [...activeCategories, category] });
    }
  },

  clearCategories: () => {
    set({ activeCategories: [] });
  },

  setActiveRegion: (region) => {
    set({ activeRegion: region });
  },

  setSearchQuery: (query) => {
    set({ searchQuery: query });
  },

  selectEvent: (eventId, focusPosition) => {
    if (eventId === null) {
      set({ selectedEventId: null });
      return;
    }

    const event = get().events.find((e) => e.id === eventId);
    const nextYear = event?.startYear ?? get().currentYear;

    if (focusPosition) {
      set({
        selectedEventId: eventId,
        currentYear: nextYear,
        cameraCommand: {
          nonce: nextNonce(),
          type: 'focus-position',
          target: focusPosition,
          position: [
            focusPosition[0] + 4,
            focusPosition[1] + 13,
            focusPosition[2] + 15,
          ],
        },
      });
    } else {
      set({ selectedEventId: eventId, currentYear: nextYear });
    }
  },

  setHoveredEvent: (eventId) => {
    set({ hoveredEventId: eventId });
  },

  toggleRelationships: () => {
    set((state) => ({ showRelationships: !state.showRelationships }));
  },

  toggleGridGuides: () => {
    set((state) => ({ showGridGuides: !state.showGridGuides }));
  },

  toggleMemoryTraces: () => {
    set((state) => ({ showMemoryTraces: !state.showMemoryTraces }));
  },

  requestCameraReset: () => {
    set({
      kenyaDetailExpanded: false,
      selectedEventId: null,
      cameraCommand: {
        nonce: nextNonce(),
        type: 'reset',
        target: CONTINENTAL_CAMERA_DEFAULT.target,
        position: CONTINENTAL_CAMERA_DEFAULT.position,
      },
    });
  },

  requestCameraFocus: (target, position) => {
    set({
      cameraCommand: {
        nonce: nextNonce(),
        type: 'focus-position',
        target,
        position: position ?? [target[0] + 4, target[1] + 14, target[2] + 16],
      },
    });
  },

  resetAllFilters: () => {
    set({
      timeRange: [TIMELINE_BOUNDS.minYear, TIMELINE_BOUNDS.maxYear],
      comparePresetId: null,
      activeCategories: [],
      activeRegion: 'all',
      searchQuery: '',
    });
  },
}));
