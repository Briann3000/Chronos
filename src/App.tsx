import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { ERA_PRESETS } from './domain/constants';
import {
  filterHistoricalEvents,
  isEventInTimeRange,
} from './chronology/timeFilter';
import { computeDrapedBorders } from './spatial/borders';
import {
  computeContinentalKenyaClusters,
  computeLandscapeNodes,
  computeRelationshipArcs,
  type RegionalClusterNode,
} from './spatial/coordinates';
import { useChronosStore } from './store/useChronosStore';
import { TemporalCanvas, type TemporalCanvasProps } from './engine/TemporalCanvas';
import { CategoryFilterBar } from './ui/CategoryFilterBar';
import { EventDetailPanel } from './ui/EventDetailPanel';
import { HeaderBar } from './ui/HeaderBar';
import { ErrorOverlay, LoadingOverlay } from './ui/LoadingAndError';
import { SceneLegend } from './ui/SceneLegend';
import { TemporalNavBar } from './ui/TemporalNavBar';

export interface AppProps {
  /** Optional canvas renderer override for non-WebGL test environments. */
  renderCanvas?: (props: TemporalCanvasProps) => ReactNode;
}

export function App({ renderCanvas }: AppProps = {}) {
  const status = useChronosStore((s) => s.status);
  const errorMessage = useChronosStore((s) => s.errorMessage);
  const events = useChronosStore((s) => s.events);
  const relationships = useChronosStore((s) => s.relationships);
  const mapScope = useChronosStore((s) => s.mapScope);
  const kenyaDetailExpanded = useChronosStore((s) => s.kenyaDetailExpanded);
  const timeRange = useChronosStore((s) => s.timeRange);
  const currentYear = useChronosStore((s) => s.currentYear);
  const comparePresetId = useChronosStore((s) => s.comparePresetId);
  const activeCategories = useChronosStore((s) => s.activeCategories);
  const activeRegion = useChronosStore((s) => s.activeRegion);
  const searchQuery = useChronosStore((s) => s.searchQuery);
  const selectedEventId = useChronosStore((s) => s.selectedEventId);
  const hoveredEventId = useChronosStore((s) => s.hoveredEventId);
  const showRelationships = useChronosStore((s) => s.showRelationships);
  const showGridGuides = useChronosStore((s) => s.showGridGuides);
  const showMemoryTraces = useChronosStore((s) => s.showMemoryTraces);
  const cameraCommand = useChronosStore((s) => s.cameraCommand);

  const loadDataset = useChronosStore((s) => s.loadDataset);
  const setKenyaDetailExpanded = useChronosStore((s) => s.setKenyaDetailExpanded);
  const focusKenyaRegion = useChronosStore((s) => s.focusKenyaRegion);
  const setTimeRange = useChronosStore((s) => s.setTimeRange);
  const setCurrentYear = useChronosStore((s) => s.setCurrentYear);
  const stepYear = useChronosStore((s) => s.stepYear);
  const applyEraPreset = useChronosStore((s) => s.applyEraPreset);
  const setComparePresetId = useChronosStore((s) => s.setComparePresetId);
  const toggleCategory = useChronosStore((s) => s.toggleCategory);
  const clearCategories = useChronosStore((s) => s.clearCategories);
  const setActiveRegion = useChronosStore((s) => s.setActiveRegion);
  const setSearchQuery = useChronosStore((s) => s.setSearchQuery);
  const selectEvent = useChronosStore((s) => s.selectEvent);
  const setHoveredEvent = useChronosStore((s) => s.setHoveredEvent);
  const toggleRelationships = useChronosStore((s) => s.toggleRelationships);
  const toggleGridGuides = useChronosStore((s) => s.toggleGridGuides);
  const toggleMemoryTraces = useChronosStore((s) => s.toggleMemoryTraces);
  const requestCameraReset = useChronosStore((s) => s.requestCameraReset);

  const [showLegend, setShowLegend] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (status === 'idle') {
      void loadDataset();
    }
  }, [status, loadDataset]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedEventId !== null) selectEvent(null);
        else if (showFilters) setShowFilters(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedEventId, showFilters, selectEvent]);

  // Smooth Play/Pause temporal progression
  useEffect(() => {
    if (!isPlaying) return;
    if (currentYear >= timeRange[1]) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      stepYear(1);
    }, 1050);
    return () => window.clearInterval(timer);
  }, [isPlaying, currentYear, timeRange, stepYear]);

  // Unified full-map filtering (all 99 events live on the full African map)
  const activeFilteredEvents = useMemo(
    () =>
      filterHistoricalEvents(events, {
        rangeStart: timeRange[0],
        rangeEnd: timeRange[1],
        mapScope: 'africa',
        activeCategories:
          activeCategories.length > 0 ? new Set(activeCategories) : null,
        activeRegions: activeRegion === 'all' ? null : new Set([activeRegion]),
        searchQuery,
      }),
    [events, timeRange, activeCategories, activeRegion, searchQuery]
  );

  const activeEventIds = useMemo(
    () => new Set(activeFilteredEvents.map((e) => e.id)),
    [activeFilteredEvents]
  );

  const compareEventIds = useMemo(() => {
    if (!comparePresetId) return new Set<string>();
    const preset = ERA_PRESETS.find((p) => p.id === comparePresetId);
    if (!preset) return new Set<string>();

    const set = new Set<string>();
    for (const evt of events) {
      if (
        isEventInTimeRange(evt, preset.startYear, preset.endYear) &&
        (activeCategories.length === 0 || activeCategories.includes(evt.category)) &&
        (activeRegion === 'all' || evt.region === activeRegion)
      ) {
        set.add(evt.id);
      }
    }
    return set;
  }, [comparePresetId, events, activeCategories, activeRegion]);

  const renderedEvents = useMemo(() => {
    if (!showMemoryTraces) {
      const visibleIds = new Set([...activeEventIds, ...compareEventIds]);
      return events.filter((e) => visibleIds.has(e.id));
    }

    return filterHistoricalEvents(events, {
      rangeStart: -4_000_000,
      rangeEnd: 3000,
      mapScope: 'africa',
      activeCategories:
        activeCategories.length > 0 ? new Set(activeCategories) : null,
      activeRegions: activeRegion === 'all' ? null : new Set([activeRegion]),
      searchQuery,
      includeUnknownDates: true,
    });
  }, [
    showMemoryTraces,
    activeEventIds,
    compareEventIds,
    events,
    activeCategories,
    activeRegion,
    searchQuery,
  ]);

  // At continental overview zoom, cluster Kenya's 53 events into 4 crisp regional landmarks.
  // When the user clicks Kenya (or zooms in close to Kenya), seamlessly expand all individual Kenyan sites on the same map!
  const { individualEvents, regionalClusters } = useMemo(() => {
    if (kenyaDetailExpanded) {
      return {
        individualEvents: renderedEvents,
        regionalClusters: [] as RegionalClusterNode[],
      };
    }

    const { clusters, clusteredEventIds } = computeContinentalKenyaClusters(
      renderedEvents,
      { activeEventIds, compareEventIds }
    );

    return {
      individualEvents: renderedEvents.filter((e) => !clusteredEventIds.has(e.id)),
      regionalClusters: clusters,
    };
  }, [kenyaDetailExpanded, renderedEvents, activeEventIds, compareEventIds]);

  const spatialNodes = useMemo(
    () =>
      computeLandscapeNodes(individualEvents, {
        scope: 'africa',
        activeEventIds,
        compareEventIds,
        maxDefaultLabels: kenyaDetailExpanded ? 14 : 11,
      }),
    [individualEvents, activeEventIds, compareEventIds, kenyaDetailExpanded]
  );

  const drapedBorders = useMemo(
    () => computeDrapedBorders('africa', timeRange),
    [timeRange]
  );

  const nodeById = useMemo(() => {
    const map = new Map<string, (typeof spatialNodes)[number]>();
    for (const node of spatialNodes) {
      map.set(node.event.id, node);
    }
    return map;
  }, [spatialNodes]);

  const relationshipArcs = useMemo(
    () => computeRelationshipArcs(relationships, nodeById),
    [relationships, nodeById]
  );

  const eventById = useMemo(
    () => new Map(events.map((e) => [e.id, e])),
    [events]
  );

  const selectedEvent = selectedEventId
    ? eventById.get(selectedEventId) ?? null
    : null;

  const relatedConnections = useMemo(() => {
    if (!selectedEventId) return [];
    const list: {
      relationship: (typeof relationships)[number];
      otherEvent: (typeof events)[number];
      direction: 'outgoing' | 'incoming';
    }[] = [];

    for (const rel of relationships) {
      if (rel.sourceEventId === selectedEventId) {
        const other = eventById.get(rel.targetEventId);
        if (other) {
          list.push({ relationship: rel, otherEvent: other, direction: 'outgoing' });
        }
      } else if (rel.targetEventId === selectedEventId) {
        const other = eventById.get(rel.sourceEventId);
        if (other) {
          list.push({ relationship: rel, otherEvent: other, direction: 'incoming' });
        }
      }
    }
    return list;
  }, [selectedEventId, relationships, eventById]);

  const relatedEventIds = useMemo(() => {
    const set = new Set<string>();
    for (const item of relatedConnections) {
      set.add(item.otherEvent.id);
    }
    return set;
  }, [relatedConnections]);

  const handleSelectRelatedEvent = (eventId: string) => {
    const node = nodeById.get(eventId);
    if (!node) {
      setKenyaDetailExpanded(true);
    }
    selectEvent(eventId, node?.position);
  };

  const handleClusterClick = (cluster: RegionalClusterNode) => {
    focusKenyaRegion(cluster.position);
  };

  const activeFilterCount =
    activeCategories.length +
    (activeRegion !== 'all' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const canvasProps: TemporalCanvasProps = {
    scope: mapScope,
    nodes: spatialNodes,
    regionalClusters,
    drapedBorders,
    relationshipArcs,
    currentYear,
    selectedEventId,
    hoveredEventId,
    relatedEventIds,
    showRelationships,
    showGridGuides,
    cameraCommand,
    onSelectEvent: selectEvent,
    onHoverEvent: setHoveredEvent,
    onClusterClick: handleClusterClick,
    onKenyaZoomThreshold: setKenyaDetailExpanded,
  };

  if (status === 'loading' || status === 'idle') {
    return <LoadingOverlay />;
  }

  if (status === 'error') {
    return (
      <ErrorOverlay
        message={errorMessage ?? 'Unable to load historical data.'}
        onRetry={() => void loadDataset()}
      />
    );
  }

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#12110F] text-[#F2EAD9]">
      {/* Full-viewport Sculpted Continental Africa Landscape */}
      <div className="fixed inset-0 z-0">
        {renderCanvas ? renderCanvas(canvasProps) : <TemporalCanvas {...canvasProps} />}
      </div>

      {/* Quiet Single-Row Top Bar + On-Demand Filters Drawer */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-col">
        <HeaderBar
          visibleCount={activeFilteredEvents.length}
          totalCount={events.length}
          kenyaDetailExpanded={kenyaDetailExpanded}
          activeFilterCount={activeFilterCount}
          showFilters={showFilters}
          showRelationships={showRelationships}
          showGridGuides={showGridGuides}
          showLegend={showLegend}
          onToggleFilters={() => setShowFilters((v) => !v)}
          onFocusKenya={() => focusKenyaRegion()}
          onToggleRelationships={toggleRelationships}
          onToggleGridGuides={toggleGridGuides}
          onToggleLegend={() => setShowLegend((v) => !v)}
          onResetCamera={requestCameraReset}
        />

        <CategoryFilterBar
          open={showFilters}
          activeCategories={activeCategories}
          activeRegion={activeRegion}
          searchQuery={searchQuery}
          onToggleCategory={toggleCategory}
          onClearCategories={clearCategories}
          onRegionChange={setActiveRegion}
          onSearchChange={setSearchQuery}
          onClose={() => setShowFilters(false)}
        />
      </div>

      {/* Collapsible Cartographic Legend */}
      <SceneLegend open={showLegend} onClose={() => setShowLegend(false)} />

      {/* Left-aligned Aged Parchment Archival Dossier */}
      <EventDetailPanel
        event={selectedEvent}
        relatedConnections={relatedConnections}
        onClose={() => selectEvent(null)}
        onSelectRelatedEvent={handleSelectRelatedEvent}
      />

      {/* Bottom Dark Basalt Timeline Scrubber with Play/Pause */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 px-4 pb-3.5 sm:px-6">
        <TemporalNavBar
          timeRange={timeRange}
          currentYear={currentYear}
          comparePresetId={comparePresetId}
          showMemoryTraces={showMemoryTraces}
          isPlaying={isPlaying}
          onTimeRangeChange={setTimeRange}
          onCurrentYearChange={setCurrentYear}
          onStepYear={stepYear}
          onTogglePlay={() => {
            if (!isPlaying && currentYear >= timeRange[1]) {
              setCurrentYear(timeRange[0]);
            }
            setIsPlaying((p) => !p);
          }}
          onApplyPreset={applyEraPreset}
          onComparePresetChange={setComparePresetId}
          onToggleMemoryTraces={toggleMemoryTraces}
        />
      </div>
    </main>
  );
}

export default App;
