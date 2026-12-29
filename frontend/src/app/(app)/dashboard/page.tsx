'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Car, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/features/auth/use-auth';
import { useCurrentVehicle } from '@/lib/vehicles/use-current-vehicle';

/**
 * Where signing in lands. With a car it goes straight to that car; without
 * one, the only thing to do is add it, so that is all the page offers.
 */
export default function StartPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { id, isLoading } = useCurrentVehicle();

  useEffect(() => {
    if (id) router.replace(`/vehicles/${id}`);
  }, [id, router]);

  if (isLoading || id) {
    return (
      <div className="mx-auto w-full max-w-4xl space-y-3 px-4 py-10 sm:px-6">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 px-4 py-20 text-center">
      <Car className="text-muted-foreground size-10" aria-hidden />
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Welcome{user ? `, ${user.displayName.split(' ')[0]}` : ''}
        </h1>
        <p className="text-muted-foreground text-sm">
          Add your car to start. It takes four fields: make, model, year and plate.
        </p>
      </div>
      <Button asChild>
        <Link href="/vehicles/new">
          <Plus className="size-4" aria-hidden />
          Add your car
        </Link>
      </Button>
    </div>
  );
}
