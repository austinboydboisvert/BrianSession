import { describe, expect, it } from 'vitest';
import { combineChance, computeLegChance, countAhead, predictedOpenSeats } from './standby';
import type { Employee, Flight, StandbyListEntry } from './types';

function makeEmployee(overrides: Partial<Employee> = {}): Employee {
  return { id: 'me', name: 'Test Employee', role: 'Gate Agent', tier: 2, seniorityRank: 100, ...overrides };
}

function makeFlight(overrides: Partial<Flight> = {}): Flight {
  return {
    id: 'f1',
    flightNumber: 'ZM100',
    origin: 'ATL',
    destination: 'ORD',
    departureTime: '2026-08-01T09:00:00',
    arrivalTime: '2026-08-01T11:00:00',
    durationMinutes: 120,
    aircraftType: 'Airbus A320',
    cabins: [
      { cabinClass: 'first', totalSeats: 12, bookedSeats: 6 },
      { cabinClass: 'economy', totalSeats: 138, bookedSeats: 100 },
    ],
    standbyLists: { first: [], economy: [] },
    loadFactor: 0.7,
    ...overrides,
  };
}

describe('countAhead', () => {
  it('counts higher-tier employees as ahead regardless of seniority', () => {
    const list: StandbyListEntry[] = [
      { employeeId: 'a', employeeName: 'A', tier: 1, seniorityRank: 9000 },
      { employeeId: 'b', employeeName: 'B', tier: 3, seniorityRank: 1 },
    ];
    expect(countAhead(list, makeEmployee({ tier: 2, seniorityRank: 5 }))).toBe(1);
  });

  it('within the same tier, breaks ties by seniority rank', () => {
    const list: StandbyListEntry[] = [
      { employeeId: 'a', employeeName: 'A', tier: 2, seniorityRank: 10 },
      { employeeId: 'b', employeeName: 'B', tier: 2, seniorityRank: 500 },
    ];
    expect(countAhead(list, makeEmployee({ tier: 2, seniorityRank: 200 }))).toBe(1);
  });

  it('returns 0 when the employee outranks everyone on the list', () => {
    const list: StandbyListEntry[] = [{ employeeId: 'a', employeeName: 'A', tier: 4, seniorityRank: 1 }];
    expect(countAhead(list, makeEmployee({ tier: 1, seniorityRank: 1 }))).toBe(0);
  });
});

describe('predictedOpenSeats', () => {
  it('never goes negative', () => {
    expect(predictedOpenSeats(100, 100, 0.99)).toBe(0);
  });

  it('uses the greater of current bookings and the load-factor projection', () => {
    expect(predictedOpenSeats(100, 90, 0.5)).toBe(10); // bookings dominate
    expect(predictedOpenSeats(100, 30, 0.9)).toBe(10); // load factor dominates
  });
});

describe('computeLegChance', () => {
  it('gives a senior, high-tier employee a better outcome than a low-tier one on the same flight', () => {
    const standbyList: StandbyListEntry[] = Array.from({ length: 5 }, (_, i) => ({
      employeeId: `p${i}`,
      employeeName: `P${i}`,
      tier: 2,
      seniorityRank: i,
    }));
    const flight = makeFlight({
      cabins: [
        { cabinClass: 'first', totalSeats: 12, bookedSeats: 6 },
        { cabinClass: 'economy', totalSeats: 138, bookedSeats: 120 },
      ],
      loadFactor: 0.9,
      standbyLists: { first: [], economy: standbyList },
    });

    const senior = computeLegChance(flight, 'economy', makeEmployee({ tier: 1, seniorityRank: 1 }));
    const junior = computeLegChance(flight, 'economy', makeEmployee({ tier: 4, seniorityRank: 9000 }));

    expect(senior.listAhead).toBe(0);
    expect(junior.listAhead).toBe(5);
    expect(senior.percent).toBeGreaterThan(junior.percent);
  });

  it('labels a wide-open flight as Very Likely', () => {
    const flight = makeFlight({
      cabins: [
        { cabinClass: 'first', totalSeats: 12, bookedSeats: 2 },
        { cabinClass: 'economy', totalSeats: 138, bookedSeats: 20 },
      ],
      loadFactor: 0.2,
      standbyLists: { first: [], economy: [] },
    });
    const result = computeLegChance(flight, 'economy', makeEmployee());
    expect(result.label).toBe('Very Likely');
  });

  it('labels a full flight with a long list as Very Unlikely', () => {
    const standbyList: StandbyListEntry[] = Array.from({ length: 20 }, (_, i) => ({
      employeeId: `p${i}`,
      employeeName: `P${i}`,
      tier: 1,
      seniorityRank: i,
    }));
    const flight = makeFlight({
      cabins: [
        { cabinClass: 'first', totalSeats: 12, bookedSeats: 12 },
        { cabinClass: 'economy', totalSeats: 138, bookedSeats: 138 },
      ],
      loadFactor: 0.99,
      standbyLists: { first: [], economy: standbyList },
    });
    const result = computeLegChance(flight, 'economy', makeEmployee({ tier: 4, seniorityRank: 9999 }));
    expect(result.label).toBe('Very Unlikely');
  });

  it('throws if the flight has no inventory for the requested cabin', () => {
    const flight = makeFlight({ cabins: [{ cabinClass: 'economy', totalSeats: 138, bookedSeats: 100 }] });
    expect(() => computeLegChance(flight, 'first', makeEmployee())).toThrow();
  });
});

describe('combineChance', () => {
  it('takes the weakest leg as the overall itinerary chance', () => {
    const good = { label: 'Very Likely' as const, percent: 90, openSeatsEstimate: 10, listAhead: 0 };
    const bad = { label: 'Unlikely' as const, percent: 30, openSeatsEstimate: 1, listAhead: 3 };
    expect(combineChance([good, bad])).toEqual(bad);
  });

  it('throws on an empty list', () => {
    expect(() => combineChance([])).toThrow();
  });
});
