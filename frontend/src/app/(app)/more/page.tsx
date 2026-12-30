'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  Archive,
  Bell,
  Car,
  ChevronRight,
  FileText,
  Fuel,
  Gauge,
  Inbox,
  LogOut,
  Settings,
  SunMoon,
  type LucideIcon,
} from 'lucide-react';
import { useAuth } from '@/features/auth/use-auth';
import { vehicleTitle } from '@/lib/vehicles/format';
import { useTrackFuel } from '@/lib/preferences/use-track-fuel';
import { useCurrentVehicle } from '@/lib/vehicles/use-current-vehicle';

const ROW = 'hover:bg-muted/50 flex w-full items-center gap-3 px-4 py-3 text-left text-sm';

function Row({ href, label, hint, Icon }: { href: string; label: string; hint?: string; Icon: LucideIcon }) {
  return (
    <li>
      <Link href={href} className={ROW}>
        <Icon className="text-muted-foreground size-4 shrink-0" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{label}</span>
          {hint ? <span className="text-muted-foreground block truncate text-xs">{hint}</span> : null}
        </span>
        <ChevronRight className="text-muted-foreground size-4 shrink-0" aria-hidden />
      </Link>
    </li>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-muted-foreground px-1 text-xs font-medium">{title}</h2>
      <ul className="bg-card divide-border divide-y overflow-hidden rounded-xl border">{children}</ul>
    </section>
  );
}

const NEXT_THEME: Record<string, string> = { system: 'light', light: 'dark', dark: 'system' };
const THEME_LABEL: Record<string, string> = { system: 'Same as the phone', light: 'Light', dark: 'Dark' };

/** Everything that is not needed every day, in one plain list. */
export default function MorePage() {
  const { id, vehicle } = useCurrentVehicle();
  const { logout } = useAuth();
  const [trackFuel] = useTrackFuel();
  const router = useRouter();
  const { theme = 'system', setTheme } = useTheme();

  const signOut = async () => {
    await logout();
    router.replace('/');
  };

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6 px-4 py-6 sm:px-6 sm:py-10">
      <h1 className="text-2xl font-semibold tracking-tight">More</h1>

      {id ? (
        <Group title={vehicle ? vehicleTitle(vehicle) : 'This car'}>
          <Row
            href={`/vehicles/${id}/reminders`}
            label="Reminders"
            hint="Insurance, road tax, loan, warranty"
            Icon={Bell}
          />
          <Row
            href={`/vehicles/${id}/details`}
            label="Car details and papers"
            hint="Registration card, purchase papers"
            Icon={FileText}
          />
          <Row href={`/vehicles/${id}/mileage`} label="Mileage" hint="Every reading" Icon={Gauge} />
          {trackFuel ? <Row href={`/vehicles/${id}/fuel`} label="Fuel" hint="Fill-ups" Icon={Fuel} /> : null}
          {vehicle && !vehicle.archivedAt ? (
            <Row
              href={`/vehicles/${id}/details#archive`}
              label="Archive this car"
              hint="No longer have it? Its history is kept"
              Icon={Archive}
            />
          ) : null}
        </Group>
      ) : null}

      <Group title="Account">
        <Row href="/vehicles" label="Your cars" hint="Switch, add or restore a car" Icon={Car} />
        <Row href="/notifications" label="Notifications" Icon={Inbox} />
        <Row href="/settings" label="Settings" hint="Profile, emails, sign-in, fuel" Icon={Settings} />
        <li>
          {/* suppressHydrationWarning: the stored theme is only known in the browser. */}
          <button type="button" className={ROW} onClick={() => setTheme(NEXT_THEME[theme] ?? 'system')}>
            <SunMoon className="text-muted-foreground size-4 shrink-0" aria-hidden />
            <span className="flex-1 font-medium">Appearance</span>
            <span className="text-muted-foreground text-xs" suppressHydrationWarning>
              {THEME_LABEL[theme] ?? theme}
            </span>
          </button>
        </li>
        <li>
          <button type="button" className={ROW} onClick={() => void signOut()}>
            <LogOut className="text-muted-foreground size-4 shrink-0" aria-hidden />
            <span className="font-medium">Sign out</span>
          </button>
        </li>
      </Group>
    </div>
  );
}
