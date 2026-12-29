'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCurrentVehicle } from '@/lib/vehicles/use-current-vehicle';
import { AddSheet } from './add-sheet';
import { activeTab, tabsFor, type Tab } from './nav-items';

function TabLink({ tab, active }: { tab: Tab; active: boolean }) {
  return (
    <Link
      href={tab.href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'flex flex-col items-center gap-0.5 py-2 text-[11px]',
        active ? 'text-foreground font-medium' : 'text-muted-foreground',
      )}
    >
      <tab.Icon className="size-5" aria-hidden />
      {tab.label}
    </Link>
  );
}

/** The phone's navigation: four places and, in the middle, the button that adds anything. */
export function BottomNav() {
  const pathname = usePathname();
  const { id } = useCurrentVehicle();
  const current = activeTab(pathname);
  const tabs = tabsFor(id);
  const isActive = (tab: Tab) => tab.key === current;

  return (
    <nav
      aria-label="Main"
      className="bg-background/95 fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 items-center border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-sm sm:hidden"
    >
      {tabs.slice(0, 2).map((tab) => (
        <TabLink key={tab.key} tab={tab} active={isActive(tab)} />
      ))}

      <div className="flex justify-center">
        <AddSheet>
          <button
            type="button"
            aria-label="Add"
            className="bg-primary text-primary-foreground flex size-11 items-center justify-center rounded-full"
          >
            <Plus className="size-5" aria-hidden />
          </button>
        </AddSheet>
      </div>

      {tabs.slice(2).map((tab) => (
        <TabLink key={tab.key} tab={tab} active={isActive(tab)} />
      ))}
    </nav>
  );
}
