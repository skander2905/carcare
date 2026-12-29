'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useTrackFuel } from '@/lib/preferences/use-track-fuel';

/** Fill-ups are hidden unless someone asks for them. */
export function FuelSetting() {
  const [trackFuel, setTrackFuel] = useTrackFuel();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Fuel</CardTitle>
        <CardDescription>
          Your dashboard already shows consumption, so fill-ups are hidden. Switch this on only if you want to
          log them.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <label className="flex items-center gap-3 text-sm">
          <input
            type="checkbox"
            className="accent-primary size-4"
            checked={trackFuel}
            onChange={(event) => setTrackFuel(event.target.checked)}
          />
          Track fuel on this device
        </label>
      </CardContent>
    </Card>
  );
}
