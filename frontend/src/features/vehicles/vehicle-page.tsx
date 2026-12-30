'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { type ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ApiError } from '@/lib/api/client';
import { type Vehicle } from '@/lib/vehicles/types';
import { vehicleKeys, vehiclesApi } from '@/lib/vehicles/vehicles-api';

export interface VehiclePageProps {
  /** Omitted on the car's own home, which writes its heading itself. */
  title?: string;
  /** One line under the title, once the car is known. */
  subtitle?: (vehicle: Vehicle) => ReactNode;
  /** Where the back link leads; none on the car's home. */
  back?: { href: string; label: string };
  children: (vehicle: Vehicle) => ReactNode;
}

/** Loads the car in the address and handles its three ways of not arriving. */
export function VehiclePage({ title, subtitle, back, children }: VehiclePageProps) {
  const { id } = useParams<{ id: string }>();

  const vehicle = useQuery({
    queryKey: vehicleKeys.detail(id),
    queryFn: () => vehiclesApi.get(id),
    retry: false,
  });

  // Absent, or not yours: deliberately the same answer, so an id cannot be probed.
  if (vehicle.error instanceof ApiError && vehicle.error.status === 404) {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-4 px-4 py-16 text-center sm:px-6">
        <h1 className="text-xl font-semibold">Car not found</h1>
        <p className="text-muted-foreground text-sm">
          It may have been deleted, or it belongs to someone else.
        </p>
        <Button asChild variant="outline" size="sm">
          <Link href="/vehicles">Your cars</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5 px-4 py-6 sm:px-6 sm:py-10">
      {back ? (
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link href={back.href}>
            <ArrowLeft className="size-4" aria-hidden />
            {back.label}
          </Link>
        </Button>
      ) : null}

      {title ? (
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          {subtitle && vehicle.data ? (
            <p className="text-muted-foreground text-sm">{subtitle(vehicle.data)}</p>
          ) : null}
        </div>
      ) : null}

      {vehicle.data ? (
        children(vehicle.data)
      ) : vehicle.isError ? (
        // A failed request is our problem; saying "not found" would hide an outage.
        <div className="space-y-2">
          <p role="alert" className="text-sm font-medium">
            Could not load this car
          </p>
          <p className="text-muted-foreground text-sm">
            {vehicle.error instanceof Error ? vehicle.error.message : 'Something went wrong.'}
          </p>
          <Button variant="outline" size="sm" onClick={() => void vehicle.refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          <Skeleton className="h-9 w-48" />
          <Skeleton className="h-40 w-full" />
        </div>
      )}
    </div>
  );
}
