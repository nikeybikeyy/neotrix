import { ColumnDef } from '@tanstack/react-table';
import { t } from 'i18next';
import { Plus, AppWindow, KeyRound, Lock, Unlock } from 'lucide-react';
import { useMemo, useState } from 'react';

import { DashboardPageHeader } from '@/app/components/dashboard-page-header';
import { ConfigureOAuth2Dialog } from './upsert-oauth-app-dialog';
import { Button } from '@/components/ui/button';
import { DataTable, RowDataWithActions } from '@/components/ui/data-table';
import { DataTableColumnHeader } from '@/components/ui/data-table/data-table-column-header';
import { oauthAppsQueries, oauthAppsMutations } from '@/features/connections/lib/oauth-apps-hooks';
import { PieceIcon } from '@/features/pieces/components/piece-icon';
import { OAuthApp } from '@neotrix/ee-shared';

const PlatformOAuthAppsPage = () => {
  const { data: page, isLoading, refetch } = oauthAppsQueries.useOAuthApps();
  const oauthApps = page?.data ?? [];

  const { mutate: deleteOAuth2App, isPending: isDeleting } =
    oauthAppsMutations.useDeleteOAuthApp(refetch, () => {});

  const columns: ColumnDef<RowDataWithActions<OAuthApp>>[] = useMemo(
    () => [
      {
        accessorKey: 'pieceName',
        size: 200,
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title={t('Provider Piece')}
            icon={AppWindow}
          />
        ),
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-2">
              <PieceIcon
                circle={true}
                size={'sm'}
                border={true}
                displayName={row.original.pieceName}
                logoUrl=""
                showTooltip={false}
              />
              <span>{row.original.pieceName}</span>
            </div>
          );
        },
      },
      {
        accessorKey: 'clientId',
        size: 300,
        header: ({ column }) => (
          <DataTableColumnHeader
            column={column}
            title={t('Client ID')}
            icon={KeyRound}
          />
        ),
        cell: ({ row }) => {
          return <div className="text-left font-mono text-xs">{row.original.clientId}</div>;
        },
      },
      {
        id: 'actions',
        cell: ({ row }) => {
          return (
            <div className="flex justify-end gap-2">
              <ConfigureOAuth2Dialog
                existingApp={row.original}
                onConfigurationDone={() => refetch()}
              />
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => deleteOAuth2App(row.original.id)}
                disabled={isDeleting}
              >
                <Unlock className="size-4" />
              </Button>
            </div>
          );
        },
      },
    ],
    [deleteOAuth2App, isDeleting, refetch],
  );

  return (
    <>
      <DashboardPageHeader
        description={t('Configure global OAuth App credentials to enable seamless connection flows for your users without requiring them to input their own Client ID or Secret.')}
        title={t('OAuth Apps')}
      >
        <div className="flex gap-3">
          <ConfigureOAuth2Dialog onConfigurationDone={() => refetch()} />
        </div>
      </DashboardPageHeader>

      <div className="mx-auto w-full flex-col">
        <DataTable
          emptyStateTextTitle={t('No OAuth Apps configured yet')}
          emptyStateTextDescription={t(
            'Add your first OAuth Provider credential to securely manage external integrations.',
          )}
          emptyStateIcon={<KeyRound className="size-14" />}
          columns={columns}
          page={{
            data: oauthApps,
            next: page?.next ?? null,
            previous: page?.previous ?? null,
          }}
          isLoading={isLoading}
        />
      </div>
    </>
  );
};

PlatformOAuthAppsPage.displayName = 'PlatformOAuthAppsPage';
export { PlatformOAuthAppsPage };
