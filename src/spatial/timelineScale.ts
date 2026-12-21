import { TIMELINE_BOUNDS } from '../domain/constants';
import { fromAstronomicalYear, toAstronomicalYear } from '../chronology/dateUtils';

interface ScrubberSegment {
  yearStart: number;
  yearEnd: number;
  tStart: number; // [0..1]
  tEnd: number;   // [0..1]
}

/**
 * Multi-scale chronological rail mapping 3.5 million years of prehistory through
 * 2025 CE onto a smooth [0..1] scrubber so every era has generous interactive resolution.
 */
const SCRUBBER_SEGMENTS: readonly ScrubberSegment[] = [
  { yearStart: -3500000, yearEnd: -10000, tStart: 0.0, tEnd: 0.16 },
  { yearStart: -10000, yearEnd: 500, tStart: 0.16, tEnd: 0.34 },
  { yearStart: 500, yearEnd: 1840, tStart: 0.34, tEnd: 0.56 },
  { yearStart: 1840, yearEnd: 1960, tStart: 0.56, tEnd: 0.78 },
  { yearStart: 1960, yearEnd: 2025, tStart: 0.78, tEnd: 1.0 },
] as const;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Converts a historical year (deep time, BCE, or CE) to a normalized [0..1] scrubber position.
 */
export function yearToScrubberT(year: number): number {
  const clamped = Math.max(
    TIMELINE_BOUNDS.minYear,
    Math.min(TIMELINE_BOUNDS.maxYear, year === 0 ? 1 : year)
  );
  const astro = toAstronomicalYear(clamped);

  for (const seg of SCRUBBER_SEGMENTS) {
    const segStart = toAstronomicalYear(seg.yearStart);
    const segEnd = toAstronomicalYear(seg.yearEnd);
    if (astro <= segEnd) {
      const localT = (astro - segStart) / (segEnd - segStart);
      return Math.max(0, Math.min(1, lerp(seg.tStart, seg.tEnd, localT)));
    }
  }
  return 1;
}

/**
 * Converts a normalized [0..1] scrubber position back to a valid historical integer year.
 */
export function scrubberTToYear(t: number): number {
  const clampedT = Math.max(0, Math.min(1, t));

  for (const seg of SCRUBBER_SEGMENTS) {
    if (clampedT <= seg.tEnd) {
      const localT = (clampedT - seg.tStart) / (seg.tEnd - seg.tStart);
      const segStart = toAstronomicalYear(seg.yearStart);
      const segEnd = toAstronomicalYear(seg.yearEnd);
      return fromAstronomicalYear(lerp(segStart, segEnd, localT));
    }
  }

  return TIMELINE_BOUNDS.maxYear;
}

/**
 * Returns an era-appropriate step delta (in years) for forward/backward buttons
 * so stepping feels natural whether exploring 1.5 Ma Turkana or 1963 Nairobi.
 */
export function getContextualStepDelta(currentYear: number, direction: 1 | -1): number {
  if (currentYear < -100000) return direction * 250000;
  if (currentYear < -5000) return direction * 2000;
  if (currentYear < 1000) return direction * 200;
  if (currentYear < 1840) return direction * 50;
  return direction * 10;
}
