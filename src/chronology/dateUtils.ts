import type { HistoricalEvent } from '../domain/types';

/**
 * Returns true if the numeric year is a valid historical integer.
 * Historical calendars have no year 0 (1 BCE is -1, 1 CE is +1).
 */
export function isValidHistoricalYear(year: number): boolean {
  return Number.isFinite(year) && Number.isInteger(year) && year !== 0;
}

/**
 * Formats a historical integer year into human-readable deep-time, BCE, or CE notation.
 * Examples:
 *  -3300000 -> "3.3 Ma"
 *  -76000   -> "76,000 BCE"
 *  -3100    -> "3100 BCE"
 *  1963     -> "1963 CE"
 */
export function formatHistoricalYear(
  year: number | null | undefined,
  options: { approximate?: boolean; compact?: boolean } = {}
): string {
  if (year === null || year === undefined || !isValidHistoricalYear(year)) {
    return 'Unknown Date';
  }

  const prefix = options.approximate ? 'c. ' : '';
  const absYear = Math.abs(year);

  if (year <= -1_000_000) {
    const ma = Number((absYear / 1_000_000).toFixed(2));
    return `${prefix}${ma} Ma`;
  }

  if (year <= -10_000) {
    return `${prefix}${absYear.toLocaleString('en-US')} BCE`;
  }

  if (year < 0) {
    return `${prefix}${absYear} BCE`;
  }

  return options.compact ? `${prefix}${absYear}` : `${prefix}${absYear} CE`;
}

/**
 * Formats a historical event's date respecting its datePrecision.
 * Uses explicit dateDisplay if present; otherwise derives a canonical label.
 */
export function formatEventDate(
  event: Pick<HistoricalEvent, 'startYear' | 'endYear' | 'dateDisplay' | 'datePrecision'>
): string {
  if (event.dateDisplay && event.dateDisplay.trim().length > 0) {
    return event.dateDisplay;
  }

  if (event.datePrecision === 'unknown' || event.startYear === null) {
    return 'Unknown Date';
  }

  const isApprox = event.datePrecision === 'approximate';

  if (event.datePrecision === 'range' && event.endYear !== undefined) {
    const startLabel = formatHistoricalYear(event.startYear);
    const endLabel = formatHistoricalYear(event.endYear);
    return `${startLabel} – ${endLabel}`;
  }

  return formatHistoricalYear(event.startYear, { approximate: isApprox });
}

/**
 * Parses a user-entered year string into a valid historical integer.
 * Accepts forms such as "3.3 Ma", "76 ka", "3100 BCE", "3100 BC", "-3100",
 * "1963 CE", "1963 AD", "1963", "c. 814 BCE", "76,000 BCE".
 * Returns null if the input is invalid or represents year 0.
 */
export function parseHistoricalYearInput(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/^c\.?\s*/i, '')
    .replace(/,/g, '')
    .trim();
  if (!cleaned) return null;

  const maMatch = cleaned.match(/^(\d+(?:\.\d+)?)\s*Ma$/i);
  if (maMatch) {
    const years = Math.round(Number.parseFloat(maMatch[1]) * 1_000_000);
    return years > 0 ? -years : null;
  }

  const kaMatch = cleaned.match(/^(\d+(?:\.\d+)?)\s*ka$/i);
  if (kaMatch) {
    const years = Math.round(Number.parseFloat(kaMatch[1]) * 1_000);
    return years > 0 ? -years : null;
  }

  const bceMatch = cleaned.match(/^(\d+)\s*(BCE|BC)$/i);
  if (bceMatch) {
    const magnitude = Number.parseInt(bceMatch[1], 10);
    return magnitude > 0 ? -magnitude : null;
  }

  const ceMatch = cleaned.match(/^(\d+)\s*(CE|AD)$/i);
  if (ceMatch) {
    const magnitude = Number.parseInt(ceMatch[1], 10);
    return magnitude > 0 ? magnitude : null;
  }

  const numericMatch = cleaned.match(/^(-?\d+)$/);
  if (numericMatch) {
    const parsed = Number.parseInt(numericMatch[1], 10);
    return isValidHistoricalYear(parsed) ? parsed : null;
  }

  return null;
}

/**
 * Computes elapsed historical years between two valid historical years,
 * accounting for the absence of year 0 (1 BCE to 1 CE is 1 year).
 */
export function getHistoricalSpanYears(startYear: number, endYear: number): number {
  if (!isValidHistoricalYear(startYear) || !isValidHistoricalYear(endYear)) {
    throw new Error(`Invalid historical year span: ${startYear} to ${endYear}`);
  }
  if (endYear < startYear) {
    throw new Error(`endYear (${endYear}) cannot precede startYear (${startYear})`);
  }

  if (startYear < 0 && endYear > 0) {
    return endYear - startYear - 1;
  }
  return endYear - startYear;
}

/**
 * Converts a historical year (no year 0) to a continuous astronomical year
 * where 1 BCE = 0, 2 BCE = -1, 1 CE = 1. Useful for smooth arithmetic interpolation.
 */
export function toAstronomicalYear(historicalYear: number): number {
  if (!isValidHistoricalYear(historicalYear)) {
    throw new Error(`Invalid historical year: ${historicalYear}`);
  }
  return historicalYear < 0 ? historicalYear + 1 : historicalYear;
}

/**
 * Converts a continuous astronomical year back to the nearest valid historical integer year.
 */
export function fromAstronomicalYear(astronomicalYear: number): number {
  const rounded = Math.round(astronomicalYear);
  return rounded <= 0 ? rounded - 1 : rounded;
}

/**
 * Returns the primary chronological anchor year for an event (midpoint for ranges).
 * Returns null for events with unknown dates.
 */
export function getEventAnchorYear(
  event: Pick<HistoricalEvent, 'startYear' | 'endYear' | 'datePrecision'>
): number | null {
  if (event.datePrecision === 'unknown' || event.startYear === null) {
    return null;
  }

  if (event.endYear !== undefined && event.endYear !== event.startYear) {
    const astroStart = toAstronomicalYear(event.startYear);
    const astroEnd = toAstronomicalYear(event.endYear);
    return fromAstronomicalYear((astroStart + astroEnd) / 2);
  }

  return event.startYear;
}

/**
 * Steps a historical year forward or backward by delta years,
 * automatically skipping year 0 and clamping within [minYear, maxYear].
 */
export function stepHistoricalYear(
  currentYear: number,
  delta: number,
  minYear: number,
  maxYear: number
): number {
  const astroCurrent = toAstronomicalYear(currentYear);
  const astroMin = toAstronomicalYear(minYear);
  const astroMax = toAstronomicalYear(maxYear);
  const clamped = Math.max(astroMin, Math.min(astroMax, astroCurrent + delta));
  return fromAstronomicalYear(clamped);
}
