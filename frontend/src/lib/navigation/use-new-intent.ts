'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';

/**
 * The `?new=<stamp>` the Add button sends, kept after it is taken out of the
 * address: left there, a reload or the back button would reopen an empty form.
 * Null when the page was not asked to open its form.
 */
export function useNewIntent(): string | null {
  const param = useSearchParams().get('new');
  const pathname = usePathname();
  const router = useRouter();
  const [stamp, setStamp] = useState(param);

  // A second Add on the same page arrives as a new stamp.
  if (param !== null && param !== stamp) setStamp(param);

  useEffect(() => {
    if (param !== null) router.replace(pathname, { scroll: false });
  }, [param, pathname, router]);

  return stamp;
}
