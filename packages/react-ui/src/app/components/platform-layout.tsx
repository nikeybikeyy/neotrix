import React from 'react';
import { Navigate } from 'react-router-dom';

import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar-shadcn';
import { PurchaseExtraFlowsDialog } from '@/features/billing/components/active-flows-addon/purchase-active-flows-dialog';
import { useIsPlatformAdmin } from '@/hooks/authorization-hooks';
import { flagsHooks } from '@/hooks/flags-hooks';
import { NtEdition, NtFlagId } from '@neotrix/shared';

import { AllowOnlyLoggedInUserOnlyGuard } from './allow-logged-in-user-only-guard';
import { PlatformSidebar } from './sidebar/platform';

export function PlatformLayout({ children }: { children: React.ReactNode }) {
  const { data: edition } = flagsHooks.useFlag<NtEdition>(NtFlagId.EDITION);
  const showPlatformAdminDashboard = useIsPlatformAdmin();

  return (
    <AllowOnlyLoggedInUserOnlyGuard>
      {showPlatformAdminDashboard ? (
        <SidebarProvider open={true}>
          <PlatformSidebar />
          <SidebarInset className="px-4 overflow-auto pb-4 flex flex-col flex-1 h-full min-h-0">
            {children}
          </SidebarInset>
        </SidebarProvider>
      ) : (
        <Navigate to="/" />
      )}
      {edition === NtEdition.CLOUD && <PurchaseExtraFlowsDialog />}
    </AllowOnlyLoggedInUserOnlyGuard>
  );
}
