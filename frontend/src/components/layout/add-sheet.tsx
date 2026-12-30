'use client';

import Link from 'next/link';
import { Dialog } from 'radix-ui';
import { useState, type ReactNode } from 'react';
import { ChevronRight, Gauge, Receipt, Wrench, X, type LucideIcon } from 'lucide-react';
import { useCurrentVehicle } from '@/lib/vehicles/use-current-vehicle';

interface Choice {
  label: string;
  hint: string;
  section: string;
  Icon: LucideIcon;
}

const CHOICES: Choice[] = [
  {
    label: 'Service or repair',
    hint: 'Oil change, tyres, something fixed',
    section: 'maintenance',
    Icon: Wrench,
  },
  { label: 'Other cost', hint: 'Insurance, parking, tolls', section: 'expenses', Icon: Receipt },
  { label: 'Mileage', hint: 'Just the km on the dashboard', section: 'mileage', Icon: Gauge },
];

/** The one way to add anything: a few plain choices, each opening its form. */
export function AddSheet({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  // Changes on every opening, so choosing the same thing twice opens a fresh form.
  const [stamp, setStamp] = useState(0);
  const { id, isError, refetch } = useCurrentVehicle();

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (next) setStamp(Date.now());
        setOpen(next);
      }}
    >
      <Dialog.Trigger asChild>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Content
          aria-describedby={undefined}
          className="bg-background fixed inset-x-0 bottom-0 z-50 space-y-3 rounded-t-2xl border p-4 pb-[max(1rem,env(safe-area-inset-bottom))] outline-none sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-full sm:max-w-sm sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl"
        >
          <div className="flex items-center justify-between">
            <Dialog.Title className="text-base font-semibold">Add</Dialog.Title>
            <Dialog.Close
              className="text-muted-foreground hover:text-foreground rounded-md p-1"
              aria-label="Close"
            >
              <X className="size-4" aria-hidden />
            </Dialog.Close>
          </div>

          {id ? (
            <ul className="space-y-2">
              {CHOICES.map(({ label, hint, section, Icon }) => (
                <li key={section}>
                  <Link
                    href={`/vehicles/${id}/${section}?new=${stamp}`}
                    onClick={() => setOpen(false)}
                    className="hover:bg-muted flex items-center gap-3 rounded-xl border p-3 transition-colors"
                  >
                    <Icon className="size-5 shrink-0" aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{label}</span>
                      <span className="text-muted-foreground block text-xs">{hint}</span>
                    </span>
                    <ChevronRight className="text-muted-foreground size-4 shrink-0" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          ) : isError ? (
            <div className="space-y-3">
              <p role="alert" className="text-sm">
                Could not load your cars
              </p>
              <button
                type="button"
                onClick={refetch}
                className="inline-flex h-9 items-center rounded-lg border px-3 text-sm font-medium"
              >
                Try again
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <p className="text-muted-foreground text-sm">Add your car first, then log what it costs.</p>
              <Link
                href="/vehicles/new"
                onClick={() => setOpen(false)}
                className="bg-primary text-primary-foreground inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium"
              >
                Add your car
              </Link>
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
