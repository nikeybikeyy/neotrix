import {
  Navigate,
  RouterProvider,
  createBrowserRouter,
  createMemoryRouter,
  useLocation,
} from 'react-router-dom';

import { PageTitle } from '@/app/components/page-title';
import { ChatPage } from '@/app/routes/chat';
import { EmbedPage } from '@/app/routes/embed';
import AnalyticsPage from '@/app/routes/platform/analytics';
import { ApiKeysPage } from '@/app/routes/platform/security/api-keys';
import { SigningKeysPage } from '@/app/routes/platform/security/signing-keys';
import { SSOPage } from '@/app/routes/platform/security/sso';
import AIProvidersPage from '@/app/routes/platform/setup/ai';
import { BrandingPage } from '@/app/routes/platform/setup/branding';
import { PlatformPiecesPage } from '@/app/routes/platform/setup/pieces';
import { PlatformOAuthAppsPage } from '@/app/routes/platform/setup/oauth-apps';
import { RedirectPage } from '@/app/routes/redirect';
import { useEmbedding } from '@/components/embed-provider';
import { VerifyEmail } from '@/features/authentication/components/verify-email';
import { Error } from '@/features/billing/components/error';
import { Success } from '@/features/billing/components/success';
import { AcceptInvitation } from '@/features/members/component/accept-invitation';
import { routesThatRequireProjectId } from '@/lib/utils';
import { Permission } from '@neotrix/shared';
import NeoTrixLandingPage from '@/features/landing-page/neotrix-landing-page';

import { NtTableStateProvider } from '../../features/tables/components/nt-table-state-provider';
import { PlatformLayout } from '../components/platform-layout';
import { ProjectDashboardLayout } from '../components/project-layout';
import { BuilderNavigationSidebar } from '../components/sidebar/builder';
import NotFoundPage from '../routes/404-page';
import AuthenticatePage from '../routes/authenticate';
import { ChangePasswordPage } from '../routes/change-password';
import { AppConnectionsPage } from '../routes/connections';
import { EmbeddedConnectionDialog } from '../routes/embed/embedded-connection-dialog';
import { ExplorePage } from '../routes/explore';
import { FlowsPage } from '../routes/flows';
import { FlowBuilderPage } from '../routes/flows/id';
import { ResetPasswordPage } from '../routes/forget-password';
import { FormPage } from '../routes/forms';
import SettingsBilling from '../routes/platform/billing';
import SettingsHealthPage from '../routes/platform/infra/health';
import TriggerHealthPage from '../routes/platform/infra/triggers';
import SettingsWorkersPage from '../routes/platform/infra/workers';
import ProjectsPage from '../routes/platform/projects';
import AuditLogsPage from '../routes/platform/security/audit-logs';
import { ProjectRolePage } from '../routes/platform/security/project-role';
import { ProjectRoleUsersTable } from '../routes/platform/security/project-role/project-role-users-table';
import { GlobalConnectionsTable } from '../routes/platform/setup/connections';
import TemplatesPage from '../routes/platform/setup/templates';
import UsersPage from '../routes/platform/users';
import { ProjectReleasesPage } from '../routes/project-release';
import ViewRelease from '../routes/project-release/view-release';
import { RunsPage } from '../routes/runs';
import { FlowRunPage } from '../routes/runs/id';
import { SignInPage } from '../routes/sign-in';
import { SignUpPage } from '../routes/sign-up';
import { NtTablesPage } from '../routes/tables';
import { NtTableEditorPage } from '../routes/tables/id';
import { ShareTemplatePage } from '../routes/templates/share-template';
import { TodosPage } from '../routes/todos';
import { TodoTestingPage } from '../routes/todos/id';
import { TasksPage } from '../routes/tasks';
import { RecruitPage } from '../routes/recruit';

import { AfterImportFlowRedirect } from './after-import-flow-redirect';
import { DefaultRoute } from './default-route';
import { RoutePermissionGuard } from './permission-guard';
import {
  ProjectRouterWrapper,
  TokenCheckerWrapper,
} from './project-route-wrapper';
import { DashboardPage } from '../routes/dashboard';
import ExecutionPage from '../routes/execution';
import { AgentBuilderPage } from '../routes/agents/agent-builder-page';
import { AgentBuilder } from '../routes/agent-builder';
import { WorkspacePage } from '../routes/workspace';
import { McpCenterPage } from '../routes/mcp-center';

const SettingsRerouter = () => {
  const { hash } = useLocation();
  const fragmentWithoutHash = hash.slice(1).toLowerCase();
  return fragmentWithoutHash ? (
    <Navigate to={`/settings/${fragmentWithoutHash}`} replace />
  ) : (
    <Navigate to="/settings/team" replace />
  );
};

const routes = [
  {
    path: '/',
    element: <NeoTrixLandingPage />,
  },
  {
    path: '/embed',
    element: <EmbedPage></EmbedPage>,
  },
  {
    path: '/embed/connections',
    element: <EmbeddedConnectionDialog></EmbeddedConnectionDialog>,
  },
  {
    path: '/authenticate',
    element: <AuthenticatePage />,
  },
  {
    path: '/explore',
    element: (
      <ProjectDashboardLayout>
        <PageTitle title="Explore">
          <ExplorePage />
        </PageTitle>
      </ProjectDashboardLayout>
    ),
  },
  ...ProjectRouterWrapper({
    path: routesThatRequireProjectId.flows,
    element: (
      <ProjectDashboardLayout>
        <RoutePermissionGuard permission={Permission.READ_FLOW}>
          <PageTitle title="Flows">
            <FlowsPage />
          </PageTitle>
        </RoutePermissionGuard>
      </ProjectDashboardLayout>
    ),
  }),
  ...ProjectRouterWrapper({
    path: routesThatRequireProjectId.singleFlow,
    element: (
      <RoutePermissionGuard permission={Permission.READ_FLOW}>
        <PageTitle title="Builder">
          <BuilderNavigationSidebar>
            <FlowBuilderPage />
          </BuilderNavigationSidebar>
        </PageTitle>
      </RoutePermissionGuard>
    ),
  }),
  ...ProjectRouterWrapper({
    path: '/flow-import-redirect/:flowId',
    element: <AfterImportFlowRedirect></AfterImportFlowRedirect>,
  }),
  ...ProjectRouterWrapper({
    path: routesThatRequireProjectId.dashboard,
    element: (
      <ProjectDashboardLayout>
        <PageTitle title="Dashboard">
          <DashboardPage />
        </PageTitle>
      </ProjectDashboardLayout>
    ),
  }),
  ...ProjectRouterWrapper({
    path: '/execution',
    element: (
      <ProjectDashboardLayout>
        <PageTitle title="Execution">
          <ExecutionPage />
        </PageTitle>
      </ProjectDashboardLayout>
    ),
  }),
  ...ProjectRouterWrapper({
    path: '/tasks',
    element: (
      <ProjectDashboardLayout>
        <PageTitle title="Tasks">
          <TasksPage />
        </PageTitle>
      </ProjectDashboardLayout>
    ),
  }),
  ...ProjectRouterWrapper({
    path: '/execution/:agentId',
    element: (
      <ProjectDashboardLayout>
        <PageTitle title="Execution">
          <ExecutionPage />
        </PageTitle>
      </ProjectDashboardLayout>
    ),
  }),
  ...ProjectRouterWrapper({
    path: '/recruit',
    element: (
      <ProjectDashboardLayout>
        <PageTitle title="Recruit AI Agent">
          <RecruitPage />
        </PageTitle>
      </ProjectDashboardLayout>
    ),
  }),
  {
    path: '/forms/:flowId',
    element: (
      <PageTitle title="Forms">
        <FormPage />
      </PageTitle>
    ),
  },
  {
    path: '/chats/:flowId',
    element: (
      <PageTitle title="Chats">
        <ChatPage />
      </PageTitle>
    ),
  },
  ...ProjectRouterWrapper({
    path: routesThatRequireProjectId.singleRun,
    element: (
      <RoutePermissionGuard permission={Permission.READ_RUN}>
        <PageTitle title="Flow Run">
          <BuilderNavigationSidebar>
            <FlowRunPage />
          </BuilderNavigationSidebar>
        </PageTitle>
      </RoutePermissionGuard>
    ),
  }),
  ...ProjectRouterWrapper({
    path: routesThatRequireProjectId.runs,
    element: (
      <ProjectDashboardLayout>
        <RoutePermissionGuard permission={Permission.READ_RUN}>
          <PageTitle title="Runs">
            <RunsPage />
          </PageTitle>
        </RoutePermissionGuard>
      </ProjectDashboardLayout>
    ),
  }),
  {
    path: '/templates/:templateId',
    element: (
      <PageTitle title="Share Template">
        <ShareTemplatePage />
      </PageTitle>
    ),
  },
  ...ProjectRouterWrapper({
    path: routesThatRequireProjectId.singleRelease,
    element: (
      <ProjectDashboardLayout>
        <PageTitle title="Releases">
          <ViewRelease />
        </PageTitle>
      </ProjectDashboardLayout>
    ),
  }),
  ...ProjectRouterWrapper({
    path: routesThatRequireProjectId.tables,
    element: (
      <ProjectDashboardLayout>
        <RoutePermissionGuard permission={Permission.READ_TABLE}>
          <PageTitle title="Tables">
            <NtTablesPage />
          </PageTitle>
        </RoutePermissionGuard>
      </ProjectDashboardLayout>
    ),
  }),
  ...ProjectRouterWrapper({
    path: routesThatRequireProjectId.singleTable,
    element: (
      <RoutePermissionGuard permission={Permission.READ_TABLE}>
        <PageTitle title="Table">
          <BuilderNavigationSidebar>
            <NtTableStateProvider>
              <NtTableEditorPage />
            </NtTableStateProvider>
          </BuilderNavigationSidebar>
        </PageTitle>
      </RoutePermissionGuard>
    ),
  }),
  ...ProjectRouterWrapper({
    path: routesThatRequireProjectId.connections,
    element: (
      <ProjectDashboardLayout>
        <RoutePermissionGuard permission={Permission.READ_APP_CONNECTION}>
          <PageTitle title="Connections">
            <AppConnectionsPage />
          </PageTitle>
        </RoutePermissionGuard>
      </ProjectDashboardLayout>
    ),
  }),
  ...ProjectRouterWrapper({
    path: routesThatRequireProjectId.releases,
    element: (
      <ProjectDashboardLayout>
        <PageTitle title="Releases">
          <ProjectReleasesPage />
        </PageTitle>
      </ProjectDashboardLayout>
    ),
  }),
  ...ProjectRouterWrapper({
    path: routesThatRequireProjectId.todos,
    element: (
      <ProjectDashboardLayout>
        <PageTitle title="Todos">
          <TodosPage />
        </PageTitle>
      </ProjectDashboardLayout>
    ),
  }),
  ...ProjectRouterWrapper({
    path: routesThatRequireProjectId.singleTodo,
    element: (
      <PageTitle title="Todo Testing">
        <TodoTestingPage />
      </PageTitle>
    ),
  }),
  ...ProjectRouterWrapper({
    path: routesThatRequireProjectId.settings,
    element: (
      <ProjectDashboardLayout>
        <SettingsRerouter></SettingsRerouter>
      </ProjectDashboardLayout>
    ),
  }),
  {
    path: '/forget-password',
    element: (
      <PageTitle title="Forget Password">
        <ResetPasswordPage />
      </PageTitle>
    ),
  },
  {
    path: '/reset-password',
    element: (
      <PageTitle title="Reset Password">
        <ChangePasswordPage />
      </PageTitle>
    ),
  },
  {
    path: '/sign-in',
    element: (
      <PageTitle title="Sign In">
        <SignInPage />
      </PageTitle>
    ),
  },
  {
    path: '/verify-email',
    element: (
      <PageTitle title="Verify Email">
        <VerifyEmail />
      </PageTitle>
    ),
  },
  {
    path: '/sign-up',
    element: (
      <PageTitle title="Sign Up">
        <SignUpPage />
      </PageTitle>
    ),
  },
  {
    path: '/agent-builder',
    element: (
      <PageTitle title="Agent Builder">
        <AgentBuilder />
      </PageTitle>
    ),
  },
  {
    path: '/workspace/:agentId',
    element: (
      <PageTitle title="Workspace">
        <WorkspacePage />
      </PageTitle>
    ),
  },
  {
    path: '/mcp-center',
    element: (
      <PageTitle title="MCP Center">
        <McpCenterPage />
      </PageTitle>
    ),
  },
  {
    path: '/invitation',
    element: (
      <PageTitle title="Accept Invitation">
        <AcceptInvitation />
      </PageTitle>
    ),
  },
  {
    path: '/404',
    element: (
      <PageTitle title="Not Found">
        <NotFoundPage />
      </PageTitle>
    ),
  },
  {
    path: '/admin_neotrix/projects',
    element: (
      <PlatformLayout>
        <PageTitle title="Projects">
          <ProjectsPage />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/setup/pieces',
    element: (
      <PlatformLayout>
        <PageTitle title="Pieces">
          <PlatformPiecesPage />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/setup/oauth-apps',
    element: (
      <PlatformLayout>
        <PageTitle title="OAuth Apps">
          <PlatformOAuthAppsPage />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/analytics',
    element: (
      <PlatformLayout>
        <PageTitle title="Analytics">
          <AnalyticsPage />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix',
    element: (
      <PlatformLayout>
        <PageTitle title="Platform">
          <Navigate to="/admin_neotrix/analytics" />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/platform',
    element: (
      <Navigate to="/admin_neotrix" replace />
    ),
  },
  {
    path: '/admin_neotrix/setup/connections',
    element: (
      <PlatformLayout>
        <PageTitle title="Connections">
          <GlobalConnectionsTable />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/setup/templates',
    element: (
      <PlatformLayout>
        <PageTitle title="Templates">
          <TemplatesPage />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/setup/branding',
    element: (
      <PlatformLayout>
        <PageTitle title="Branding">
          <BrandingPage />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/users',
    element: (
      <PlatformLayout>
        <PageTitle title="Users">
          <UsersPage />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/setup/ai',
    element: (
      <PlatformLayout>
        <PageTitle title="AI">
          <AIProvidersPage />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/security/api-keys',
    element: (
      <PlatformLayout>
        <PageTitle title="API Keys">
          <ApiKeysPage />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/security/audit-logs',
    element: (
      <PlatformLayout>
        <PageTitle title="Audit Logs">
          <AuditLogsPage />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/infrastructure/workers',
    element: (
      <PlatformLayout>
        <PageTitle title="Workers">
          <SettingsWorkersPage />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/infrastructure/health',
    element: (
      <PlatformLayout>
        <PageTitle title="System Health">
          <SettingsHealthPage />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/infrastructure/triggers',
    element: (
      <PlatformLayout>
        <PageTitle title="Trigger Health">
          <TriggerHealthPage />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/setup/billing',
    element: (
      <PlatformLayout>
        <PageTitle title="Billing">
          <SettingsBilling />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/setup/billing/success',
    element: (
      <PlatformLayout>
        <PageTitle title="Billing">
          <Success />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/setup/billing/error',
    element: (
      <PlatformLayout>
        <PageTitle title="Billing">
          <Error />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/security/signing-keys',
    element: (
      <PlatformLayout>
        <PageTitle title="Signing Keys">
          <SigningKeysPage />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/security/sso',
    element: (
      <PlatformLayout>
        <PageTitle title="SSO">
          <SSOPage />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/security/project-roles',
    element: (
      <PlatformLayout>
        <PageTitle title="Project Roles">
          <ProjectRolePage />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/security/project-roles/:projectRoleId',
    element: (
      <PlatformLayout>
        <PageTitle title="Project Role Users">
          <ProjectRoleUsersTable />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/setup',
    element: (
      <PlatformLayout>
        <PageTitle title="Platform Setup">
          <Navigate to="/admin_neotrix/setup/ai" replace />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/infrastructure',
    element: (
      <PlatformLayout>
        <PageTitle title="Platform Infrastructure">
          <Navigate to="/admin_neotrix/infrastructure/workers" replace />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/admin_neotrix/security',
    element: (
      <PlatformLayout>
        <PageTitle title="Platform Security">
          <Navigate to="/admin_neotrix/security/audit-logs" replace />
        </PageTitle>
      </PlatformLayout>
    ),
  },
  {
    path: '/redirect',
    element: <RedirectPage></RedirectPage>,
  },
  {
    path: '/projects/:projectId',
    element: (
      <TokenCheckerWrapper>
        <DefaultRoute></DefaultRoute>
      </TokenCheckerWrapper>
    ),
  },
  {
    path: '/*',
    element: (
      <PageTitle title="Redirect">
        <DefaultRoute></DefaultRoute>
      </PageTitle>
    ),
  },

  ...ProjectRouterWrapper({
    path: '/neotrix/agents/:agentId/chat',
    element: (
      // Elite Wide-Screen AI Builder Layout (Standalone, no dashboard sidebar)
      <RoutePermissionGuard permission={Permission.READ_FLOW}>
          <PageTitle title="AI Agent Employee">
            <AgentBuilderPage />
          </PageTitle>
      </RoutePermissionGuard>
    ),
  }),
];

export const memoryRouter = createMemoryRouter(routes, { basename: '/' });
const browserRouter = createBrowserRouter(routes, { basename: '/' });

import { GlobalErrorBoundary } from '@/components/global-error-boundary';
import { AgentProvider } from '@/stores/agent-store';

const ApRouter = () => {
  const { embedState } = useEmbedding();
  const router = embedState.isEmbedded ? memoryRouter : browserRouter;
  return (
    <GlobalErrorBoundary>
      <AgentProvider>
        <RouterProvider router={router}></RouterProvider>
      </AgentProvider>
    </GlobalErrorBoundary>
  );
};

export { ApRouter };
