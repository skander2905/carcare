import { dayRange, toDateInputValue } from './format';

/**
 * Adds amounts exactly, in millimes. The API's amounts are fixed to three
 * decimal places, and a float sum of them would drift.
 */
export function sumAmounts(amounts: string[]): string {
  const millimes = amounts.reduce((total, amount) => {
    const [whole, fraction = ''] = amount.split('.');
    return total + Number(whole) * 1000 + Number(fraction.padEnd(3, '0').slice(0, 3));
  }, 0);

  return `${Math.trunc(millimes / 1000)}.${String(millimes % 1000).padStart(3, '0')}`;
}

/** The first of this month to the end of today, as the instants the API filters on. */
export function monthToDate(now = new Date()): { from?: string; to?: string } {
  const first = new Date(now.getFullYear(), now.getMonth(), 1);
  return dayRange(toDateInputValue(first), toDateInputValue(now));
}
