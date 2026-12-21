import { describe, expect, it } from 'vitest';
import type { HistoricalEvent } from '../src/domain/types';
import {
  latLonToXZ,
  resolveEventCoordinates,
  sampleKenyaElevation,
} from '../src/spatial/geoProjection';
import {
  computeContinentalKenyaClusters,
  computeGeographicAnchor,
  computeLandscapeNodes,
} from '../src/spatial/coordinates';
import { computeDrapedBorders } from '../src/spatial/borders';

function makeEvent(overrides: Partial<HistoricalEvent>): HistoricalEvent {
  return {
    id: 'test-event',
    title: 'Test Historical Event',
    description: 'Factual historical description.',
    startYear: 1963,
    dateDisplay: '1963 CE',
    datePrecision: 'exact',
    category: 'political',
    region: 'east-africa',
    country: 'Kenya',
    location: {
      name: 'Nairobi',
      modernCountry: 'Kenya',
      region: 'east-africa',
      latitude: -1.292,
      longitude: 36.822,
    },
    latitude: -1.292,
    longitude: 36.822,
    sources: [
      {
        id: 'src-1',
        title: 'National Museums of Kenya',
        authorOrInstitution: 'National Museums of Kenya',
        type: 'institution',
      },
    ],
    ...overrides,
  };
}

describe('Geographical projection & Historical Landscape layout', () => {
  it('maps real Kenyan geography consistently into 3D XZ space (North=-Z, East=+X)', () => {
    const [, turkanaZ] = latLonToXZ(3.948, 36.185, 'kenya'); // Koobi Fora
    const [nairobiX, nairobiZ] = latLonToXZ(-1.292, 36.822, 'kenya'); // Nairobi
    const [mombasaX, mombasaZ] = latLonToXZ(-4.063, 39.68, 'kenya'); // Mombasa
    const [kisumuX] = latLonToXZ(-0.091, 34.768, 'kenya'); // Lake Victoria

    // Lake Turkana is north of Nairobi; Mombasa is south & east of Nairobi; Kisumu is west
    expect(turkanaZ).toBeLessThan(nairobiZ);
    expect(mombasaZ).toBeGreaterThan(nairobiZ);
    expect(mombasaX).toBeGreaterThan(nairobiX);
    expect(kisumuX).toBeLessThan(nairobiX);
  });

  it('models recognizable Kenyan physiography (Mt. Kenya higher than Rift & Indian Ocean water)', () => {
    const mtKenya = sampleKenyaElevation(-0.15, 37.31);
    const riftFloor = sampleKenyaElevation(-0.7, 36.2);
    const indianOcean = sampleKenyaElevation(-3.5, 41.2);
    const lakeTurkana = sampleKenyaElevation(3.5, 36.1);

    expect(mtKenya.height).toBeGreaterThan(riftFloor.height);
    expect(indianOcean.isWater).toBe(true);
    expect(lakeTurkana.isWater).toBe(true);
  });

  it('keeps geographical positioning strictly independent of event chronology', () => {
    const ancientAtSite = makeEvent({ id: 'evt-old', startYear: -1500000 });
    const modernAtSite = makeEvent({ id: 'evt-new', startYear: 2010 });

    const anchorOld = computeGeographicAnchor(ancientAtSite, 'kenya');
    const anchorNew = computeGeographicAnchor(modernAtSite, 'kenya');

    expect(anchorOld.groundPosition).toEqual(anchorNew.groundPosition);
  });

  it('handles approximate and missing coordinates cleanly without crashing', () => {
    const noCoords = makeEvent({
      id: 'evt-no-coords',
      latitude: undefined,
      longitude: undefined,
      location: {
        name: 'East African Interior',
        modernCountry: 'Kenya',
        region: 'east-africa',
      },
    });

    const resolved = resolveEventCoordinates(noCoords);
    expect(resolved.isApproximateLocation).toBe(true);
    expect(Number.isFinite(resolved.latitude)).toBe(true);
    expect(Number.isFinite(resolved.longitude)).toBe(true);

    const [node] = computeLandscapeNodes([noCoords], { scope: 'kenya' });
    expect(node.isApproximateLocation).toBe(true);
    expect(node.position.every(Number.isFinite)).toBe(true);
  });

  it('stacks co-located multi-period events vertically in chronological order with LOD label budgeting', () => {
    const e1 = makeEvent({ id: 'mombasa-1498', startYear: 1498, latitude: -4.05, longitude: 39.67 });
    const e2 = makeEvent({ id: 'mombasa-1698', startYear: 1698, latitude: -4.06, longitude: 39.68 });
    const e3 = makeEvent({ id: 'mombasa-1895', startYear: 1895, latitude: -4.04, longitude: 39.67 });

    const nodes = computeLandscapeNodes([e3, e1, e2], {
      scope: 'kenya',
      maxDefaultLabels: 2,
    });

    const n1498 = nodes.find((n) => n.event.id === 'mombasa-1498')!;
    const n1698 = nodes.find((n) => n.event.id === 'mombasa-1698')!;
    const n1895 = nodes.find((n) => n.event.id === 'mombasa-1895')!;

    // Older sits closer to ground; newer rises vertically
    expect(n1498.position[1]).toBeLessThan(n1698.position[1]);
    expect(n1698.position[1]).toBeLessThan(n1895.position[1]);

    // LOD label budget is strictly enforced
    const labeledCount = nodes.filter((n) => n.showDefaultLabel).length;
    expect(labeledCount).toBeLessThanOrEqual(2);
  });

  it('drapes era-filtered borders onto terrain elevation and clusters Kenya events in Africa Atlas', () => {
    const borders = computeDrapedBorders('africa', [1895, 2025]);
    expect(borders.some((b) => b.id === 'focus-ring-kenya')).toBe(true);
    expect(borders.every((b) => b.points.length > 5)).toBe(true);

    const turkanaEvt = makeEvent({ id: 'ke-1', latitude: 3.9, longitude: 36.1 });
    const coastEvt = makeEvent({ id: 'ke-2', latitude: -4.05, longitude: 39.67 });
    const nairobiEvt = makeEvent({ id: 'ke-3', latitude: -1.29, longitude: 36.82 });
    const { clusters, clusteredEventIds } = computeContinentalKenyaClusters(
      [turkanaEvt, coastEvt, nairobiEvt],
      {}
    );

    expect(clusteredEventIds.size).toBe(3);
    expect(clusters.length).toBe(3);
  });
});
