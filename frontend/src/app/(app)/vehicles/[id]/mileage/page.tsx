'use client';

import { OdometerTimeline } from '@/features/vehicles/odometer-timeline';
import { VehiclePage } from '@/features/vehicles/vehicle-page';

export default function VehicleMileagePage() {
  return (
    <VehiclePage title="Mileage" back={{ href: '/more', label: 'More' }}>
      {(vehicle) => <OdometerTimeline vehicleId={vehicle.id} />}
    </VehiclePage>
  );
}
