'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import { RemindersPanel } from '@/features/reminders/reminders-panel';
import { VehiclePage } from '@/features/vehicles/vehicle-page';
import { useNewIntent } from '@/lib/navigation/use-new-intent';

function VehicleReminders() {
  const stamp = useNewIntent();

  return (
    <VehiclePage
      title="Reminders"
      back={{ href: '/more', label: 'More' }}
      subtitle={(vehicle) => (
        <>
          Renewals and payments with a date or a mileage. Recurring services such as the oil change live under{' '}
          <Link href={`/vehicles/${vehicle.id}/maintenance`} className="underline underline-offset-4">
            Service
          </Link>
          .
        </>
      )}
    >
      {(vehicle) => (
        // A new stamp remounts the panel, so Add opens a fresh form each time.
        <RemindersPanel
          key={stamp ?? 'list'}
          vehicleId={vehicle.id}
          currentOdometerKm={vehicle.currentOdometerKm}
          startAdding={stamp !== null}
        />
      )}
    </VehiclePage>
  );
}

export default function VehicleRemindersPage() {
  // `useSearchParams` (for ?new=) needs a boundary, as on the maintenance page.
  return (
    <Suspense fallback={null}>
      <VehicleReminders />
    </Suspense>
  );
}
