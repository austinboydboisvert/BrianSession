import type { CabinClass, Flight } from '../lib/types';
import { createRng, randomChoice, randomInt, shuffle } from '../lib/random';
import { toLocalDateString, toLocalISOString } from '../lib/format';
import { ROUTE_EDGES, HUBS, estimateFlightMinutes, greatCircleMiles } from './network';
import { STANDBY_POOL } from './employees';

interface AircraftSpec {
  name: string;
  maxRangeMiles: number;
  firstSeats: number;
  economySeats: number;
}

const AIRCRAFT_SPECS: AircraftSpec[] = [
  { name: 'Embraer E175', maxRangeMiles: 700, firstSeats: 9, economySeats: 65 },
  { name: 'Airbus A220-300', maxRangeMiles: 900, firstSeats: 12, economySeats: 96 },
  { name: 'Airbus A320', maxRangeMiles: 1500, firstSeats: 12, economySeats: 138 },
  { name: 'Boeing 737-800', maxRangeMiles: 1600, firstSeats: 16, economySeats: 144 },
  { name: 'Airbus A321neo', maxRangeMiles: 3200, firstSeats: 20, economySeats: 176 },
  { name: 'Boeing 757-200', maxRangeMiles: 3900, firstSeats: 20, economySeats: 158 },
];

function isHub(code: string): boolean {
  return (HUBS as readonly string[]).includes(code);
}

function pickAircraft(rng: () => number, miles: number): AircraftSpec {
  const eligible = AIRCRAFT_SPECS.filter((a) => a.maxRangeMiles >= miles);
  const pool = eligible.length > 0 ? eligible : AIRCRAFT_SPECS.slice(-2);
  return randomChoice(rng, pool);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function baseLoadFactor(origin: string, destination: string): number {
  return isHub(origin) && isHub(destination) ? 0.8 : 0.72;
}

function standbyRange(cabinClass: CabinClass, popular: boolean): [number, number] {
  if (cabinClass === 'first') return popular ? [1, 9] : [0, 6];
  return popular ? [3, 24] : [1, 16];
}

function buildStandbyList(rng: () => number, count: number) {
  return shuffle(rng, STANDBY_POOL)
    .slice(0, count)
    .map((employee) => ({
      employeeId: employee.id,
      employeeName: employee.name,
      tier: employee.tier,
      seniorityRank: employee.seniorityRank,
    }))
    .sort((a, b) => (a.tier !== b.tier ? a.tier - b.tier : a.seniorityRank - b.seniorityRank));
}

function generateFlightsForRouteDay(origin: string, destination: string, date: Date): Flight[] {
  const dateStr = toLocalDateString(date);
  const rng = createRng(`jumpseat-flight-v1-${origin}-${destination}-${dateStr}`);
  const miles = greatCircleMiles(origin, destination);
  const popular = isHub(origin) && isHub(destination);

  const numDepartures = randomInt(rng, 2, 4);
  const hourSlots = shuffle(rng, [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21])
    .slice(0, numDepartures)
    .sort((a, b) => a - b);

  const flights: Flight[] = [];

  hourSlots.forEach((hour, index) => {
    const minute = randomChoice(rng, [0, 15, 30, 45]);
    const departure = new Date(date);
    departure.setHours(hour, minute, 0, 0);

    const aircraft = pickAircraft(rng, miles);
    const durationMinutes = Math.max(35, estimateFlightMinutes(origin, destination) + randomInt(rng, -8, 12));
    const arrival = new Date(departure.getTime() + durationMinutes * 60000);

    const loadFactor = clamp(baseLoadFactor(origin, destination) + (rng() - 0.5) * 0.5, 0.35, 0.99);
    const firstLoadFactor = clamp(loadFactor + 0.1, 0, 0.99);

    const firstBooked = Math.round(aircraft.firstSeats * clamp(firstLoadFactor + (rng() - 0.5) * 0.1, 0, 1));
    const economyBooked = Math.round(aircraft.economySeats * clamp(loadFactor + (rng() - 0.5) * 0.1, 0, 1));

    const [firstMin, firstMax] = standbyRange('first', popular);
    const [ecoMin, ecoMax] = standbyRange('economy', popular);

    flights.push({
      id: `${origin}${destination}-${dateStr}-${hour}${minute}-${index}`,
      flightNumber: `ZM${randomInt(rng, 100, 2899)}`,
      origin,
      destination,
      departureTime: toLocalISOString(departure),
      arrivalTime: toLocalISOString(arrival),
      durationMinutes,
      aircraftType: aircraft.name,
      cabins: [
        { cabinClass: 'first', totalSeats: aircraft.firstSeats, bookedSeats: Math.min(firstBooked, aircraft.firstSeats) },
        { cabinClass: 'economy', totalSeats: aircraft.economySeats, bookedSeats: Math.min(economyBooked, aircraft.economySeats) },
      ],
      standbyLists: {
        first: buildStandbyList(rng, randomInt(rng, firstMin, firstMax)),
        economy: buildStandbyList(rng, randomInt(rng, ecoMin, ecoMax)),
      },
      loadFactor,
    });
  });

  return flights;
}

/** Generates the full mock flight schedule for `days` calendar days starting at `startDate`. */
export function generateFlightDataset(startDate: Date, days: number): Flight[] {
  const flights: Flight[] = [];
  for (let dayOffset = 0; dayOffset < days; dayOffset++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + dayOffset);
    for (const [origin, destination] of ROUTE_EDGES) {
      flights.push(...generateFlightsForRouteDay(origin, destination, date));
    }
  }
  return flights;
}
