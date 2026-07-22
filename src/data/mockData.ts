import { generateFlightDataset } from './flightGenerator';
import { toLocalDateString } from '../lib/format';

const DATASET_DAYS = 10;

function startOfToday(): Date {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
}

/** The full mock flight schedule, generated once at load time for today + the next 9 days. */
export const FLIGHTS = generateFlightDataset(startOfToday(), DATASET_DAYS);

export function getAvailableDates(): string[] {
  const start = startOfToday();
  const dates: string[] = [];
  for (let i = 0; i < DATASET_DAYS; i++) {
    const date = new Date(start);
    date.setDate(date.getDate() + i);
    dates.push(toLocalDateString(date));
  }
  return dates;
}
