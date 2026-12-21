import { useState, type FormEvent } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  GitCompareArrows,
  Pause,
  Play,
} from 'lucide-react';
import { ERA_PRESETS } from '../domain/constants';
import type { EraPreset } from '../domain/types';
import {
  formatHistoricalYear,
  parseHistoricalYearInput,
} from '../chronology/dateUtils';
import { scrubberTToYear, yearToScrubberT } from '../spatial/timelineScale';

interface TemporalNavBarProps {
  timeRange: [number, number];
  currentYear: number;
  comparePresetId: string | null;
  showMemoryTraces: boolean;
  isPlaying: boolean;
  onTimeRangeChange: (startYear: number, endYear: number) => void;
  onCurrentYearChange: (year: number) => void;
  onStepYear: (direction: 1 | -1) => void;
  onTogglePlay: () => void;
  onApplyPreset: (preset: EraPreset) => void;
  onComparePresetChange: (presetId: string | null) => void;
  onToggleMemoryTraces: () => void;
}

export function TemporalNavBar({
  timeRange,
  currentYear,
  comparePresetId,
  showMemoryTraces,
  isPlaying,
  onTimeRangeChange,
  onCurrentYearChange,
  onStepYear,
  onTogglePlay,
  onApplyPreset,
  onComparePresetChange,
  onToggleMemoryTraces,
}: TemporalNavBarProps) {
  const [jumpInput, setJumpInput] = useState('');
  const [jumpError, setJumpError] = useState(false);

  const startT = yearToScrubberT(timeRange[0]);
  const endT = yearToScrubberT(timeRange[1]);
  const focusT = yearToScrubberT(currentYear);

  const handleJumpSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseHistoricalYearInput(jumpInput);
    if (parsed === null) {
      setJumpError(true);
      return;
    }
    setJumpError(false);
    onCurrentYearChange(parsed);
    setJumpInput('');
  };

  const handleStartTChange = (rawT: number) => {
    const boundedT = Math.min(rawT, endT - 0.02);
    onTimeRangeChange(scrubberTToYear(boundedT), timeRange[1]);
  };

  const handleEndTChange = (rawT: number) => {
    const boundedT = Math.max(rawT, startT + 0.02);
    onTimeRangeChange(timeRange[0], scrubberTToYear(boundedT));
  };

  const handleFocusTChange = (rawT: number) => {
    const boundedT = Math.max(startT, Math.min(endT, rawT));
    onCurrentYearChange(scrubberTToYear(boundedT));
  };

  const activePresetId =
    ERA_PRESETS.find(
      (p) => p.startYear === timeRange[0] && p.endYear === timeRange[1]
    )?.id ?? null;

  return (
    <section
      aria-label="Temporal navigation controls"
      className="pointer-events-auto mx-auto w-full max-w-6xl rounded-md border border-[#3D3426] bg-[#1A1815] px-4 py-2.5 shadow-2xl"
    >
      {/* Top row: Era buttons + Play/Pause & Year Stepper + Compare/Traces/Jump */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Era Presets with recessed warm gold border on active */}
        <div
          className="flex flex-wrap items-center gap-1"
          role="group"
          aria-label="Historical period presets"
        >
          {ERA_PRESETS.map((preset) => {
            const isActive = activePresetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset)}
                className={`rounded border px-2.5 py-1 text-[11px] font-medium transition ${
                  isActive
                    ? 'border-[#C5A059] bg-[#252017] text-[#E8D292] shadow-inner'
                    : 'border-[#3D3426] bg-[#141210] text-[#9A8B74] hover:border-[#6B5B41] hover:text-[#F2EAD9]'
                }`}
                title={preset.label}
              >
                {preset.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Play/Pause Progression Toggle + Clean Year Stepper (< 1895 CE >) */}
        <div className="flex items-center gap-1.5 border-x border-[#3D3426] px-3">
          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause temporal progression' : 'Play temporal progression'}
            aria-pressed={isPlaying}
            title={isPlaying ? 'Pause timeline' : 'Play through history'}
            className={`flex items-center justify-center rounded border p-1.5 transition ${
              isPlaying
                ? 'border-[#C5A059] bg-[#252017] text-[#E8D292]'
                : 'border-[#3D3426] bg-[#141210] text-[#C5A059] hover:border-[#C5A059]/60'
            }`}
          >
            {isPlaying ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
          </button>

          <div className="flex items-center rounded border border-[#3D3426] bg-[#141210]">
            <button
              type="button"
              onClick={() => onStepYear(-1)}
              aria-label="Step backward in time"
              title="Step backward"
              className="px-2 py-1 text-[#A8987E] transition hover:text-[#F2EAD9]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            <div
              className="min-w-[110px] border-x border-[#3D3426] px-2.5 py-1 text-center font-mono-tech text-xs font-medium text-[#F2EAD9]"
              data-testid="current-year-indicator"
            >
              {formatHistoricalYear(currentYear)}
            </div>

            <button
              type="button"
              onClick={() => onStepYear(1)}
              aria-label="Step forward in time"
              title="Step forward"
              className="px-2 py-1 text-[#A8987E] transition hover:text-[#F2EAD9]"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Compare Period + Traces + Direct Jump */}
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1 text-[11px] text-[#B8A17B]">
            <GitCompareArrows className="h-3.5 w-3.5 text-[#B85D43]" />
            <span className="sr-only">Compare with another historical period</span>
            <select
              aria-label="Compare historical period"
              value={comparePresetId ?? ''}
              onChange={(e) =>
                onComparePresetChange(e.target.value ? e.target.value : null)
              }
              className="rounded border border-[#3D3426] bg-[#141210] px-2 py-1 text-[11px] text-[#F2EAD9] outline-none focus:border-[#B85D43]"
            >
              <option value="">Compare: Off</option>
              {ERA_PRESETS.filter((p) => p.id !== 'all').map((preset) => (
                <option key={preset.id} value={preset.id}>
                  vs. {preset.shortLabel}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={onToggleMemoryTraces}
            aria-pressed={showMemoryTraces}
            className={`flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-medium transition ${
              showMemoryTraces
                ? 'border-[#594B37] bg-[#24201A] text-[#F2EAD9]'
                : 'border-[#3D3426] bg-[#141210] text-[#8E7F69] hover:text-[#F2EAD9]'
            }`}
            title="Show subdued archaeological traces of events outside the active period"
          >
            <Eye className="h-3 w-3" />
            <span className="hidden sm:inline">Traces</span>
          </button>

          <form onSubmit={handleJumpSubmit} className="flex items-center gap-1">
            <input
              type="text"
              value={jumpInput}
              onChange={(e) => {
                setJumpInput(e.target.value);
                if (jumpError) setJumpError(false);
              }}
              placeholder="1.5 Ma / 1895"
              aria-label="Jump to historical year"
              className={`w-28 rounded border bg-[#141210] px-2 py-1 font-mono-tech text-[11px] text-[#F2EAD9] placeholder-[#7D705C] outline-none transition ${
                jumpError
                  ? 'border-[#B85D43]'
                  : 'border-[#3D3426] focus:border-[#C5A059]'
              }`}
            />
            <button
              type="submit"
              className="rounded border border-[#3D3426] bg-[#24201A] px-2 py-1 text-[11px] font-medium text-[#F2EAD9] transition hover:border-[#C5A059]"
            >
              Go
            </button>
          </form>
        </div>
      </div>

      {/* Bottom row: Multi-scale Deep-Time -> Modern Scrubber */}
      <div className="mt-2.5 grid grid-cols-1 gap-2.5 border-t border-[#3D3426] pt-2.5 md:grid-cols-3">
        <div className="flex items-center gap-2">
          <span className="w-10 text-[10px] font-medium uppercase tracking-wider text-[#9A8B74]">
            From
          </span>
          <input
            type="range"
            aria-label="Start year filter"
            min={0}
            max={1}
            step={0.002}
            value={startT}
            onChange={(e) => handleStartTChange(Number(e.target.value))}
            className="chronos-slider h-1 flex-1 rounded bg-[#2E2820]"
          />
          <span className="w-24 text-right font-mono-tech text-[11px] text-[#D5C7AD]">
            {formatHistoricalYear(timeRange[0])}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-10 text-[10px] font-medium uppercase tracking-wider text-[#C5A059]">
            Focus
          </span>
          <input
            type="range"
            aria-label="Current focal year"
            min={0}
            max={1}
            step={0.002}
            value={focusT}
            onChange={(e) => handleFocusTChange(Number(e.target.value))}
            className="chronos-slider h-1 flex-1 rounded bg-[#362D1F]"
          />
          <span className="w-24 text-right font-mono-tech text-[11px] text-[#E5CF91]">
            {formatHistoricalYear(currentYear)}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-10 text-[10px] font-medium uppercase tracking-wider text-[#9A8B74]">
            To
          </span>
          <input
            type="range"
            aria-label="End year filter"
            min={0}
            max={1}
            step={0.002}
            value={endT}
            onChange={(e) => handleEndTChange(Number(e.target.value))}
            className="chronos-slider h-1 flex-1 rounded bg-[#2E2820]"
          />
          <span className="w-24 text-right font-mono-tech text-[11px] text-[#D5C7AD]">
            {formatHistoricalYear(timeRange[1])}
          </span>
        </div>
      </div>
    </section>
  );
}
