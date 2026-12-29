import { AppHeader } from '@/components/layout/app-header';
import { BottomNav } from '@/components/layout/bottom-nav';
import { VerifyEmailBanner } from '@/features/account-email/verify-email-banner';
import { RequireAuth } from '@/features/auth/require-auth';

/**
 * Everything in this route group is behind authentication. Putting the gate in
 * the layout means a new page added under `(app)/` is protected by existing,
 * rather than by the author remembering to wrap it.
 */
export default function AppLayout({ children }: LayoutProps<'/'>) {
  return (
    <RequireAuth>
      <AppHeader />
      <VerifyEmailBanner />
      {/* Bottom padding keeps the last row clear of the phone's tab bar. */}
      <main className="flex-1 pb-24 sm:pb-0">{children}</main>
      <BottomNav />
    </RequireAuth>
  );
}
