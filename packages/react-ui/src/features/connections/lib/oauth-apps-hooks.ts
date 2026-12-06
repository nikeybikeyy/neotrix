import { useMutation, useQuery } from '@tanstack/react-query';
import { t } from 'i18next';
import { toast } from 'sonner';

import { flagsHooks } from '@/hooks/flags-hooks';
import { platformHooks } from '@/hooks/platform-hooks';
import { PiecesOAuth2AppsMap } from '@/lib/oauth2-utils';
import { UpsertOAuth2AppRequest } from '@neotrix/ee-shared';
import { NtEdition, NtFlagId, AppConnectionType } from '@neotrix/shared';

import { oauthAppsApi } from './api/oauth-apps';

export const oauthAppsMutations = {
  useDeleteOAuthApp: (refetch: () => void, setOpen: (open: boolean) => void) =>
    useMutation({
      mutationFn: async (credentialId: string) => {
        await oauthAppsApi.delete(credentialId);
        refetch();
      },
      onSuccess: () => {
        toast.success(t('OAuth2 Credentials Deleted'), {
          duration: 3000,
        });
        setOpen(false);
      },
    }),

  useUpsertOAuthApp: (
    refetch: () => void,
    setOpen: (open: boolean) => void,
    onConfigurationDone: () => void,
  ) =>
    useMutation({
      mutationFn: async (request: UpsertOAuth2AppRequest) => {
        await oauthAppsApi.upsert(request);
        refetch();
      },
      onSuccess: () => {
        toast.success(t('OAuth2 Credentials Updated'), {
          duration: 3000,
        });
        onConfigurationDone();
        setOpen(false);
      },
    }),
};

export const oauthAppsQueries = {
  useOAuthApps() {
    return useQuery({
      queryKey: ['oauth2-apps-configured-list'],
      queryFn: async () => {
        return await oauthAppsApi.listPlatformOAuth2Apps({
          limit: 1000000,
        });
      },
    });
  },
  useOAuthAppConfigured(pieceId: string) {
    const query = useQuery({
      queryKey: ['oauth2-apps-configured'],
      queryFn: async () => {
        const response = await oauthAppsApi.listPlatformOAuth2Apps({
          limit: 1000000,
        });
        return response.data;
      },
      select: (data) => {
        return data.find((app) => app.pieceName === pieceId);
      },
      staleTime: Infinity,
    });
    return {
      refetch: query.refetch,
      oauth2App: query.data,
    };
  },
  usePiecesOAuth2AppsMap() {
    const { platform } = platformHooks.useCurrentPlatform();
    const { data: edition } = flagsHooks.useFlag<NtEdition>(NtFlagId.EDITION);

    return useQuery<PiecesOAuth2AppsMap, Error>({
      queryKey: ['oauth-apps'],
      queryFn: async () => {
        const apps = await oauthAppsApi.listPlatformOAuth2Apps({
          limit: 1000000,
          cursor: undefined,
        });
        let cloudApps: Record<string, { clientId: string }> = {};
        if (platform.cloudAuthEnabled) {
          try {
            cloudApps = await oauthAppsApi.listCloudOAuth2Apps(edition!);
          } catch (e) {
            console.error('Failed to fetch cloud OAuth2 apps', e);
          }
        }
        const appsMap: PiecesOAuth2AppsMap = {};

        Object.entries(cloudApps).forEach(([pieceName, app]) => {
          appsMap[pieceName] = {
            cloudOAuth2App: {
              oauth2Type: AppConnectionType.CLOUD_OAUTH2,
              clientId: app.clientId,
            },
            platformOAuth2App: null,
          };
        });
        apps.data.forEach((app) => {
          appsMap[app.pieceName] = {
            platformOAuth2App: {
              oauth2Type: AppConnectionType.PLATFORM_OAUTH2,
              clientId: app.clientId,
            },
            cloudOAuth2App: appsMap[app.pieceName]?.cloudOAuth2App ?? null,
          };
        });
        console.log('OAUTH APPS MAP RESULT:', appsMap, apps.data);
        return appsMap;
      },
      staleTime: 0,
    });
  },
};

export type PieceToClientIdMap = {
  [
    pieceName: `${string}-${
      | AppConnectionType.CLOUD_OAUTH2
      | AppConnectionType.PLATFORM_OAUTH2}`
  ]: {
    oauth2Type:
      | AppConnectionType.CLOUD_OAUTH2
      | AppConnectionType.PLATFORM_OAUTH2;
    clientId: string;
  };
};
