'use client';

import { Suspense } from 'react';
import { ConsumptionPanel } from '@/features/fuel/consumption-panel';
import { FuelLog } from '@/features/fuel/fuel-log';
import { VehiclePage } from '@/features/vehicles/vehicle-page';
import { useNewIntent } from '@/lib/navigation/use-new-intent';
import { vehicleTitle } from '@/lib/vehicles/format';

function VehicleFuel() {
  const stamp = useNewIntent();

  return (
    <VehiclePage
      title="Fuel"
      back={{ href: '/more', label: 'More' }}
      subtitle={(vehicle) =>
        `Fill-ups and fuel economy for ${vehicleTitle(vehicle)} · ${vehicle.licensePlate}`
      }
    >
      {/* Waits for the car: it names the currency and the fuel the car takes. */}
      {(vehicle) => (
        <>
          <ConsumptionPanel vehicleId={vehicle.id} currency={vehicle.currency} />
          {/* A new stamp remounts the log, so Add opens a fresh form each time. */}
          <FuelLog
            key={stamp ?? 'list'}
            vehicleId={vehicle.id}
            vehicleFuelType={vehicle.fuelType}
            currency={vehicle.currency}
            startAdding={stamp !== null}
          />
        </>
      )}
    </VehiclePage>
  );
}

export default function VehicleFuelPage() {
  // `useSearchParams` (for ?new=) opts the tree into client rendering, so it
  // needs a boundary or the build fails on the prerender — as on /login.
  return (
    <Suspense fallback={null}>
      <VehicleFuel />
    </Suspense>
  );
}
