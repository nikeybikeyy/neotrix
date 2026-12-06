import { isNil } from '@neotrix/shared'
import { ContextVersion } from '@neotrix/pieces-framework'

type FetchCredentialParams = {
    engineToken: string
    projectId: string
    apiUrl: string
    provider: string
    contextVersion: ContextVersion | undefined
}

export const createCredentialService = (params: FetchCredentialParams) => {
    return {
        async fetch(): Promise<string | null> {
            try {
                const { engineToken, projectId, apiUrl, provider } = params
                
                const url = `${apiUrl}v1/worker/credentials/${encodeURIComponent(provider)}?projectId=${projectId}`
                
                const response = await fetch(url, {
                    headers: {
                        Authorization: `Bearer ${engineToken}`,
                    },
                })
                
                if (!response.ok) {
                    if (response.status === 404) {
                        return null
                    }
                    console.error(`[CredentialService] Failed to fetch credential for ${provider}: ${response.status} ${response.statusText}`)
                    return null
                }
                
                // The API returns the raw decrypted string directly
                const result = await response.text()
                return result ? result.trim() : null
            } catch (e) {
                console.error(`[CredentialService] Error fetching credential for ${params.provider}`, e)
                return null
            }
        },
    }
}
