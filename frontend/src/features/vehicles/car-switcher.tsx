'use client';

import Link from 'next/link';
import { Check, ChevronDown, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { vehicleTitle } from '@/lib/vehicles/format';
import { useCurrentVehicle } from '@/lib/vehicles/use-current-vehicle';

/** The car everything on screen is about, and the way to another one. */
export function CarSwitcher() {
  const { id, vehicle, vehicles, isLoading } = useCurrentVehicle();

  if (isLoading || vehicles.length === 0) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="max-w-44 gap-1 font-medium" aria-label="Change car">
          <span className="truncate">{vehicle ? vehicleTitle(vehicle) : 'Choose a car'}</span>
          <ChevronDown className="text-muted-foreground size-3.5" aria-hidden />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-56">
        {vehicles.map((item) => (
          <DropdownMenuItem key={item.id} asChild>
            <Link href={`/vehicles/${item.id}`}>
              <span className="min-w-0 flex-1 truncate">
                {vehicleTitle(item)}
                <span className="text-muted-foreground block text-xs">{item.licensePlate}</span>
              </span>
              {item.id === id ? <Check className="size-4" aria-hidden /> : null}
            </Link>
          </DropdownMenuItem>
        ))}

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <Link href="/vehicles/new">
            <Plus className="size-4" aria-hidden />
            Add a car
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
