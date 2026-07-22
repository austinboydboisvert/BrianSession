import { describe, expect, it } from 'vitest';
import { createRng, hashString, randomInt, shuffle } from './random';

describe('createRng', () => {
  it('produces the same sequence for the same seed', () => {
    const a = createRng('seed-1');
    const b = createRng('seed-1');
    const seqA = Array.from({ length: 5 }, () => a());
    const seqB = Array.from({ length: 5 }, () => b());
    expect(seqA).toEqual(seqB);
  });

  it('produces different sequences for different seeds', () => {
    const a = createRng('seed-1');
    const b = createRng('seed-2');
    const seqA = Array.from({ length: 5 }, () => a());
    const seqB = Array.from({ length: 5 }, () => b());
    expect(seqA).not.toEqual(seqB);
  });
});

describe('hashString', () => {
  it('is deterministic', () => {
    expect(hashString('abc')).toBe(hashString('abc'));
  });

  it('differs for different inputs', () => {
    expect(hashString('abc')).not.toBe(hashString('abd'));
  });
});

describe('randomInt', () => {
  it('stays within the requested bounds', () => {
    const rng = createRng('bounds-check');
    for (let i = 0; i < 200; i++) {
      const value = randomInt(rng, 3, 7);
      expect(value).toBeGreaterThanOrEqual(3);
      expect(value).toBeLessThanOrEqual(7);
    }
  });
});

describe('shuffle', () => {
  it('returns a permutation of the input without mutating it', () => {
    const rng = createRng('shuffle-check');
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(rng, input);
    expect(result).toHaveLength(input.length);
    expect([...result].sort()).toEqual([...input].sort());
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });
});
