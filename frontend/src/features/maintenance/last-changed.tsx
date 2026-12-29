'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatExpenseDate } from '@/lib/expenses/format';
import { maintenanceLabel } from '@/lib/maintenance/format';
import { maintenanceApi, maintenanceKeys } from '@/lib/maintenance/maintenance-api';
import { formatKm } from '@/lib/vehicles/format';

/** When each part was last changed: the question a garage asks. Nothing until a service is logged. */
export function LastChanged({ vehicleId }: { vehicleId: string }) {
  const lastDone = useQuery({
    queryKey: maintenanceKeys.lastDone(vehicleId),
    queryFn: () => maintenanceApi.lastDone(vehicleId),
  });

  if (!lastDone.data?.length) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Last changed</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="divide-border divide-y">
          {lastDone.data.map((row) => (
            <div key={row.type} className="flex items-baseline justify-between gap-4 py-2 text-sm">
              <dt className="font-medium">{maintenanceLabel(row.type)}</dt>
              <dd className="text-muted-foreground text-right tabular-nums">
                {formatExpenseDate(row.performedAt)} · {formatKm(row.odometerKm)}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
