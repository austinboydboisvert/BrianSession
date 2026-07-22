export type CabinClass = 'first' | 'economy';

export interface Airport {
  code: string;
  name: string;
  city: string;
  state: string;
  lat: number;
  lon: number;
}

export type PriorityTierId = 1 | 2 | 3 | 4;

export interface PriorityTier {
  id: PriorityTierId;
  label: string;
  description: string;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  tier: PriorityTierId;
  /** Lower rank boards first within the same tier. */
  seniorityRank: number;
}

export interface CabinInventory {
  cabinClass: CabinClass;
  totalSeats: number;
  bookedSeats: number;
}

export interface StandbyListEntry {
  employeeId: string;
  employeeName: string;
  tier: PriorityTierId;
  seniorityRank: number;
}

export interface Flight {
  id: string;
  flightNumber: string;
  origin: string;
  destination: string;
  /** Local wall-clock time, no UTC offset (see lib/format.ts). */
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  aircraftType: string;
  cabins: CabinInventory[];
  standbyLists: Record<CabinClass, StandbyListEntry[]>;
  /** Historical average load factor (0-1) used to project final seat count. */
  loadFactor: number;
}

export type ChanceLabel = 'Very Likely' | 'Likely' | 'Unlikely' | 'Very Unlikely';

export interface ChanceResult {
  label: ChanceLabel;
  percent: number;
  openSeatsEstimate: number;
  listAhead: number;
}

export interface ItineraryLeg {
  flight: Flight;
  cabinClass: CabinClass;
  chance: ChanceResult;
}

export interface Itinerary {
  id: string;
  legs: ItineraryLeg[];
  origin: string;
  destination: string;
  totalDurationMinutes: number;
  layoverMinutes: number[];
  /** Weakest-link chance across all legs. */
  chance: ChanceResult;
  minOpenSeats: number;
}

export type MaxLayovers = 0 | 1 | 2;

export interface SearchParams {
  origin: string;
  destination: string;
  /** yyyy-mm-dd, local calendar date. */
  date: string;
  cabinClass: CabinClass;
  maxLayovers: MaxLayovers;
  employee: Employee;
}

export type SortMode = 'chance' | 'seats' | 'duration' | 'departure';
