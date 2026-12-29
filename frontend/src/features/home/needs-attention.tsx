'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Bell, ChevronRight, CircleCheck, Wrench, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusBadge } from '@/features/maintenance/status-badge';
import { dueSummary, needsAttention, type DueLike } from '@/lib/maintenance/format';
import { maintenanceApi, maintenanceKeys } from '@/lib/maintenance/maintenance-api';
import { type MaintenanceStatus } from '@/lib/maintenance/types';
import { reminderKeys, remindersApi } from '@/lib/reminders/reminders-api';

interface Item {
  key: string;
  name: string;
  due: DueLike;
  href: string;
  Icon: LucideIcon;
}

const URGENCY: Record<MaintenanceStatus, number> = {
  OVERDUE: 0,
  DUE: 1,
  DUE_SOON: 2,
  UPCOMING: 3,
  UNKNOWN: 4,
};

function ItemRow({ item }: { item: Item }) {
  return (
    <Link href={item.href} className="hover:bg-muted/50 -mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5">
      <item.Icon className="text-muted-foreground size-4 shrink-0" aria-hidden />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{item.name}</span>
        <span className="text-muted-foreground block truncate text-xs">{dueSummary(item.due)}</span>
      </span>
      <StatusBadge status={item.due.status} />
      <ChevronRight className="text-muted-foreground size-4 shrink-0" aria-hidden />
    </Link>
  );
}

/**
 * One list for everything with a due point. Services and reminders are stored
 * apart, but "what do I have to deal with" is one question.
 */
export function NeedsAttention({ vehicleId }: { vehicleId: string }) {
  const schedules = useQuery({
    queryKey: maintenanceKeys.schedules(vehicleId),
    queryFn: () => maintenanceApi.schedules(vehicleId),
  });
  const reminders = useQuery({
    queryKey: reminderKeys.all(vehicleId),
    queryFn: () => remindersApi.list(vehicleId),
  });

  const items: Item[] = [
    ...(schedules.data ?? [])
      .filter((s) => s.isActive)
      .map((s) => ({
        key: `s-${s.id}`,
        name: s.name,
        due: s.due,
        href: `/vehicles/${vehicleId}/maintenance`,
        Icon: Wrench,
      })),
    ...(reminders.data ?? [])
      .filter((r) => r.status === 'PENDING' && r.due)
      .map((r) => ({
        key: `r-${r.id}`,
        name: r.title,
        due: r.due as DueLike,
        href: `/vehicles/${vehicleId}/reminders`,
        Icon: Bell,
      })),
  ].sort((a, b) => URGENCY[a.due.status] - URGENCY[b.due.status]);

  const urgent = items.filter((item) => needsAttention(item.due.status));
  const next = items.filter((item) => item.due.status === 'UPCOMING').slice(0, 2);

  const isLoading = schedules.isLoading || reminders.isLoading;
  const isError = schedules.isError || reminders.isError;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{urgent.length > 0 ? 'Needs attention' : 'Coming up'}</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-12 w-full" />
        ) : isError ? (
          <div className="space-y-2">
            <p role="alert" className="text-sm font-medium">
              Could not load what is due
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                void schedules.refetch();
                void reminders.refetch();
              }}
            >
              Try again
            </Button>
          </div>
        ) : urgent.length > 0 ? (
          <ul>
            {urgent.map((item) => (
              <li key={item.key}>
                <ItemRow item={item} />
              </li>
            ))}
          </ul>
        ) : items.length > 0 ? (
          <div className="space-y-1">
            <p className="flex items-center gap-2 text-sm font-medium">
              <CircleCheck className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden />
              Nothing needs attention
            </p>
            <ul>
              {next.map((item) => (
                <li key={item.key}>
                  <ItemRow item={item} />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-muted-foreground text-sm">
              Tell CarCare what to watch, and it will warn you before it is due.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button asChild size="sm" variant="outline">
                <Link href={`/vehicles/${vehicleId}/maintenance`}>
                  <Wrench className="size-3.5" aria-hidden />
                  Oil change, tyres…
                </Link>
              </Button>
              <Button asChild size="sm" variant="outline">
                <Link href={`/vehicles/${vehicleId}/reminders?new=1`}>
                  <Bell className="size-3.5" aria-hidden />
                  Insurance, road tax…
                </Link>
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
