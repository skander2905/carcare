'use client';

import { Badge } from '@/components/ui/badge';
import { HomeFigures } from '@/features/home/home-figures';
import { LatestCosts } from '@/features/home/latest-costs';
import { NeedsAttention } from '@/features/home/needs-attention';
import { VehiclePage } from '@/features/vehicles/vehicle-page';
import { formatKm, vehicleTitle } from '@/lib/vehicles/format';

/** The car's home: what is due, what it cost, what was last added. Everything else is under More. */
export default function VehicleHomePage() {
  return (
    <VehiclePage>
      {(vehicle) => (
        <>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight">{vehicleTitle(vehicle)}</h1>
              {vehicle.archivedAt ? <Badge variant="secondary">Archived</Badge> : null}
            </div>
            <p className="text-muted-foreground text-sm">
              {formatKm(vehicle.currentOdometerKm)} · {vehicle.licensePlate}
            </p>
          </div>

          <NeedsAttention vehicleId={vehicle.id} />
          <HomeFigures vehicleId={vehicle.id} currency={vehicle.currency} />
          <LatestCosts vehicleId={vehicle.id} currency={vehicle.currency} />
        </>
      )}
    </VehiclePage>
  );
}
