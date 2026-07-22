import type { Flight, Itinerary, ItineraryLeg, SearchParams, SortMode } from './types';
import { combineChance, computeLegChance } from './standby';

const MIN_CONNECTION_MINUTES = 45;
const MAX_CONNECTION_MINUTES = 4 * 60;
const MAX_RESULTS = 25;

function isSameCalendarDay(localIso: string, dateStr: string): boolean {
  return localIso.slice(0, 10) === dateStr;
}

function buildItinerary(legs: ItineraryLeg[]): Itinerary {
  const first = legs[0].flight;
  const last = legs[legs.length - 1].flight;

  const layoverMinutes: number[] = [];
  for (let i = 1; i < legs.length; i++) {
    const gapMs = Date.parse(legs[i].flight.departureTime) - Date.parse(legs[i - 1].flight.arrivalTime);
    layoverMinutes.push(Math.round(gapMs / 60000));
  }

  const totalDurationMinutes = Math.round(
    (Date.parse(last.arrivalTime) - Date.parse(first.departureTime)) / 60000
  );

  return {
    id: legs.map((leg) => leg.flight.id).join('-'),
    legs,
    origin: first.origin,
    destination: last.destination,
    totalDurationMinutes,
    layoverMinutes,
    chance: combineChance(legs.map((leg) => leg.chance)),
    minOpenSeats: Math.min(...legs.map((leg) => leg.chance.openSeatsEstimate)),
  };
}

/**
 * Depth-first search over the flight list for itineraries from origin to destination,
 * within `maxLayovers` connections, respecting a realistic minimum/maximum connection
 * window. Operates purely on the `flights` array passed in — no dependency on the
 * static route network, so any flight list (real or a test fixture) works.
 */
export function searchItineraries(params: SearchParams, flights: Flight[]): Itinerary[] {
  const { origin, destination, date, cabinClass, maxLayovers, employee } = params;
  if (origin === destination) return [];

  const flightsByOrigin = new Map<string, Flight[]>();
  for (const flight of flights) {
    const existing = flightsByOrigin.get(flight.origin);
    if (existing) existing.push(flight);
    else flightsByOrigin.set(flight.origin, [flight]);
  }
  for (const list of flightsByOrigin.values()) {
    list.sort((a, b) => a.departureTime.localeCompare(b.departureTime));
  }

  const maxLegs = maxLayovers + 1;
  const results: Itinerary[] = [];

  function extend(legs: ItineraryLeg[], visited: Set<string>) {
    const currentAirport = legs.length === 0 ? origin : legs[legs.length - 1].flight.destination;

    if (legs.length > 0 && currentAirport === destination) {
      results.push(buildItinerary(legs));
      return;
    }
    if (legs.length >= maxLegs) return;

    const candidates = flightsByOrigin.get(currentAirport) ?? [];
    for (const flight of candidates) {
      if (visited.has(flight.destination)) continue;

      if (legs.length === 0) {
        if (!isSameCalendarDay(flight.departureTime, date)) continue;
      } else {
        const prevArrival = legs[legs.length - 1].flight.arrivalTime;
        const connectionMinutes = (Date.parse(flight.departureTime) - Date.parse(prevArrival)) / 60000;
        if (connectionMinutes < MIN_CONNECTION_MINUTES || connectionMinutes > MAX_CONNECTION_MINUTES) continue;
      }

      const chance = computeLegChance(flight, cabinClass, employee);
      const nextVisited = new Set(visited);
      nextVisited.add(flight.destination);
      extend([...legs, { flight, cabinClass, chance }], nextVisited);
    }
  }

  extend([], new Set([origin]));

  results.sort((a, b) => b.chance.percent - a.chance.percent || a.totalDurationMinutes - b.totalDurationMinutes);
  return results.slice(0, MAX_RESULTS);
}

export function sortItineraries(itineraries: Itinerary[], mode: SortMode): Itinerary[] {
  const copy = [...itineraries];
  switch (mode) {
    case 'seats':
      return copy.sort((a, b) => b.minOpenSeats - a.minOpenSeats || b.chance.percent - a.chance.percent);
    case 'duration':
      return copy.sort((a, b) => a.totalDurationMinutes - b.totalDurationMinutes);
    case 'departure':
      return copy.sort((a, b) => a.legs[0].flight.departureTime.localeCompare(b.legs[0].flight.departureTime));
    case 'chance':
    default:
      return copy.sort((a, b) => b.chance.percent - a.chance.percent || a.totalDurationMinutes - b.totalDurationMinutes);
  }
}
