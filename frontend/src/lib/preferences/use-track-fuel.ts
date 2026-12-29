'use client';

import { useCallback, useSyncExternalStore } from 'react';

const STORAGE_KEY = 'carcare:track-fuel';
const CHANGED = 'carcare:track-fuel-changed';

function subscribe(onChange: () => void): () => void {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener('storage', onChange);
  };
}

function read(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    // Private mode can refuse storage; fuel stays hidden.
    return false;
  }
}

/**
 * Whether fill-ups are shown. Off unless switched on: the dashboard already
 * shows consumption, so most people never log fuel. Kept on this device.
 */
export function useTrackFuel(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(subscribe, read, () => false);

  const set = useCallback((next: boolean) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
    } catch {
      return;
    }
    window.dispatchEvent(new Event(CHANGED));
  }, []);

  return [on, set];
}
