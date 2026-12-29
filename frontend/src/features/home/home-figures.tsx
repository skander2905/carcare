'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { type ReactNode } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { expenseKeys, expensesApi } from '@/lib/expenses/expenses-api';
import { formatExpenseDate } from '@/lib/expenses/format';
import { monthToDate, sumAmounts } from '@/lib/expenses/total';
import { type ExpenseFilters } from '@/lib/expenses/types';
import { maintenanceLabel } from '@/lib/maintenance/format';
import { maintenanceApi, maintenanceKeys } from '@/lib/maintenance/maintenance-api';
import { type MaintenanceFilters } from '@/lib/maintenance/types';
import { formatKm, formatMoney } from '@/lib/vehicles/format';

function Figure({
  href,
  label,
  value,
  detail,
  loading,
}: {
  href: string;
  label: string;
  value: ReactNode;
  detail: ReactNode;
  loading: boolean;
}) {
  return (
    <Link
      href={href}
      className="bg-card text-card-foreground hover:border-primary/40 block space-y-1 rounded-xl border p-4 transition-colors"
    >
      <p className="text-muted-foreground text-xs">{label}</p>
      {loading ? (
        <Skeleton className="h-7 w-24" />
      ) : (
        <p className="truncate text-xl font-semibold tabular-nums">{value}</p>
      )}
      <p className="text-muted-foreground truncate text-xs">{loading ? ' ' : detail}</p>
    </Link>
  );
}

const LAST_SERVICE: MaintenanceFilters = { page: 1, limit: 1 };

/** Two figures at a glance: what the car cost this month, and when it was last serviced. */
export function HomeFigures({ vehicleId, currency }: { vehicleId: string; currency: string }) {
  // One page of 100 is the API's most; a car rarely has more costs in a month.
  const monthFilters: ExpenseFilters = { ...monthToDate(), page: 1, limit: 100 };
  const month = useQuery({
    // Keyed by the day, not the instant, so it is one cache entry per day.
    queryKey: expenseKeys.list(vehicleId, { from: monthFilters.from, page: 1, limit: 100 }),
    queryFn: () => expensesApi.list(vehicleId, monthFilters),
  });
  const service = useQuery({
    queryKey: maintenanceKeys.list(vehicleId, LAST_SERVICE),
    queryFn: () => maintenanceApi.list(vehicleId, LAST_SERVICE),
  });

  const count = month.data?.meta.total ?? 0;
  const total = sumAmounts(month.data?.data.map((expense) => expense.amount) ?? []);
  const last = service.data?.data[0];

  return (
    <div className="grid grid-cols-2 gap-3">
      <Figure
        href={`/vehicles/${vehicleId}/expenses`}
        label="This month"
        loading={month.isLoading}
        value={
          month.isError ? '—' : `${month.data?.meta.hasNext ? 'Over ' : ''}${formatMoney(total, currency)}`
        }
        detail={
          month.isError
            ? 'Could not load'
            : count === 0
              ? 'Nothing spent yet'
              : count === 1
                ? '1 cost'
                : `${count} costs`
        }
      />
      <Figure
        href={`/vehicles/${vehicleId}/maintenance`}
        label="Last service"
        loading={service.isLoading}
        value={service.isError ? '—' : last ? maintenanceLabel(last.type) : 'None yet'}
        detail={
          service.isError
            ? 'Could not load'
            : last
              ? `${formatExpenseDate(last.performedAt)} · ${formatKm(last.odometerKm)}`
              : 'Log the last one you remember'
        }
      />
    </div>
  );
}
