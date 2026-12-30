import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { type ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { type Vehicle } from './types';
import { forgetCurrentVehicle, useCurrentVehicle } from './use-current-vehicle';
import { vehiclesApi } from './vehicles-api';

const nav = vi.hoisted(() => ({ pathname: '/more', id: undefined as string | undefined }));

vi.mock('next/navigation', () => ({
  usePathname: () => nav.pathname,
  useParams: () => ({ id: nav.id }),
}));

const STORAGE_KEY = 'carcare:last-vehicle';
const car = (id: string, archivedAt: string | null = null) => ({ id, archivedAt }) as Vehicle;

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return renderHook(() => useCurrentVehicle(), { wrapper });
}

describe('useCurrentVehicle', () => {
  beforeEach(() => {
    window.localStorage.clear();
    nav.pathname = '/more';
    nav.id = undefined;
    vi.restoreAllMocks();
  });

  it('falls back to the first car when nothing is remembered', async () => {
    vi.spyOn(vehiclesApi, 'list').mockResolvedValue([car('a'), car('b')]);
    const { result } = setup();

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.id).toBe('a');
  });

  it('prefers the remembered car while it is still in the list', async () => {
    window.localStorage.setItem(STORAGE_KEY, 'b');
    vi.spyOn(vehiclesApi, 'list').mockResolvedValue([car('a'), car('b')]);
    const { result } = setup();

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.id).toBe('b');
  });

  it('drops a remembered car that is gone once the list has loaded', async () => {
    window.localStorage.setItem(STORAGE_KEY, 'gone');
    vi.spyOn(vehiclesApi, 'list').mockResolvedValue([car('a')]);
    const { result } = setup();

    // Only a guess until the list arrives: nothing may redirect on it yet.
    expect(result.current).toMatchObject({ id: 'gone', isLoading: true });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.id).toBe('a');
  });

  it('lets the car in the address win, and remembers it', async () => {
    window.localStorage.setItem(STORAGE_KEY, 'a');
    nav.pathname = '/vehicles/b/expenses';
    nav.id = 'b';
    vi.spyOn(vehiclesApi, 'list').mockResolvedValue([car('a'), car('b')]);
    const { result } = setup();

    await waitFor(() => expect(result.current.vehicle?.id).toBe('b'));
    expect(window.localStorage.getItem(STORAGE_KEY)).toBe('b');
  });

  it('names an archived car in the address, which the list leaves out', async () => {
    nav.pathname = '/vehicles/old';
    nav.id = 'old';
    vi.spyOn(vehiclesApi, 'list').mockResolvedValue([car('a')]);
    const get = vi.spyOn(vehiclesApi, 'get').mockResolvedValue(car('old', '2026-01-01T00:00:00Z'));
    const { result } = setup();

    await waitFor(() => expect(result.current.vehicle?.id).toBe('old'));
    expect(get).toHaveBeenCalledWith('old');
  });

  it('reports a failed list as an error, not as having no car', async () => {
    vi.spyOn(vehiclesApi, 'list').mockRejectedValue(new Error('down'));
    const { result } = setup();

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current).toMatchObject({ id: null, vehicles: [] });
  });

  it('forgets the remembered car on sign-out', () => {
    window.localStorage.setItem(STORAGE_KEY, 'a');
    forgetCurrentVehicle();
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
