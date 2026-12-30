'use client';

import { useQuery } from '@tanstack/react-query';
import { useParams, usePathname } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';
import { type Vehicle } from './types';
import { vehicleKeys, vehiclesApi } from './vehicles-api';

const STORAGE_KEY = 'carcare:last-vehicle';

const subscribe = () => () => {};

function readStored(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    // Private mode can refuse storage; the first car is the fallback.
    return null;
  }
}

/** Called on sign-out, so the next person on this browser does not land on this car. */
export function forgetCurrentVehicle(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage refused: there was nothing remembered either.
  }
}

export interface CurrentVehicle {
  /** The car the navigation points at; null when there is none yet. */
  id: string | null;
  vehicle: Vehicle | null;
  vehicles: Vehicle[];
  isLoading: boolean;
  /** The list could not be read: not the same thing as having no car. */
  isError: boolean;
  refetch: () => void;
}

/**
 * The car in the address when there is one, otherwise the car last opened,
 * otherwise the first. Pages outside a car (settings, notifications) still
 * need to know which car the tabs lead to.
 */
export function useCurrentVehicle(): CurrentVehicle {
  const params = useParams<{ id?: string }>();
  const pathname = usePathname();
  const inAddress = pathname.startsWith('/vehicles/') && params.id ? params.id : null;

  const list = useQuery({
    queryKey: vehicleKeys.list(false),
    queryFn: () => vehiclesApi.list(false),
  });
  const vehicles = list.data ?? [];

  const stored = useSyncExternalStore(subscribe, readStored, () => null);

  useEffect(() => {
    if (!inAddress) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, inAddress);
    } catch {
      // Nothing to do: the address still names the car.
    }
  }, [inAddress]);

  // A stored id is trusted while the list loads, then only if the car is still there.
  const remembered = stored && (list.isLoading || vehicles.some((v) => v.id === stored)) ? stored : null;
  const id = inAddress ?? remembered ?? vehicles[0]?.id ?? null;

  return {
    id,
    vehicle: vehicles.find((v) => v.id === id) ?? null,
    vehicles,
    isLoading: list.isLoading,
    isError: list.isError,
    refetch: () => void list.refetch(),
  };
}
