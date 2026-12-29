'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ExpenseRow } from '@/features/expenses/expense-row';
import { expenseKeys, expensesApi } from '@/lib/expenses/expenses-api';
import { type ExpenseFilters } from '@/lib/expenses/types';

const LATEST: ExpenseFilters = { page: 1, limit: 4 };

/** The last few things added, whatever they were: a service, a repair, a parking ticket. */
export function LatestCosts({ vehicleId, currency }: { vehicleId: string; currency: string }) {
  const expenses = useQuery({
    queryKey: expenseKeys.list(vehicleId, LATEST),
    queryFn: () => expensesApi.list(vehicleId, LATEST),
  });

  const rows = expenses.data?.data ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Latest</CardTitle>
        {rows.length > 0 ? (
          <CardAction>
            <Button asChild size="sm" variant="ghost">
              <Link href={`/vehicles/${vehicleId}/expenses`}>See all</Link>
            </Button>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent>
        {expenses.isLoading ? (
          <Skeleton className="h-12 w-full" />
        ) : expenses.isError ? (
          <div className="space-y-2">
            <p role="alert" className="text-sm font-medium">
              Could not load the latest costs
            </p>
            <Button variant="outline" size="sm" onClick={() => void expenses.refetch()}>
              Try again
            </Button>
          </div>
        ) : rows.length > 0 ? (
          <ul className="divide-border divide-y">
            {rows.map((expense) => (
              <li key={expense.id}>
                <ExpenseRow expense={expense} currency={currency} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-sm">
            Nothing added yet. Use Add to log a service, a repair or any other cost.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
