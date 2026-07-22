import type { Employee, PriorityTier, PriorityTierId } from '../lib/types';
import { createRng, randomChoice, randomInt } from '../lib/random';

export const PRIORITY_TIERS: PriorityTier[] = [
  {
    id: 1,
    label: 'Active Employee — Duty Travel',
    description: 'On-duty repositioning; boards ahead of all leisure non-rev travel.',
  },
  {
    id: 2,
    label: 'Active Employee — Leisure',
    description: 'Employee traveling for personal reasons, ranked by seniority.',
  },
  { id: 3, label: 'Retiree', description: 'Retired employee travel privileges.' },
  { id: 4, label: 'Buddy Pass', description: 'Employee-sponsored guest pass, lowest boarding priority.' },
];

export function getTier(id: PriorityTierId): PriorityTier {
  const tier = PRIORITY_TIERS.find((t) => t.id === id);
  if (!tier) throw new Error(`Unknown priority tier: ${id}`);
  return tier;
}

/** The selectable "flying as" profiles, spanning every priority tier. */
export const SAMPLE_EMPLOYEES: Employee[] = [
  { id: 'emp-1', name: 'Jordan Reyes', role: 'Captain', tier: 1, seniorityRank: 42 },
  { id: 'emp-2', name: 'Casey Nguyen', role: 'Flight Attendant', tier: 2, seniorityRank: 310 },
  { id: 'emp-3', name: 'Sam Whitfield', role: 'Gate Agent', tier: 2, seniorityRank: 4200 },
  { id: 'emp-4', name: 'Alex Kim', role: 'Retiree', tier: 3, seniorityRank: 890 },
  { id: 'emp-5', name: 'Morgan Price', role: 'Buddy Pass Guest', tier: 4, seniorityRank: 5000 },
];

const FIRST_NAMES = [
  'Jamie', 'Taylor', 'Riley', 'Morgan', 'Casey', 'Jordan', 'Avery', 'Peyton',
  'Quinn', 'Rowan', 'Skyler', 'Reese', 'Emerson', 'Hayden', 'Dakota', 'Cameron',
  'Drew', 'Elliot', 'Finley', 'Harper', 'Kendall', 'Logan', 'Marley', 'Sage',
];
const LAST_NAMES = [
  'Bennett', 'Ortiz', 'Coleman', 'Whitfield', 'Nakamura', 'Silva', 'Okafor',
  'Larsen', 'Petrov', 'Alvarez', 'Chen', 'Murphy', 'Novak', 'Diallo', 'Reyes',
  'Sorensen', 'Kaur', 'Mitchell', 'Fontaine', 'Abara',
];
const ROLES = [
  'Flight Attendant', 'Gate Agent', 'Ramp Agent', 'Customer Service Rep',
  'Operations Agent', 'First Officer', 'Maintenance Tech', 'Dispatcher',
];
const TIER_WEIGHTS: [PriorityTierId, number][] = [
  [1, 0.08],
  [2, 0.42],
  [3, 0.28],
  [4, 0.22],
];

function weightedTier(rng: () => number): PriorityTierId {
  const roll = rng();
  let cumulative = 0;
  for (const [tier, weight] of TIER_WEIGHTS) {
    cumulative += weight;
    if (roll <= cumulative) return tier;
  }
  return 4;
}

function buildStandbyPool(size: number): Employee[] {
  const rng = createRng('jumpseat-standby-pool-v1');
  const pool: Employee[] = [];
  for (let i = 0; i < size; i++) {
    const first = randomChoice(rng, FIRST_NAMES);
    const last = randomChoice(rng, LAST_NAMES);
    pool.push({
      id: `pool-${i}`,
      name: `${first} ${last}`,
      role: randomChoice(rng, ROLES),
      tier: weightedTier(rng),
      seniorityRank: randomInt(rng, 1, 9999),
    });
  }
  return pool;
}

/** Background pool of "other employees" used to populate each flight's standby list. */
export const STANDBY_POOL: Employee[] = buildStandbyPool(80);
