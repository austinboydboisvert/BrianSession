import { AIRPORTS_BY_CODE } from './airports';

/** Fully interconnected hubs; every other airport is a spoke off 2-3 hubs. */
export const HUBS = ['ATL', 'ORD', 'DFW', 'DEN', 'LAX'] as const;

const SPOKE_CONNECTIONS: Record<string, string[]> = {
  JFK: ['ATL', 'ORD', 'DFW'],
  SFO: ['LAX', 'DEN', 'ORD'],
  SEA: ['DEN', 'LAX', 'ORD'],
  MIA: ['ATL', 'DFW'],
  PHX: ['DEN', 'LAX', 'DFW'],
  BOS: ['ATL', 'ORD', 'DFW'],
  LAS: ['LAX', 'DEN', 'DFW'],
  MCO: ['ATL', 'DFW'],
  IAH: ['DFW', 'DEN', 'ATL'],
  MSP: ['ORD', 'DEN', 'ATL'],
};

function buildEdges(): [string, string][] {
  const edges: [string, string][] = [];
  const addBidirectional = (a: string, b: string) => {
    edges.push([a, b]);
    edges.push([b, a]);
  };

  for (let i = 0; i < HUBS.length; i++) {
    for (let j = i + 1; j < HUBS.length; j++) {
      addBidirectional(HUBS[i], HUBS[j]);
    }
  }

  for (const [spoke, hubs] of Object.entries(SPOKE_CONNECTIONS)) {
    for (const hub of hubs) {
      addBidirectional(spoke, hub);
    }
  }

  return edges;
}

/** Every direct-flight route in the mock network, as [origin, destination] pairs. */
export const ROUTE_EDGES: [string, string][] = buildEdges();

export function greatCircleMiles(codeA: string, codeB: string): number {
  const a = AIRPORTS_BY_CODE[codeA];
  const b = AIRPORTS_BY_CODE[codeB];
  const earthRadiusMiles = 3958.8;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return earthRadiusMiles * 2 * Math.asin(Math.sqrt(h));
}

export function estimateFlightMinutes(codeA: string, codeB: string): number {
  const miles = greatCircleMiles(codeA, codeB);
  const cruiseSpeedMph = 480;
  const groundBufferMinutes = 35;
  return Math.round((miles / cruiseSpeedMph) * 60 + groundBufferMinutes);
}
