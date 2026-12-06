import { Compass } from 'lucide-react';
import React, { ComponentType, SVGProps } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useLocation } from 'react-router-dom';

import { useEmbedding } from '@/components/embed-provider';
import { SidebarProvider } from '@/components/ui/sidebar-shadcn';
import { PurchaseExtraFlowsDialog } from '@/features/billing/components/active-flows-addon/purchase-active-flows-dialog';
import { flagsHooks } from '@/hooks/flags-hooks';
import { projectHooks } from '@/hooks/project-hooks';
import { NtEdition, NtFlagId, isNil } from '@neotrix/shared';

import { authenticationSession } from '../../../lib/authentication-session';
import { NtSidebar } from '@/components/layout/NtSidebar';
import { NtTopbar } from '@/components/layout/NtTopbar';

export type ProjectDashboardLayoutHeaderTab = {
  to: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  hasPermission: boolean;
  show: boolean;
};

const ProjectChangedRedirector = ({
  currentProjectId,
  children,
}: {
  currentProjectId: string;
  children: React.ReactNode;
}) => {
  projectHooks.useReloadPageIfProjectIdChanged(currentProjectId);
  return children;
};

export function ProjectDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: edition } = flagsHooks.useFlag<NtEdition>(NtFlagId.EDITION);
  const currentProjectId = authenticationSession.getProjectId();
  const { t } = useTranslation();
  const location = useLocation();
  const isPlatformPage = location.pathname.includes('/platform/');
  const isEmbedded = useEmbedding().embedState.isEmbedded;

  if (isNil(currentProjectId) || currentProjectId === '') {
    return <Navigate to="/sign-in" replace />;
  }

  const itemsWithoutHeader: ProjectDashboardLayoutHeaderTab[] = [
    {
      to: '/explore',
      label: t('Explore'),
      show: true,
      icon: Compass,
      hasPermission: true,
    },
  ];

  const hideHeader =
    itemsWithoutHeader.some((item) => location.pathname.includes(item.to)) ||
    isPlatformPage;

  return (
    <ProjectChangedRedirector currentProjectId={currentProjectId}>
      {/* Clean warm app shell — no dark backgrounds */}
      <div
        style={{
          display: 'flex',
          width: '100%',
          height: '100%',
          background: 'var(--bg-primary)',
          overflow: 'hidden',
        }}
      >
        <SidebarProvider>
          {!isEmbedded && <NtSidebar />}
          <div
            style={{
              flex: 1,
              overflow: 'auto',
              display: 'flex',
              flexDirection: 'column',
              minWidth: 0,
            }}
          >
            {!hideHeader && <NtTopbar />}
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                minHeight: 0,
              }}
            >
              {children}
            </div>
          </div>
        </SidebarProvider>
      </div>

      {edition === NtEdition.CLOUD && <PurchaseExtraFlowsDialog />}
    </ProjectChangedRedirector>
  );
}
