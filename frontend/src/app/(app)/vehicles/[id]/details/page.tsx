'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CarPapersCard } from '@/features/vehicles/car-papers-card';
import { VehiclePage } from '@/features/vehicles/vehicle-page';
import { ApiError } from '@/lib/api/client';
import { formatKm, formatMoney, vehicleSpec, vehicleTitle } from '@/lib/vehicles/format';
import { type Vehicle } from '@/lib/vehicles/types';
import { vehicleKeys, vehiclesApi } from '@/lib/vehicles/vehicles-api';

/** Label/value pairs, skipping anything the owner never recorded. */
function Spec({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;

  return (
    <div>
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="text-sm font-medium">{value}</dd>
    </div>
  );
}

function Details({ vehicle }: { vehicle: Vehicle }) {
  const queryClient = useQueryClient();
  const archiveCard = useRef<HTMLDivElement>(null);

  // The card renders after the car loads, too late for the browser's own jump to #archive.
  useEffect(() => {
    if (window.location.hash === '#archive') archiveCard.current?.scrollIntoView({ block: 'center' });
  }, []);

  const archive = useMutation({
    mutationFn: (isArchived: boolean) => vehiclesApi.update(vehicle.id, { isArchived }),
    onSuccess: async (updated) => {
      toast.success(updated.archivedAt ? 'Car archived' : 'Car restored');
      await queryClient.invalidateQueries({ queryKey: vehicleKeys.all });
    },
    onError: (error: unknown) => {
      toast.error(error instanceof ApiError ? error.message : 'Could not update that car.');
    },
  });

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{vehicleTitle(vehicle)}</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Spec label="Year" value={String(vehicle.year)} />
            <Spec label="Plate" value={vehicle.licensePlate} />
            <Spec label="Engine" value={vehicleSpec(vehicle)} />
            <Spec label="Mileage" value={formatKm(vehicle.currentOdometerKm)} />
            <Spec label="Purchase price" value={formatMoney(vehicle.purchasePrice, vehicle.currency)} />
            <Spec label="Colour" value={vehicle.color} />
            <Spec label="VIN" value={vehicle.vin} />
          </dl>
        </CardContent>
      </Card>

      <CarPapersCard vehicleId={vehicle.id} />

      <Card ref={archiveCard} id="archive">
        <CardHeader>
          <CardTitle className="text-base">
            {vehicle.archivedAt ? 'Archived' : 'No longer have this car?'}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-muted-foreground text-sm">
            {vehicle.archivedAt
              ? 'This car is hidden from your list. Its history is kept.'
              : 'Archiving hides it from your list and keeps its history.'}
          </p>
          <Button
            variant="outline"
            size="sm"
            disabled={archive.isPending}
            onClick={() => archive.mutate(!vehicle.archivedAt)}
          >
            {vehicle.archivedAt ? 'Restore' : 'Archive'}
          </Button>
        </CardContent>
      </Card>
    </>
  );
}

export default function VehicleDetailsPage() {
  return (
    <VehiclePage title="Car details and papers" back={{ href: '/more', label: 'More' }}>
      {(vehicle) => <Details vehicle={vehicle} />}
    </VehiclePage>
  );
}
