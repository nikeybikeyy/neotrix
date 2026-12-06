import { PieceMetadataModelSummary } from '@neotrix/pieces-framework'
import { AppConnectionStatus, PlatformId, ProjectId } from '@neotrix/shared'
import { FastifyBaseLogger } from 'fastify'
import { pieceMetadataService } from '../pieces/metadata/piece-metadata-service'
import { appConnectionService } from '../app-connection/app-connection-service/app-connection-service'
import { oauthAppService } from '../ee/oauth-apps/oauth-app.service'

export const providerRegistryService = (log: FastifyBaseLogger) => ({
    async listProviders(params: { projectId: ProjectId, platformId: PlatformId }): Promise<ProviderSummary[]> {
        const { projectId, platformId } = params
        const { system } = await import('../helper/system/system')
        const edition = system.getEdition() as any

        // Run all three queries in parallel for performance
        const [pieces, connections, oauthApps] = await Promise.all([
            pieceMetadataService(log).list({
                release: '0.0.0',
                projectId,
                platformId,
                includeHidden: false,
                edition,
            }),
            appConnectionService(log).list({
                projectId,
                platformId,
                pieceName: undefined,
                cursorRequest: null,
                limit: 1000,
                scope: undefined,
                displayName: undefined,
                status: [AppConnectionStatus.ACTIVE, AppConnectionStatus.ERROR],
                externalIds: undefined,
            }),
            oauthAppService.list({
                platformId,
                request: { limit: 10000 },
            }).catch(() => ({ data: [] })),
        ])

        // Build a lookup map: pieceName → clientId
        const oauthClientMap = new Map<string, string>()
        for (const app of oauthApps.data) {
            oauthClientMap.set(app.pieceName, app.clientId)
        }

        // Map pieces to providers and attach connection status + clientId
        return pieces
            .filter(piece => !!piece.auth)
            .map(piece => {
                const connection = connections.data.find(c => c.pieceName === piece.name)
                const auth = Array.isArray(piece.auth) ? piece.auth[0] : piece.auth
                const clientId = oauthClientMap.get(piece.name)

                return {
                    name: piece.name,
                    displayName: piece.displayName,
                    logoUrl: piece.logoUrl,
                    description: piece.description,
                    version: (piece as any).version ?? '0.0.0',
                    categories: piece.categories ?? [],
                    authType: auth?.type,
                    authMetadata: auth ? {
                        authUrl: (auth as any).authUrl,
                        tokenUrl: (auth as any).tokenUrl,
                        scope: (auth as any).scope,
                        pkce: (auth as any).pkce,
                        clientId,
                    } : undefined,
                    connectionStatus: connection ? (connection.status as unknown as ProviderConnectionStatus) : ProviderConnectionStatus.DISCONNECTED,
                    connectionId: connection?.id,
                }
            })
    },

    async getProviderModels(providerName: string): Promise<string[]> {
        if (providerName === '@neotrix/piece-ai' || providerName === '@neotrix/piece-openai') {
            return ['gpt-4', 'gpt-4o', 'gpt-3.5-turbo']
        }
        return []
    }
})

export enum ProviderConnectionStatus {
    CONNECTED = 'ACTIVE',
    ERROR = 'ERROR',
    DISCONNECTED = 'DISCONNECTED'
}

export type ProviderSummary = {
    name: string
    displayName: string
    logoUrl: string
    description: string
    version: string
    categories: string[]
    authType?: string
    authMetadata?: {
        authUrl?: string
        tokenUrl?: string
        scope?: string[]
        pkce?: boolean
        clientId?: string
    }
    connectionStatus: ProviderConnectionStatus
    connectionId?: string
}
