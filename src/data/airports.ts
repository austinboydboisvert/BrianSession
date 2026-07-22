import type { Airport } from '../lib/types';

export const AIRPORTS: Airport[] = [
  { code: 'ATL', name: 'Hartsfield-Jackson Atlanta International', city: 'Atlanta', state: 'GA', lat: 33.6407, lon: -84.4277 },
  { code: 'ORD', name: "O'Hare International", city: 'Chicago', state: 'IL', lat: 41.9742, lon: -87.9073 },
  { code: 'DFW', name: 'Dallas/Fort Worth International', city: 'Dallas', state: 'TX', lat: 32.8998, lon: -97.0403 },
  { code: 'DEN', name: 'Denver International', city: 'Denver', state: 'CO', lat: 39.8561, lon: -104.6737 },
  { code: 'LAX', name: 'Los Angeles International', city: 'Los Angeles', state: 'CA', lat: 33.9416, lon: -118.4085 },
  { code: 'JFK', name: 'John F. Kennedy International', city: 'New York', state: 'NY', lat: 40.6413, lon: -73.7781 },
  { code: 'SFO', name: 'San Francisco International', city: 'San Francisco', state: 'CA', lat: 37.6213, lon: -122.379 },
  { code: 'SEA', name: 'Seattle-Tacoma International', city: 'Seattle', state: 'WA', lat: 47.4502, lon: -122.3088 },
  { code: 'MIA', name: 'Miami International', city: 'Miami', state: 'FL', lat: 25.7959, lon: -80.287 },
  { code: 'PHX', name: 'Phoenix Sky Harbor International', city: 'Phoenix', state: 'AZ', lat: 33.4342, lon: -112.0116 },
  { code: 'BOS', name: 'Logan International', city: 'Boston', state: 'MA', lat: 42.3656, lon: -71.0096 },
  { code: 'LAS', name: 'Harry Reid International', city: 'Las Vegas', state: 'NV', lat: 36.084, lon: -115.1537 },
  { code: 'MCO', name: 'Orlando International', city: 'Orlando', state: 'FL', lat: 28.4312, lon: -81.3081 },
  { code: 'IAH', name: 'George Bush Intercontinental', city: 'Houston', state: 'TX', lat: 29.9902, lon: -95.3368 },
  { code: 'MSP', name: 'Minneapolis-Saint Paul International', city: 'Minneapolis', state: 'MN', lat: 44.8848, lon: -93.2223 },
];

export const AIRPORTS_BY_CODE: Record<string, Airport> = Object.fromEntries(
  AIRPORTS.map((airport) => [airport.code, airport])
);

export function getAirport(code: string): Airport {
  const airport = AIRPORTS_BY_CODE[code];
  if (!airport) throw new Error(`Unknown airport code: ${code}`);
  return airport;
}
