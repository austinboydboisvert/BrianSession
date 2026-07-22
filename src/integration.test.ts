import { describe, expect, it } from 'vitest';
import { FLIGHTS, getAvailableDates } from './data/mockData';
import { searchItineraries } from './lib/routing';
import { SAMPLE_EMPLOYEES } from './data/employees';

describe('end-to-end search against the generated mock dataset', () => {
  const [firstDate] = getAvailableDates();
  const employee = SAMPLE_EMPLOYEES[0];

  it('generates a non-trivial dataset', () => {
    expect(FLIGHTS.length).toBeGreaterThan(100);
  });

  it('finds itineraries between two well-connected hubs within a reasonable time', () => {
    const start = performance.now();
    const results = searchItineraries(
      { origin: 'ATL', destination: 'SEA', date: firstDate, cabinClass: 'economy', maxLayovers: 2, employee },
      FLIGHTS
    );
    const elapsed = performance.now() - start;

    expect(elapsed).toBeLessThan(1000);
    expect(results.length).toBeGreaterThan(0);
    for (const itinerary of results) {
      expect(itinerary.origin).toBe('ATL');
      expect(itinerary.destination).toBe('SEA');
      expect(itinerary.legs.length).toBeLessThanOrEqual(3);
    }
  });

  it('only returns itineraries in the requested cabin class', () => {
    const results = searchItineraries(
      { origin: 'ATL', destination: 'ORD', date: firstDate, cabinClass: 'first', maxLayovers: 0, employee },
      FLIGHTS
    );
    for (const itinerary of results) {
      for (const leg of itinerary.legs) {
        expect(leg.cabinClass).toBe('first');
      }
    }
  });

  it('results are sorted best-chance-first by default', () => {
    const results = searchItineraries(
      { origin: 'ATL', destination: 'DFW', date: firstDate, cabinClass: 'economy', maxLayovers: 1, employee },
      FLIGHTS
    );
    for (let i = 1; i < results.length; i++) {
      expect(results[i - 1].chance.percent).toBeGreaterThanOrEqual(results[i].chance.percent);
    }
  });
});
