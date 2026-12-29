import { describe, expect, it } from 'vitest';
import { monthToDate, sumAmounts } from './total';

describe('sumAmounts', () => {
  it('adds millimes exactly, where floats would drift', () => {
    expect(sumAmounts(['0.100', '0.200'])).toBe('0.300');
    expect(sumAmounts(['45.500', '2.000', '264.505'])).toBe('312.005');
  });

  it('is zero for nothing', () => {
    expect(sumAmounts([])).toBe('0.000');
  });

  it('accepts amounts written with fewer decimals', () => {
    expect(sumAmounts(['80', '2.5'])).toBe('82.500');
  });
});

describe('monthToDate', () => {
  it('runs from the first of the month to the end of today', () => {
    const range = monthToDate(new Date(2026, 11, 29, 15, 30));
    expect(new Date(range.from!)).toEqual(new Date(2026, 11, 1, 0, 0, 0, 0));
    expect(new Date(range.to!)).toEqual(new Date(2026, 11, 29, 23, 59, 59, 999));
  });
});
