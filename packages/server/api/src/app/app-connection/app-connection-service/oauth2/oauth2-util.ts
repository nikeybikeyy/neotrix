import { PropertyType } from '@neotrix/pieces-framework'
import { NeoTrixError,
    AppConnection,
    AppConnectionType,
    assertNotNullOrUndefined,
    BaseOAuth2ConnectionValue,
    deleteProps,
    ErrorCode,
    OAuth2GrantType,
    PlatformId,
    resolveValueFromProps,
} from '@neotrix/shared'
import { isAxiosError } from 'axios'
import { FastifyBaseLogger } from 'fastify'
import { pieceMetadataService } from '../../../pieces/metadata/piece-metadata-service'

export const oauth2Util = (log: FastifyBaseLogger) => ({
    formatOAuth2Response: (response: Omit<BaseOAuth2ConnectionValue, 'claimed_at'>): BaseOAuth2ConnectionValue => {
        const secondsSinceEpoch = Math.round(Date.now() / 1000)
        const formattedResponse: BaseOAuth2ConnectionValue = {
            ...response,
            data: response,
            claimed_at: secondsSinceEpoch,
        }

        deleteProps(formattedResponse.data, [
            'access_token',
            'expires_in',
            'refresh_token',
            'scope',
            'token_type',
        ])
        return formattedResponse
    },
    isExpired: (connection: BaseOAuth2ConnectionValue): boolean => {
        const secondsSinceEpoch = Math.round(Date.now() / 1000)
        const grantType = connection.grant_type ?? OAuth2GrantType.AUTHORIZATION_CODE
        
        if (
            grantType === OAuth2GrantType.AUTHORIZATION_CODE &&
            !connection.refresh_token
        ) {
            return false
        }

        // Some providers use a string for expires_in, ensure it's a number
        const expiresIn = Number(connection.expires_in ?? 3600)
        
        // Handle edge cases where expires_in is 0 or negative (immediate expiry)
        if (expiresIn <= 0) {
            return true
        }

        const refreshThreshold = 10 * 60 // 10 minutes buffer
        
        const expiryTime = connection.claimed_at + expiresIn
        const isPastThreshold = secondsSinceEpoch + refreshThreshold >= expiryTime

        return isPastThreshold
    },
    isUserError: (e: unknown): boolean => {
        if (isAxiosError(e)) {
            const status = e.response?.status
            const error = e.response?.data?.error

            // Standard OAuth2 error codes that indicate user-fixable grant/revocation issues
            const userErrorCodes = [
                'invalid_grant',
                'unauthorized_client',
                'access_denied',
                'invalid_scope',
            ]

            if (userErrorCodes.includes(error)) {
                return true
            }

            // HTTP 400, 401, 403 generally indicate that the user needs to re-authenticate or fix permissions
            if (status === 400 || status === 401 || status === 403) {
                return true
            }
        }
        return false
    },
    getOAuth2TokenUrl: async ({
        platformId,
        pieceName,
        props,
    }: OAuth2TokenUrlParams): Promise<string> => {
        const pieceMetadata = await pieceMetadataService(log).getOrThrow({
            name: pieceName,
            platformId,
            version: undefined,
        })
        const pieceAuth = Array.isArray(pieceMetadata.auth) ? pieceMetadata.auth.find(auth => auth.type === PropertyType.OAUTH2) : pieceMetadata.auth
        assertNotNullOrUndefined(pieceAuth, 'auth')
        switch (pieceAuth.type) {
            case PropertyType.OAUTH2:
                return resolveValueFromProps(props, pieceAuth.tokenUrl)
            default:
                throw new NeoTrixError({
                    code: ErrorCode.INVALID_APP_CONNECTION,
                    params: {
                        error: 'invalid auth type',
                    },
                })
        }
    },
    removeRefreshTokenAndClientSecret: (connection: AppConnection): AppConnection => {
        if (connection.value.type === AppConnectionType.OAUTH2 && connection.value.grant_type === OAuth2GrantType.CLIENT_CREDENTIALS) {
            connection.value.client_secret = '(REDACTED)'
        }
        if (connection.value.type === AppConnectionType.OAUTH2
            || connection.value.type === AppConnectionType.CLOUD_OAUTH2
            || connection.value.type === AppConnectionType.PLATFORM_OAUTH2) {
            connection.value = {
                ...connection.value,
                refresh_token: '(REDACTED)',
            }
        }
        return connection
    },
})

type OAuth2TokenUrlParams = {
    platformId: PlatformId
    pieceName: string
    props?: Record<string, unknown>
}
