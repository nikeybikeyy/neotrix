import { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox'
import { Type } from '@sinclair/typebox'
import { ProjectResourceType, securityAccess } from '@neotrix/server-shared'
import { ALL_PRINCIPAL_TYPES, PrincipalType } from '@neotrix/shared'
import { providerRegistryService } from './provider-registry.service'

export const providerRegistryController: FastifyPluginAsyncTypebox = async (app) => {
    app.get('/', ListProvidersRequest, async (req) => {
        return providerRegistryService(req.log).listProviders({
            projectId: req.query.projectId,
            platformId: req.principal.platform.id,
        })
    })

    app.get('/:name/models', GetProviderModelsRequest, async (req) => {
        return providerRegistryService(req.log).getProviderModels(req.params.name)
    })
}

const ListProvidersRequest = {
    config: {
        security: securityAccess.project([PrincipalType.USER], undefined, {
            type: ProjectResourceType.QUERY,
            queryKey: 'projectId',
        }),
    },
    schema: {
        querystring: Type.Object({
            projectId: Type.String(),
        }),
    },
}

const GetProviderModelsRequest = {
    config: {
        security: securityAccess.project([PrincipalType.USER], undefined, {
            type: ProjectResourceType.QUERY,
            queryKey: 'projectId',
        }),
    },
    schema: {
        params: Type.Object({
            name: Type.String(),
        }),
        querystring: Type.Object({
            projectId: Type.String(),
        }),
    },
}



