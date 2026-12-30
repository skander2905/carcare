'use client';

import { Suspense } from 'react';
import { ExpenseLedger } from '@/features/expenses/expense-ledger';
import { VehiclePage } from '@/features/vehicles/vehicle-page';
import { useNewIntent } from '@/lib/navigation/use-new-intent';
import { vehicleTitle } from '@/lib/vehicles/format';

function VehicleExpenses() {
  const stamp = useNewIntent();

  return (
    <VehiclePage
      title="Costs"
      subtitle={(vehicle) => `Every cost for ${vehicleTitle(vehicle)} · ${vehicle.licensePlate}`}
    >
      {/* The ledger waits for the car, because the car says which currency its amounts are in. */}
      {(vehicle) => (
        // A new stamp remounts the ledger, so Add opens a fresh form each time.
        <ExpenseLedger
          key={stamp ?? 'list'}
          vehicleId={vehicle.id}
          currency={vehicle.currency}
          startAdding={stamp !== null}
        />
      )}
    </VehiclePage>
  );
}

export default function VehicleExpensesPage() {
  // `useSearchParams` (for ?new=) opts the tree into client rendering, so it
  // needs a boundary or the build fails on the prerender — as on /login.
  return (
    <Suspense fallback={null}>
      <VehicleExpenses />
    </Suspense>
  );
}
