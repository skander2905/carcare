import { House, Menu, Receipt, Wrench, type LucideIcon } from 'lucide-react';

export type TabKey = 'home' | 'service' | 'costs' | 'more';

export interface Tab {
  key: TabKey;
  label: string;
  href: string;
  Icon: LucideIcon;
}

/** The tabs for a car. Without one, every car tab leads to the page that offers to add it. */
export function tabsFor(vehicleId: string | null): Tab[] {
  const car = (section = '') => (vehicleId ? `/vehicles/${vehicleId}${section}` : '/dashboard');

  return [
    { key: 'home', label: 'Home', href: car(), Icon: House },
    { key: 'service', label: 'Service', href: car('/maintenance'), Icon: Wrench },
    { key: 'costs', label: 'Costs', href: car('/expenses'), Icon: Receipt },
    { key: 'more', label: 'More', href: '/more', Icon: Menu },
  ];
}

/** Which tab a page belongs to. Everything without a tab of its own is reached from More. */
export function activeTab(pathname: string): TabKey {
  if (pathname === '/dashboard' || /^\/vehicles\/[^/]+$/.test(pathname)) {
    return pathname === '/vehicles/new' ? 'more' : 'home';
  }
  if (/^\/vehicles\/[^/]+\/expenses/.test(pathname)) return 'costs';
  if (/^\/vehicles\/[^/]+\/maintenance/.test(pathname)) return 'service';
  return 'more';
}
