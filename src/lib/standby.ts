import type { CabinClass, ChanceLabel, ChanceResult, Employee, Flight, StandbyListEntry } from './types';

interface PriorityLike {
  tier: number;
  seniorityRank: number;
}

function outranks(a: PriorityLike, b: PriorityLike): boolean {
  if (a.tier !== b.tier) return a.tier < b.tier;
  return a.seniorityRank < b.seniorityRank;
}

/** How many people on the standby list would board before this employee. */
export function countAhead(list: StandbyListEntry[], employee: Employee): number {
  return list.filter((entry) => outranks(entry, employee)).length;
}

/** Projects final open seats using the greater of current bookings or typical load factor. */
export function predictedOpenSeats(totalSeats: number, bookedSeats: number, loadFactor: number): number {
  const projectedBooked = Math.max(bookedSeats, Math.round(totalSeats * loadFactor));
  return Math.max(0, totalSeats - projectedBooked);
}

function percentFromMargin(margin: number, totalSeats: number): number {
  const denominator = Math.max(totalSeats * 0.15, 3);
  const raw = 50 + (margin / denominator) * 50;
  return Math.min(98, Math.max(2, Math.round(raw)));
}

function labelFromPercent(percent: number): ChanceLabel {
  if (percent >= 75) return 'Very Likely';
  if (percent >= 50) return 'Likely';
  if (percent >= 25) return 'Unlikely';
  return 'Very Unlikely';
}

export function computeLegChance(flight: Flight, cabinClass: CabinClass, employee: Employee): ChanceResult {
  const cabin = flight.cabins.find((c) => c.cabinClass === cabinClass);
  if (!cabin) throw new Error(`Flight ${flight.flightNumber} has no ${cabinClass} cabin`);

  const openSeats = predictedOpenSeats(cabin.totalSeats, cabin.bookedSeats, flight.loadFactor);
  const listAhead = countAhead(flight.standbyLists[cabinClass], employee);
  const margin = openSeats - listAhead;
  const percent = percentFromMargin(margin, cabin.totalSeats);

  return {
    label: labelFromPercent(percent),
    percent,
    openSeatsEstimate: openSeats,
    listAhead,
  };
}

/** Combines leg-level chances into one itinerary-level chance: the weakest leg wins. */
export function combineChance(legChances: ChanceResult[]): ChanceResult {
  if (legChances.length === 0) {
    throw new Error('Cannot combine an empty list of leg chances');
  }
  return legChances.reduce((worst, current) => (current.percent < worst.percent ? current : worst));
}
