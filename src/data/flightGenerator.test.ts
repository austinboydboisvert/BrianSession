import { describe, expect, it } from 'vitest';
import { generateFlightDataset } from './flightGenerator';

describe('generateFlightDataset', () => {
  const flights = generateFlightDataset(new Date(2026, 6, 21), 3);

  it('generates a non-empty dataset', () => {
    expect(flights.length).toBeGreaterThan(0);
  });

  it('every flight arrives after it departs', () => {
    for (const flight of flights) {
      expect(Date.parse(flight.arrivalTime)).toBeGreaterThan(Date.parse(flight.departureTime));
    }
  });

  it('every flight has first and economy cabins with valid seat counts', () => {
    for (const flight of flights) {
      expect(flight.cabins.map((c) => c.cabinClass).sort()).toEqual(['economy', 'first']);
      for (const cabin of flight.cabins) {
        expect(cabin.bookedSeats).toBeGreaterThanOrEqual(0);
        expect(cabin.bookedSeats).toBeLessThanOrEqual(cabin.totalSeats);
      }
    }
  });

  it('standby lists are ordered by priority tier, then seniority', () => {
    for (const flight of flights) {
      for (const cabinClass of ['first', 'economy'] as const) {
        const list = flight.standbyLists[cabinClass];
        for (let i = 1; i < list.length; i++) {
          const prev = list[i - 1];
          const curr = list[i];
          const inOrder = prev.tier !== curr.tier ? prev.tier < curr.tier : prev.seniorityRank <= curr.seniorityRank;
          expect(inOrder).toBe(true);
        }
      }
    }
  });

  it('is deterministic for the same start date and day count', () => {
    const again = generateFlightDataset(new Date(2026, 6, 21), 3);
    expect(again.map((f) => f.id)).toEqual(flights.map((f) => f.id));
    expect(again[0]).toEqual(flights[0]);
  });

  it('only schedules flights within the requested day range', () => {
    const start = new Date(2026, 6, 21);
    const end = new Date(2026, 6, 24); // exclusive: start + 3 days
    for (const flight of flights) {
      const departure = new Date(flight.departureTime);
      expect(departure.getTime()).toBeGreaterThanOrEqual(start.getTime());
      expect(departure.getTime()).toBeLessThan(end.getTime());
    }
  });
});
