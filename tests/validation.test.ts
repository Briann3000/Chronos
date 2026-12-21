import { describe, expect, it } from 'vitest';
import {
  validateHistoricalDataset,
  validateHistoricalEvent,
} from '../src/domain/validation';
import { LocalJsonRepository } from '../src/data/repository';
import africaEvents from '../src/data/seed/africa-events.json';
import africaRelationships from '../src/data/seed/africa-relationships.json';
import kenyaEvents from '../src/data/seed/kenya-events.json';
import kenyaRelationships from '../src/data/seed/kenya-relationships.json';

function validEventFixture() {
  return {
    id: 'valid-event-1',
    title: 'Independence of Ghana',
    description: 'The Gold Coast attained independence as Ghana in 1957.',
    startYear: 1957,
    dateDisplay: '6 March 1957 CE',
    datePrecision: 'exact',
    category: 'political',
    region: 'west-africa',
    location: {
      name: 'Accra',
      modernCountry: 'Ghana',
      region: 'west-africa',
    },
    sources: [
      {
        id: 'src-britannica',
        title: 'Ghana: Independence',
        authorOrInstitution: 'Encyclopaedia Britannica',
        type: 'reference',
      },
    ],
  };
}

describe('Historical data validation & preservation', () => {
  it('flags missing event identifiers', () => {
    const evt = { ...validEventFixture(), id: '' };
    const issues = validateHistoricalEvent(evt);
    expect(issues.some((i) => i.field === 'id')).toBe(true);
  });

  it('flags invalid dates (year 0, inverted ranges)', () => {
    const yearZero = { ...validEventFixture(), startYear: 0 };
    expect(validateHistoricalEvent(yearZero).some((i) => i.field === 'startYear')).toBe(true);

    const invertedRange = {
      ...validEventFixture(),
      startYear: 1960,
      endYear: 1950,
      datePrecision: 'range',
    };
    expect(validateHistoricalEvent(invertedRange).some((i) => i.field === 'endYear')).toBe(true);
  });

  it('flags missing descriptions, invalid categories, and missing sources', () => {
    expect(
      validateHistoricalEvent({ ...validEventFixture(), description: '  ' }).some(
        (i) => i.field === 'description'
      )
    ).toBe(true);
    expect(
      validateHistoricalEvent({ ...validEventFixture(), category: 'mythology' }).some(
        (i) => i.field === 'category'
      )
    ).toBe(true);
    expect(
      validateHistoricalEvent({ ...validEventFixture(), sources: [] }).some(
        (i) => i.field === 'sources'
      )
    ).toBe(true);
  });

  it('preserves all 49 original African events and all 19 original relationships', async () => {
    expect(africaEvents.length).toBe(49);
    expect(africaRelationships.length).toBe(19);

    const repo = new LocalJsonRepository();
    const payload = await repo.loadDataset();

    const loadedEventIds = new Set(payload.events.map((e) => e.id));
    for (const orig of africaEvents) {
      expect(loadedEventIds.has(orig.id)).toBe(true);
    }

    const loadedRelIds = new Set(payload.relationships.map((r) => r.id));
    for (const origRel of africaRelationships) {
      expect(loadedRelIds.has(origRel.id)).toBe(true);
    }
  });

  it('validates the full merged Africa + expanded Kenya dataset with accurate coverage reporting', async () => {
    expect(kenyaEvents.length).toBeGreaterThanOrEqual(45);
    expect(kenyaRelationships.length).toBeGreaterThanOrEqual(20);

    const mergedEvents = [...africaEvents, ...kenyaEvents];
    const mergedRels = [...africaRelationships, ...kenyaRelationships];
    const validation = validateHistoricalDataset(mergedEvents, mergedRels);

    expect(validation.issues).toEqual([]);
    expect(validation.valid).toBe(true);

    const repo = new LocalJsonRepository();
    const payload = await repo.loadDataset();

    expect(payload.coverage.totalEvents).toBe(mergedEvents.length);
    expect(payload.coverage.totalRelationships).toBe(mergedRels.length);
    expect(payload.coverage.kenyaEvents).toBeGreaterThanOrEqual(50);
    expect(payload.coverage.otherAfricanEvents).toBe(46);
  });
});
