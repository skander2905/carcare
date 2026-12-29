'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Gauge, Plus } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { UserMenu } from '@/features/auth/user-menu';
import { NotificationBell } from '@/features/notifications/notification-bell';
import { CarSwitcher } from '@/features/vehicles/car-switcher';
import { env } from '@/lib/env';
import { cn } from '@/lib/utils';
import { useCurrentVehicle } from '@/lib/vehicles/use-current-vehicle';
import { AddSheet } from './add-sheet';
import { activeTab, tabsFor } from './nav-items';

/** The signed-in header. On a phone the tabs and Add move to the bottom bar. */
export function AppHeader() {
  const pathname = usePathname();
  const { id } = useCurrentVehicle();
  const current = activeTab(pathname);

  return (
    <header className="border-border/60 bg-background/80 sticky top-0 z-40 w-full border-b backdrop-blur-sm">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Link href="/dashboard" className="flex items-center gap-2 font-semibold tracking-tight">
          <Gauge className="text-primary size-5" aria-hidden />
          <span className="hidden md:inline">{env.appName}</span>
        </Link>

        <CarSwitcher />

        <nav aria-label="Main" className="ml-2 hidden items-center gap-1 sm:flex">
          {tabsFor(id).map((tab) => (
            <Link
              key={tab.key}
              href={tab.href}
              aria-current={tab.key === current ? 'page' : undefined}
              className={cn(
                'rounded-md px-2.5 py-1.5 text-sm transition-colors',
                tab.key === current
                  ? 'bg-muted text-foreground font-medium'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {tab.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <AddSheet>
            <Button size="sm" className="hidden sm:inline-flex">
              <Plus className="size-4" aria-hidden />
              Add
            </Button>
          </AddSheet>
          <span className="hidden sm:inline-flex">
            <ThemeToggle />
          </span>
          <NotificationBell />
          <UserMenu />
        </div>
      </div>
    </header>
  );
}
