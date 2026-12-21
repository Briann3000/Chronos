import {
  ArrowLeft,
  Compass,
  Filter,
  GitBranch,
  HelpCircle,
  Layers,
  MapPin,
  RotateCcw,
} from 'lucide-react';

interface HeaderBarProps {
  visibleCount: number;
  totalCount: number;
  kenyaDetailExpanded: boolean;
  activeFilterCount: number;
  showFilters: boolean;
  showRelationships: boolean;
  showGridGuides: boolean;
  showLegend: boolean;
  onToggleFilters: () => void;
  onFocusKenya: () => void;
  onToggleRelationships: () => void;
  onToggleGridGuides: () => void;
  onToggleLegend: () => void;
  onResetCamera: () => void;
}

/**
 * Minimal, quiet single-row archival header bar.
 * Displays the full continental map by default with zero mode-toggle clutter;
 * filters open cleanly on demand and clicking Kenya zooms straight into its borders.
 */
export function HeaderBar({
  visibleCount,
  totalCount,
  kenyaDetailExpanded,
  activeFilterCount,
  showFilters,
  showRelationships,
  showGridGuides,
  showLegend,
  onToggleFilters,
  onFocusKenya,
  onToggleRelationships,
  onToggleGridGuides,
  onToggleLegend,
  onResetCamera,
}: HeaderBarProps) {
  return (
    <header className="pointer-events-none flex flex-wrap items-center justify-between gap-3 px-4 pt-3.5 sm:px-6">
      {/* Left: Compact CHRONOS Identity + Filters Toggle + Zoom Breadcrumb */}
      <div className="pointer-events-auto flex items-center gap-2.5 rounded-md border border-[#3D3426] bg-[#1A1815]/95 px-3.5 py-2 shadow-xl">
        <div className="flex items-center gap-2.5 pr-2.5 border-r border-[#3D3426]">
          <div
            className="flex h-7 w-7 items-center justify-center rounded border border-[#C5A059]/45 bg-[#23201B] text-[#C5A059]"
            aria-hidden="true"
          >
            <Compass className="h-4 w-4" />
          </div>
          <div>
            <h1 className="font-display text-base font-semibold leading-none tracking-[0.2em] text-[#F2EAD9]">
              CHRONOS
            </h1>
            <p className="mt-0.5 text-[10px] text-[#A8987E]">
              <span
                className="font-mono-tech text-[#F2EAD9]"
                data-testid="event-count"
              >
                {visibleCount}/{totalCount}
              </span>{' '}
              landmarks
            </p>
          </div>
        </div>

        {/* Collapsible Filters button */}
        <button
          type="button"
          onClick={onToggleFilters}
          aria-pressed={showFilters}
          className={`flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium transition ${
            showFilters || activeFilterCount > 0
              ? 'border-[#C5A059] bg-[#252017] text-[#E8D292]'
              : 'border-[#3D3426] bg-[#141210] text-[#B8A88E] hover:border-[#6B5B41] hover:text-[#F2EAD9]'
          }`}
        >
          <Filter className="h-3.5 w-3.5" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="rounded bg-[#C5A059]/25 px-1 font-mono-tech text-[10px] text-[#E8CF8E]">
              {activeFilterCount}
            </span>
          )}
        </button>

        {/* Contextual Kenya Focus / Return to Full Map */}
        {kenyaDetailExpanded ? (
          <button
            type="button"
            onClick={onResetCamera}
            className="flex items-center gap-1.5 rounded border border-[#C5A059]/70 bg-[#252017] px-2.5 py-1 text-xs font-medium text-[#E8D292] transition hover:border-[#C5A059]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Full Map</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onFocusKenya}
            className="flex items-center gap-1.5 rounded border border-[#3D3426] bg-[#141210] px-2.5 py-1 text-xs font-medium text-[#C8B99F] transition hover:border-[#B85D43] hover:text-[#F2EAD9]"
            title="Zoom into Kenya borders to inspect all 53 Kenyan sites"
          >
            <MapPin className="h-3.5 w-3.5 text-[#B85D43]" />
            <span>Focus Kenya</span>
          </button>
        )}
      </div>

      {/* Right: Quiet Atlas Instruments */}
      <nav
        aria-label="Atlas visualization controls"
        className="pointer-events-auto flex items-center gap-1.5 rounded-md border border-[#3D3426] bg-[#1A1815]/95 px-2 py-1.5 shadow-xl"
      >
        <button
          type="button"
          onClick={onToggleRelationships}
          aria-pressed={showRelationships}
          className={`flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium transition ${
            showRelationships
              ? 'border-[#C5A059]/60 bg-[#252017] text-[#E8D292]'
              : 'border-[#3D3426] bg-[#141210] text-[#9A8B74] hover:text-[#F2EAD9]'
          }`}
          title="Toggle documented historical relationship arcs"
        >
          <GitBranch className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Connections</span>
        </button>

        <button
          type="button"
          onClick={onToggleGridGuides}
          aria-pressed={showGridGuides}
          className={`flex items-center gap-1.5 rounded border px-2 py-1 text-xs font-medium transition ${
            showGridGuides
              ? 'border-[#594B37] bg-[#24201A] text-[#F2EAD9]'
              : 'border-[#3D3426] bg-[#141210] text-[#9A8B74] hover:text-[#F2EAD9]'
          }`}
          title="Toggle topographic contour lines"
        >
          <Layers className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onResetCamera}
          aria-label="Reset View"
          className="flex items-center gap-1 rounded border border-[#3D3426] bg-[#141210] px-2 py-1 text-xs font-medium text-[#C8B99F] transition hover:border-[#C5A059]/60 hover:text-[#F2EAD9]"
          title="Reset camera to full African continent"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={onToggleLegend}
          aria-pressed={showLegend}
          aria-label="Toggle atlas legend"
          className={`flex items-center rounded border px-2 py-1 text-xs transition ${
            showLegend
              ? 'border-[#B85D43]/70 bg-[#2A1D19] text-[#E5B89B]'
              : 'border-[#3D3426] bg-[#141210] text-[#9A8B74] hover:text-[#F2EAD9]'
          }`}
          title="Cartographic & landmark key"
        >
          <HelpCircle className="h-3.5 w-3.5" />
        </button>
      </nav>
    </header>
  );
}
