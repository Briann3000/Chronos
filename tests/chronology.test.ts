import { describe, expect, it } from 'vitest';
import {
  formatEventDate,
  formatHistoricalYear,
  getEventAnchorYear,
  getHistoricalSpanYears,
  isValidHistoricalYear,
  parseHistoricalYearInput,
  stepHistoricalYear,
} from '../src/chronology/dateUtils';
import { isEventInTimeRange } from '../src/chronology/timeFilter';
import { scrubberTToYear, yearToScrubberT } from '../src/spatial/timelineScale';
import type { HistoricalEvent } from '../src/domain/types';

describe('Historical date handling (Deep Time, BCE & CE)', () => {
  it('handles BCE negative integer conversion and formatting', () => {
    expect(isValidHistoricalYear(-3100)).toBe(true);
    expect(isValidHistoricalYear(-1)).toBe(true);
    expect(isValidHistoricalYear(0)).toBe(false);

    expect(formatHistoricalYear(-3100)).toBe('3100 BCE');
    expect(formatHistoricalYear(-146)).toBe('146 BCE');
    expect(parseHistoricalYearInput('3100 BCE')).toBe(-3100);
    expect(parseHistoricalYearInput('146 BC')).toBe(-146);
    expect(parseHistoricalYearInput('-747')).toBe(-747);
    expect(parseHistoricalYearInput('0')).toBeNull();
    expect(parseHistoricalYearInput('0 BCE')).toBeNull();
  });

  it('handles deep-time Paleolithic dates (Ma / ka / tens of thousands BCE)', () => {
    expect(formatHistoricalYear(-3300000)).toBe('3.3 Ma');
    expect(formatHistoricalYear(-1530000, { approximate: true })).toBe('c. 1.53 Ma');
    expect(formatHistoricalYear(-76000)).toBe('76,000 BCE');

    expect(parseHistoricalYearInput('3.3 Ma')).toBe(-3300000);
    expect(parseHistoricalYearInput('c. 1.5 Ma')).toBe(-1500000);
    expect(parseHistoricalYearInput('76 ka')).toBe(-76000);
    expect(parseHistoricalYearInput('76,000 BCE')).toBe(-76000);
  });

  it('handles CE positive integer conversion and formatting', () => {
    expect(isValidHistoricalYear(1)).toBe(true);
    expect(isValidHistoricalYear(1963)).toBe(true);

    expect(formatHistoricalYear(1963)).toBe('1963 CE');
    expect(formatHistoricalYear(1963, { compact: true })).toBe('1963');
    expect(parseHistoricalYearInput('1963 CE')).toBe(1963);
    expect(parseHistoricalYearInput('1896 AD')).toBe(1896);
    expect(parseHistoricalYearInput('2002')).toBe(2002);
  });

  it('handles approximate dates explicitly', () => {
    expect(formatHistoricalYear(-814, { approximate: true })).toBe('c. 814 BCE');
    expect(parseHistoricalYearInput('c. 814 BCE')).toBe(-814);

    expect(
      formatEventDate({
        startYear: -3100,
        dateDisplay: '',
        datePrecision: 'approximate',
      })
    ).toBe('c. 3100 BCE');
  });

  it('handles date ranges and BCE-to-CE boundary spans accurately', () => {
    expect(getHistoricalSpanYears(-1, 1)).toBe(1);
    expect(getHistoricalSpanYears(-2580, -2560)).toBe(20);
    expect(getHistoricalSpanYears(1884, 1885)).toBe(1);

    const rangeEvent: Pick<HistoricalEvent, 'startYear' | 'endYear' | 'datePrecision'> = {
      startYear: -200,
      endYear: 300,
      datePrecision: 'range',
    };
    expect(getEventAnchorYear(rangeEvent)).toBe(51);

    expect(isEventInTimeRange(rangeEvent, -500, -100)).toBe(true);
    expect(isEventInTimeRange(rangeEvent, 200, 500)).toBe(true);
    expect(isEventInTimeRange(rangeEvent, 301, 500)).toBe(false);
  });

  it('handles unknown dates safely without producing NaN', () => {
    expect(formatHistoricalYear(null)).toBe('Unknown Date');
    const unknownEvent: Pick<
      HistoricalEvent,
      'startYear' | 'endYear' | 'dateDisplay' | 'datePrecision'
    > = {
      startYear: null,
      dateDisplay: '',
      datePrecision: 'unknown',
    };

    expect(formatEventDate(unknownEvent)).toBe('Unknown Date');
    expect(getEventAnchorYear(unknownEvent)).toBeNull();
    expect(isEventInTimeRange(unknownEvent, -3500000, 2025)).toBe(false);
    expect(
      isEventInTimeRange(unknownEvent, -3500000, 2025, { includeUnknownDates: true })
    ).toBe(true);
  });

  it('steps years across the BCE/CE boundary without landing on year 0', () => {
    expect(stepHistoricalYear(-10, 10, -3500000, 2025)).toBe(1);
    expect(stepHistoricalYear(1, -1, -3500000, 2025)).toBe(-1);
  });

  it('maps deep-time and modern years monotonically on the multi-scale scrubber', () => {
    const years = [-3300000, -76000, -3100, 330, 1498, 1895, 1963, 2010];
    const ts = years.map((y) => yearToScrubberT(y));
    for (let i = 1; i < ts.length; i += 1) {
      expect(ts[i]).toBeGreaterThan(ts[i - 1]);
    }
    // Round-trip modern year within 1 year
    expect(Math.abs(scrubberTToYear(yearToScrubberT(1963)) - 1963)).toBeLessThanOrEqual(1);
  });
});
