import { describe, expect, it } from 'vitest';
import { searchItineraries, sortItineraries } from './routing';
import type { Employee, Flight, SearchParams } from './types';

const employee: Employee = { id: 'me', name: 'Test', role: 'Agent', tier: 1, seniorityRank: 1 };

function leg(overrides: Partial<Flight> & { id: string; origin: string; destination: string }): Flight {
  return {
    flightNumber: 'ZM1',
    departureTime: '2026-08-01T08:00:00',
    arrivalTime: '2026-08-01T10:00:00',
    durationMinutes: 120,
    aircraftType: 'Airbus A320',
    cabins: [
      { cabinClass: 'first', totalSeats: 10, bookedSeats: 2 },
      { cabinClass: 'economy', totalSeats: 100, bookedSeats: 20 },
    ],
    standbyLists: { first: [], economy: [] },
    loadFactor: 0.5,
    ...overrides,
  };
}

function baseParams(overrides: Partial<SearchParams> = {}): SearchParams {
  return {
    origin: 'AAA',
    destination: 'CCC',
    date: '2026-08-01',
    cabinClass: 'economy',
    maxLayovers: 2,
    employee,
    ...overrides,
  };
}

describe('searchItineraries', () => {
  it('finds a direct flight', () => {
    const flights = [leg({ id: 'direct', origin: 'AAA', destination: 'CCC' })];
    const results = searchItineraries(baseParams(), flights);
    expect(results).toHaveLength(1);
    expect(results[0].legs).toHaveLength(1);
  });

  it('finds a one-connection itinerary when no direct flight exists', () => {
    const flights = [
      leg({
        id: 'leg1',
        origin: 'AAA',
        destination: 'BBB',
        departureTime: '2026-08-01T08:00:00',
        arrivalTime: '2026-08-01T10:00:00',
      }),
      leg({
        id: 'leg2',
        origin: 'BBB',
        destination: 'CCC',
        departureTime: '2026-08-01T11:30:00',
        arrivalTime: '2026-08-01T13:00:00',
      }),
    ];
    const results = searchItineraries(baseParams(), flights);
    expect(results).toHaveLength(1);
    expect(results[0].legs.map((l) => l.flight.id)).toEqual(['leg1', 'leg2']);
    expect(results[0].layoverMinutes).toEqual([90]);
  });

  it('rejects connections that are too tight', () => {
    const flights = [
      leg({ id: 'leg1', origin: 'AAA', destination: 'BBB', departureTime: '2026-08-01T08:00:00', arrivalTime: '2026-08-01T10:00:00' }),
      leg({ id: 'leg2', origin: 'BBB', destination: 'CCC', departureTime: '2026-08-01T10:10:00', arrivalTime: '2026-08-01T11:00:00' }),
    ];
    expect(searchItineraries(baseParams(), flights)).toHaveLength(0);
  });

  it('rejects connections that are too long', () => {
    const flights = [
      leg({ id: 'leg1', origin: 'AAA', destination: 'BBB', departureTime: '2026-08-01T08:00:00', arrivalTime: '2026-08-01T10:00:00' }),
      leg({ id: 'leg2', origin: 'BBB', destination: 'CCC', departureTime: '2026-08-01T20:00:00', arrivalTime: '2026-08-01T21:00:00' }),
    ];
    expect(searchItineraries(baseParams(), flights)).toHaveLength(0);
  });

  it('respects maxLayovers', () => {
    const flights = [
      leg({ id: 'leg1', origin: 'AAA', destination: 'BBB', departureTime: '2026-08-01T08:00:00', arrivalTime: '2026-08-01T10:00:00' }),
      leg({ id: 'leg2', origin: 'BBB', destination: 'CCC', departureTime: '2026-08-01T11:00:00', arrivalTime: '2026-08-01T13:00:00' }),
    ];
    expect(searchItineraries(baseParams({ maxLayovers: 0 }), flights)).toHaveLength(0);
  });

  it('does not revisit an airport already in the itinerary', () => {
    const flights = [
      leg({ id: 'leg1', origin: 'AAA', destination: 'BBB', departureTime: '2026-08-01T08:00:00', arrivalTime: '2026-08-01T10:00:00' }),
      leg({ id: 'leg2', origin: 'BBB', destination: 'AAA', departureTime: '2026-08-01T11:00:00', arrivalTime: '2026-08-01T13:00:00' }),
      leg({ id: 'leg3', origin: 'AAA', destination: 'CCC', departureTime: '2026-08-01T14:00:00', arrivalTime: '2026-08-01T16:00:00' }),
    ];
    const results = searchItineraries(baseParams(), flights);
    expect(results.some((it) => it.legs.length === 3)).toBe(false);
  });

  it('only considers first legs departing on the requested date', () => {
    const flights = [
      leg({ id: 'wrong-day', origin: 'AAA', destination: 'CCC', departureTime: '2026-08-02T08:00:00', arrivalTime: '2026-08-02T10:00:00' }),
    ];
    expect(searchItineraries(baseParams({ date: '2026-08-01' }), flights)).toHaveLength(0);
  });

  it('returns an empty array when origin equals destination', () => {
    expect(searchItineraries(baseParams({ destination: 'AAA' }), [])).toEqual([]);
  });

  it('computes the overall chance as the weakest leg', () => {
    const flights = [
      leg({
        id: 'leg1',
        origin: 'AAA',
        destination: 'BBB',
        departureTime: '2026-08-01T08:00:00',
        arrivalTime: '2026-08-01T10:00:00',
        cabins: [
          { cabinClass: 'first', totalSeats: 10, bookedSeats: 1 },
          { cabinClass: 'economy', totalSeats: 100, bookedSeats: 5 },
        ],
        loadFactor: 0.1,
      }),
      leg({
        id: 'leg2',
        origin: 'BBB',
        destination: 'CCC',
        departureTime: '2026-08-01T11:00:00',
        arrivalTime: '2026-08-01T13:00:00',
        cabins: [
          { cabinClass: 'first', totalSeats: 10, bookedSeats: 10 },
          { cabinClass: 'economy', totalSeats: 100, bookedSeats: 100 },
        ],
        loadFactor: 0.99,
      }),
    ];
    const results = searchItineraries(baseParams(), flights);
    expect(results).toHaveLength(1);
    expect(results[0].chance.percent).toBe(results[0].legs[1].chance.percent);
  });
});

describe('sortItineraries', () => {
  it('sorts by most open seats when mode is seats', () => {
    const roomy = leg({
      id: 'roomy',
      origin: 'AAA',
      destination: 'CCC',
      departureTime: '2026-08-01T08:00:00',
      arrivalTime: '2026-08-01T10:00:00',
      cabins: [
        { cabinClass: 'first', totalSeats: 10, bookedSeats: 1 },
        { cabinClass: 'economy', totalSeats: 100, bookedSeats: 10 },
      ],
      loadFactor: 0.2,
    });
    const tight = leg({
      id: 'tight',
      origin: 'AAA',
      destination: 'CCC',
      departureTime: '2026-08-01T09:00:00',
      arrivalTime: '2026-08-01T11:00:00',
      cabins: [
        { cabinClass: 'first', totalSeats: 10, bookedSeats: 9 },
        { cabinClass: 'economy', totalSeats: 100, bookedSeats: 95 },
      ],
      loadFactor: 0.97,
    });
    const results = searchItineraries(baseParams(), [tight, roomy]);
    const sorted = sortItineraries(results, 'seats');
    expect(sorted[0].legs[0].flight.id).toBe('roomy');
  });

  it('sorts by earliest departure when mode is departure', () => {
    const early = leg({ id: 'early', origin: 'AAA', destination: 'CCC', departureTime: '2026-08-01T06:00:00', arrivalTime: '2026-08-01T08:00:00' });
    const late = leg({ id: 'late', origin: 'AAA', destination: 'CCC', departureTime: '2026-08-01T20:00:00', arrivalTime: '2026-08-01T22:00:00' });
    const results = searchItineraries(baseParams(), [late, early]);
    const sorted = sortItineraries(results, 'departure');
    expect(sorted[0].legs[0].flight.id).toBe('early');
  });

  it('does not mutate the array it was given', () => {
    const flights = [leg({ id: 'direct', origin: 'AAA', destination: 'CCC' })];
    const results = searchItineraries(baseParams(), flights);
    const original = [...results];
    sortItineraries(results, 'seats');
    expect(results).toEqual(original);
  });
});
