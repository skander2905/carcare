import { describe, expect, it } from 'vitest';
import { activeTab, tabsFor } from './nav-items';

describe('activeTab', () => {
  it.each([
    ['/dashboard', 'home'],
    ['/vehicles/abc', 'home'],
    ['/vehicles/abc/fuel', 'more'],
    ['/vehicles/abc/expenses', 'costs'],
    ['/vehicles/abc/maintenance', 'service'],
    ['/vehicles/abc/reminders', 'more'],
    ['/vehicles/abc/details', 'more'],
    ['/vehicles/new', 'more'],
    ['/vehicles', 'more'],
    ['/more', 'more'],
    ['/settings', 'more'],
  ])('%s belongs to %s', (pathname, tab) => {
    expect(activeTab(pathname)).toBe(tab);
  });
});

describe('tabsFor', () => {
  it('leads into the car when there is one', () => {
    const hrefs = tabsFor('abc').map((tab) => tab.href);
    expect(hrefs).toEqual(['/vehicles/abc', '/vehicles/abc/maintenance', '/vehicles/abc/expenses', '/more']);
  });

  it('sends every car tab to the start page when there is no car', () => {
    const hrefs = tabsFor(null).map((tab) => tab.href);
    expect(hrefs).toEqual(['/dashboard', '/dashboard', '/dashboard', '/more']);
  });
});
