'use client';

import { Suspense, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DuePanel, type ServiceDraft } from '@/features/maintenance/due-panel';
import { LastChanged } from '@/features/maintenance/last-changed';
import { MaintenanceForm } from '@/features/maintenance/maintenance-form';
import { MaintenanceLog } from '@/features/maintenance/maintenance-log';
import { VehiclePage } from '@/features/vehicles/vehicle-page';
import { useNewIntent } from '@/lib/navigation/use-new-intent';
import { vehicleTitle } from '@/lib/vehicles/format';
import { type Vehicle } from '@/lib/vehicles/types';

/** Null: the form is closed. An empty object: open, with nothing chosen for it. */
type Adding = Partial<ServiceDraft> | null;

function Service({ vehicle, startAdding }: { vehicle: Vehicle; startAdding: boolean }) {
  const [adding, setAdding] = useState<Adding>(startAdding ? {} : null);
  // Bumped on every "Log it", so a second one restarts the form rather than keeping the first's input.
  const [formKey, setFormKey] = useState(0);
  const formRef = useRef<HTMLDivElement>(null);

  const openForm = (draft: Partial<ServiceDraft>) => {
    setAdding(draft);
    setFormKey((k) => k + 1);
    // After the form renders; the due panel can be long enough to push it off screen.
    requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  return (
    <>
      <DuePanel
        vehicleId={vehicle.id}
        currentOdometerKm={vehicle.currentOdometerKm}
        onLog={(draft) => openForm(draft)}
      />

      <div ref={formRef} className="scroll-mt-6">
        {adding ? (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">New service</CardTitle>
            </CardHeader>
            <CardContent>
              <MaintenanceForm
                key={formKey}
                vehicleId={vehicle.id}
                currency={vehicle.currency}
                draft={
                  adding.type && adding.scheduleId
                    ? { type: adding.type, scheduleId: adding.scheduleId }
                    : undefined
                }
                onDone={() => setAdding(null)}
              />
            </CardContent>
          </Card>
        ) : (
          <Button onClick={() => openForm({})}>
            <Plus className="size-4" aria-hidden />
            Add a service
          </Button>
        )}
      </div>

      <LastChanged vehicleId={vehicle.id} />

      <MaintenanceLog vehicleId={vehicle.id} currency={vehicle.currency} />
    </>
  );
}

function VehicleMaintenance() {
  const stamp = useNewIntent();

  return (
    <VehiclePage
      title="Service"
      subtitle={(vehicle) =>
        `What is due and what was done on ${vehicleTitle(vehicle)} · ${vehicle.licensePlate}`
      }
    >
      {/* A new stamp remounts the section, so Add opens a fresh form each time. */}
      {(vehicle) => <Service key={stamp ?? 'list'} vehicle={vehicle} startAdding={stamp !== null} />}
    </VehiclePage>
  );
}

export default function VehicleMaintenancePage() {
  // `useSearchParams` (for ?new=) needs a boundary, as on the fuel page.
  return (
    <Suspense fallback={null}>
      <VehicleMaintenance />
    </Suspense>
  );
}
