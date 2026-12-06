import { ApplicationEventName, AuthenticationEvent, ConnectionEvent, FlowCreatedEvent, FlowDeletedEvent, FlowRunEvent, FlowUpdatedEvent, FolderEvent, GitRepoWithoutSensitiveData, ProjectMember, ProjectReleaseEvent, ProjectRoleEvent, SigningKeyEvent, SignUpEvent } from '@neotrix/ee-shared'
import { PieceMetadata } from '@neotrix/pieces-framework'
import { AppSystemProp, exceptionHandler, rejectedPromiseHandler } from '@neotrix/server-shared'
import { NtEdition, NtEnvironment, AppConnectionWithoutSensitiveData, Flow, FlowRun, Folder, ProjectRelease, ProjectWithLimits, spreadIfDefined, Template, UserInvitation, UserWithMetaInformation } from '@neotrix/shared'
import swagger from '@fastify/swagger'
import helmet from '@fastify/helmet'
import { createAdapter } from '@socket.io/redis-adapter'
import { FastifyInstance, FastifyRequest, HTTPMethods } from 'fastify'
import fastifySocketIO from 'fastify-socket'
import { Socket } from 'socket.io'
import { aiProviderService } from './ai/ai-provider-service'
import { aiProviderModule } from './ai/ai-provider.module'
import { platformAnalyticsModule } from './analytics/platform-analytics.module'
import { setPlatformOAuthService } from './app-connection/app-connection-service/oauth2'
import { appConnectionModule } from './app-connection/app-connection.module'
import { authenticationModule } from './authentication/authentication.module'
import { mfaController } from './authentication/mfa.controller'
import { rateLimitModule } from './core/security/rate-limit'
import { csrfProtectionPlugin } from './core/security/csrf-protection'
import { authenticationMiddleware } from './core/security/v2/authn/authentication-middleware'
import { authorizationMiddleware } from './core/security/v2/authz/authorization-middleware'
import { websocketService } from './core/websockets.service'
import { distributedLock, redisConnections } from './database/redis-connections'
import { alertsModule } from './ee/alerts/alerts-module'
import { apiKeyModule } from './ee/api-keys/api-key-module'
import { platformOAuth2Service } from './ee/app-connections/platform-oauth2-service'
import { appCredentialModule } from './ee/app-credentials/app-credentials.module'
import { appSumoModule } from './ee/appsumo/appsumo.module'
import { auditEventModule } from './ee/audit-logs/audit-event-module'
import { auditLogService } from './ee/audit-logs/audit-event-service'
import { enterpriseLocalAuthnModule } from './ee/authentication/enterprise-local-authn/enterprise-local-authn-module'
import { federatedAuthModule } from './ee/authentication/federated-authn/federated-authn-module'
import { otpModule } from './ee/authentication/otp/otp-module'
import { rbacMiddleware } from './ee/authentication/project-role/rbac-middleware'
import { authnSsoSamlModule } from './ee/authentication/saml-authn/authn-sso-saml-module'
import { connectionKeyModule } from './ee/connection-keys/connection-key.module'
import { customDomainModule } from './ee/custom-domains/custom-domain.module'
import { domainHelper } from './ee/custom-domains/domain-helper'
import { enterpriseFlagsHooks } from './ee/flags/enterprise-flags.hooks'
import { globalConnectionModule } from './ee/global-connections/global-connection-module'
import { licenseKeysModule } from './ee/license-keys/license-keys-module'
import { managedAuthnModule } from './ee/managed-authn/managed-authn-module'
import { oauthAppModule } from './ee/oauth-apps/oauth-app.module'
import { platformPieceModule } from './ee/pieces/platform-piece-module'
import { adminPlatformModule } from './ee/platform/admin/admin-platform.controller'
import { adminPlatformTemplatesCloudModule } from './ee/platform/admin/templates/admin-platform-templates-cloud.module'
import { platformAiCreditsService } from './ee/platform/platform-plan/platform-ai-credits.service'
import { platformPlanModule } from './ee/platform/platform-plan/platform-plan.module'
import { projectEnterpriseHooks } from './ee/projects/ee-project-hooks'
import { platformProjectService } from './core/platform-project/platform-project-service';
import { queueDashboardPlugin } from './core/queue-dashboard';
import { platformProjectModule } from './ee/projects/platform-project-module'
import { projectMemberModule } from './ee/projects/project-members/project-member.module'
import { gitRepoModule } from './ee/projects/project-release/git-sync/git-sync.module'
import { credentialModule } from './ee/credentials/credential.module'
import { projectReleaseModule } from './ee/projects/project-release/project-release.module'
import { projectRoleModule } from './ee/projects/project-role/project-role.module'
import { signingKeyModule } from './ee/signing-key/signing-key-module'
import { solutionsModule } from './ee/solutions/solutions.module'
import { userModule } from './ee/users/user.module'
import { fileModule } from './file/file.module'
import { flagModule } from './flags/flag.module'
import { flagHooks } from './flags/flags.hooks'
import { flowBackgroundJobs } from './flows/flow/flow.jobs'
import { humanInputModule } from './flows/flow/human-input/human-input.module'
import { flowRunModule } from './flows/flow-run/flow-run-module'
import { flowModule } from './flows/flow.module'
import { folderModule } from './flows/folder/folder.module'
import { eventsHooks } from './helper/application-events'
import { openapiModule } from './helper/openapi/openapi.module'
import { system } from './helper/system/system'
import { SystemJobName } from './helper/system-jobs/common'
import { systemJobHandlers } from './helper/system-jobs/job-handlers'
import { systemJobsSchedule } from './helper/system-jobs/system-job'
import { validateEnvPropsOnStartup } from './helper/system-validator'
import { mcpServerModule } from './mcp/mcp-module'
import { communityPiecesModule } from './pieces/community-piece-module'
import { pieceModule } from './pieces/metadata/piece-metadata-controller'
import { pieceMetadataService } from './pieces/metadata/piece-metadata-service'
import { pieceSyncService } from './pieces/piece-sync-service'
import { tagsModule } from './pieces/tags/tags-module'
import { platformModule } from './platform/platform.module'
import { projectHooks } from './project/project-hooks'
import { projectModule } from './project/project-module'
import { storeEntryModule } from './store-entry/store-entry.module'
import { tablesModule } from './tables/tables.module'
import { templateModule } from './template/template.module'
import { todoActivityModule } from './todos/activity/todos-activity.module'
import { todoModule } from './todos/todo.module'
import { appEventRoutingModule } from './trigger/app-event-routing/app-event-routing.module'
import { triggerModule } from './trigger/trigger.module'
import { platformUserModule } from './user/platform/platform-user-module'
import { invitationModule } from './user-invitations/user-invitation.module'
import { webhookModule } from './webhooks/webhook-module'
import { engineResponseWatcher } from './workers/engine-response-watcher'
import { queueMetricsModule } from './workers/queue/metrics/queue-metrics.module'
import { neotrixModule } from './neotrix/neotrix.module'
import { migrateQueuesAndRunConsumers, workerModule } from './workers/worker-module'
import { providerRegistryModule } from './providers/provider-registry.module'
import { billingController } from './billing/billing.controller'
import { usageEnforcementMiddleware } from './billing/usage-enforcement.middleware'
import { seedTemplatesIfNeeded } from './template/seed-templates'
import { oauthAppSeeder } from './ee/oauth-apps/oauth-app-seeder'
import { agentAnalyticsController } from './ai-platform/agent-analytics/agent-analytics.controller'
import { promptRegistryController } from './ai-platform/prompt-registry/prompt-registry.controller'
import { evaluationController } from './ai-platform/evaluation/evaluation.controller'
import { multiAgentController } from './ai-platform/multi-agent/multi-agent.controller'
import { costControlsController } from './ai-platform/cost-controls/cost-controls.controller'
import { traceMiddleware } from './observability/distributed-tracing'
import { observabilityController } from './observability/observability.controller'
import { monitoringService } from './observability/monitoring.service'
import { onboardingController } from './onboarding/onboarding.controller'
import { marketplaceController } from './marketplace/marketplace.controller'
import { auditLogViewerController } from './enterprise/audit-log-viewer.controller'
import { apiKeysManagementController } from './enterprise/api-keys-management.controller'
import { usageDashboardsController } from './enterprise/usage-dashboards.controller'
import { backupConfigController } from './enterprise/backup-config.controller'


export const setupApp = async (app: FastifyInstance): Promise<FastifyInstance> => {

    app.addContentTypeParser('application/octet-stream', { parseAs: 'buffer' }, async (_request: FastifyRequest, payload: unknown) => {
        return payload as Buffer
    })

    await app.register(swagger, {
        hideUntagged: true,
        openapi: {
            servers: [
                {
                    url: 'https://cloud.neotrix.ai/api',
                    description: 'Production Server',
                },
            ],
            components: {
                securitySchemes: {
                    apiKey: {
                        type: 'http',
                        description: 'Use your api key generated from the admin console',
                        scheme: 'bearer',
                    },
                },
                schemas: {
                    [ApplicationEventName.FLOW_CREATED]: FlowCreatedEvent,
                    [ApplicationEventName.FLOW_UPDATED]: FlowUpdatedEvent,
                    [ApplicationEventName.FLOW_DELETED]: FlowDeletedEvent,
                    [ApplicationEventName.CONNECTION_UPSERTED]: ConnectionEvent,
                    [ApplicationEventName.CONNECTION_DELETED]: ConnectionEvent,
                    [ApplicationEventName.FOLDER_CREATED]: FolderEvent,
                    [ApplicationEventName.FOLDER_UPDATED]: FolderEvent,
                    [ApplicationEventName.FOLDER_DELETED]: FolderEvent,
                    [ApplicationEventName.FLOW_RUN_STARTED]: FlowRunEvent,
                    [ApplicationEventName.FLOW_RUN_FINISHED]: FlowRunEvent,
                    [ApplicationEventName.USER_SIGNED_UP]: SignUpEvent,
                    [ApplicationEventName.USER_SIGNED_IN]: AuthenticationEvent,
                    [ApplicationEventName.USER_PASSWORD_RESET]: AuthenticationEvent,
                    [ApplicationEventName.USER_EMAIL_VERIFIED]: AuthenticationEvent,
                    [ApplicationEventName.SIGNING_KEY_CREATED]: SigningKeyEvent,
                    [ApplicationEventName.PROJECT_ROLE_CREATED]: ProjectRoleEvent,
                    [ApplicationEventName.PROJECT_RELEASE_CREATED]: ProjectReleaseEvent,
                    'template': Template,
                    'folder': Folder,
                    'user': UserWithMetaInformation,
                    'user-invitation': UserInvitation,
                    'project-member': ProjectMember,
                    project: ProjectWithLimits,
                    flow: Flow,
                    'flow-run': FlowRun,
                    'app-connection': AppConnectionWithoutSensitiveData,
                    piece: PieceMetadata,
                    'git-repo': GitRepoWithoutSensitiveData,
                    'project-release': ProjectRelease,
                    'global-connection': AppConnectionWithoutSensitiveData,

                },
            },
            info: {
                title: 'NeoTrix Documentation',
                version: '0.0.0',
            },
            externalDocs: {
                url: 'https://www.NeoTrix.com/docs',
                description: 'Find more info here',
            },
        },
    })

    await app.register(helmet, {
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'", "'unsafe-inline'", "https://js.stripe.com"],
                styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
                imgSrc: ["'self'", "data:", "https:", "http:"],
                fontSrc: ["'self'", "https://fonts.gstatic.com"],
                connectSrc: ["'self'", "https://api.stripe.com", "wss:", "ws:"],
                frameSrc: ["'self'", "https://js.stripe.com"],
            },
        },
        crossOriginEmbedderPolicy: false,
        strictTransportSecurity: {
            maxAge: 31536000,
            includeSubDomains: true,
            preload: true
        },
        frameguard: {
            action: 'deny'
        },
        xssFilter: true,
        noSniff: true,
        hidePoweredBy: true,
        dnsPrefetchControl: { allow: false }
    })

    await app.register(rateLimitModule)
    await app.register(csrfProtectionPlugin)
    await app.register(traceMiddleware)
    app.addHook('onResponse', async (request, reply) => {
        // eslint-disable-next-line
        reply.header('x-request-id', request.id)
    })
    app.addHook('onRequest', async (request, reply) => {
        request.log.info({ method: request.method, url: request.url }, '[onRequest]')
        const route = app.hasRoute({
            method: request.method as HTTPMethods,
            url: request.routeOptions.url!,
        })
        if (!route) {
            return reply.code(404).send({
                statusCode: 404,
                error: 'Not Found',
                message: 'Route not found',
            })
        }
    })

    app.addHook('preHandler', authenticationMiddleware)
    app.addHook('preHandler', authorizationMiddleware)
    app.addHook('preHandler', rbacMiddleware)



    await systemJobsSchedule(app.log).init()

    await app.register(fileModule)
    await app.register(flagModule)
    await app.register(storeEntryModule)
    await app.register(folderModule)

    pieceSyncService(app.log).setup().catch(e => app.log.error(e, '[app] pieceSyncService setup failed'))
    pieceMetadataService(app.log).setup().catch(e => app.log.error(e, '[app] pieceMetadataService setup failed'))

    await app.register(pieceModule)
    await app.register(flowModule)
    await app.register(flowRunModule)
    await app.register(webhookModule)
    await app.register(appConnectionModule)
    await app.register(openapiModule)
    await app.register(appEventRoutingModule)
    await app.register(authenticationModule)
    await app.register(mfaController)
    await app.register(triggerModule)
    await app.register(platformModule)
    await app.register(humanInputModule)
    await app.register(tagsModule)
    await app.register(mcpServerModule)
    await app.register(platformUserModule)
    await app.register(providerRegistryModule)


    await app.register(alertsModule)
    await app.register(invitationModule)
    await app.register(workerModule)

    await app.register(neotrixModule)
    await app.register(flagsController, { prefix: '/v1/flags' });

    // Enterprise Queue Monitoring
    await app.register(queueDashboardPlugin);

    await app.register(billingController, { prefix: '/v1' })

    app.addHook('preHandler', usageEnforcementMiddleware)

    await aiProviderService(app.log).setup()

    await app.register(agentAnalyticsController, { prefix: '/v1' })
    await app.register(promptRegistryController, { prefix: '/v1' })
    await app.register(evaluationController, { prefix: '/v1' })
    await app.register(multiAgentController, { prefix: '/v1' })
    await app.register(costControlsController, { prefix: '/v1' })
    await app.register(observabilityController, { prefix: '/v1' })
    await app.register(marketplaceController, { prefix: '/v1' })
    await app.register(onboardingController, { prefix: '/v1' })
    await app.register(auditLogViewerController, { prefix: '/v1' })
    await app.register(apiKeysManagementController, { prefix: '/v1' })
    await app.register(usageDashboardsController, { prefix: '/v1' })
    await app.register(backupConfigController, { prefix: '/v1' })

    monitoringService(app.log).startCollection()

    await app.register(aiProviderModule)
    await app.register(tablesModule)
    await app.register(userModule)
    await app.register(todoModule)
    await app.register(todoActivityModule)
    await app.register(solutionsModule)
    await app.register(templateModule)
    await app.register(platformAnalyticsModule)

    systemJobHandlers.registerJobHandler(SystemJobName.DELETE_FLOW, (data) => flowBackgroundJobs(app.log).deleteHandler(data))
    systemJobHandlers.registerJobHandler(SystemJobName.UPDATE_FLOW_STATUS, (data) => flowBackgroundJobs(app.log).updateStatusHandler(data))

    const redirectOrigin = (() => {
        try {
            const url = process.env.NT_FRONTEND_URL || 'http://localhost:4200'
            return new URL(url).origin
        } catch {
            return 'http://localhost:4200'
        }
    })()
    app.get(
        '/redirect',
        async (
            request: FastifyRequest<{ Querystring: { code: string } }>,
            reply,
        ) => {
            const params = {
                code: request.query.code,
            }
            if (!params.code) {
                return reply.send('The code is missing in url')
            }
            else {
                return reply
                    .type('text/html')
                    .send(
                        `<script>if(window.opener){window.opener.postMessage({ 'code': '${encodeURIComponent(
                            params.code,
                        )}' },'${redirectOrigin}')}</script> <html>Redirect succuesfully, this window should close now</html>`,
                    )
            }
        },
    );
    await (app as any).register(fastifySocketIO, {
        cors: {
            origin: process.env.NT_FRONTEND_URL || 'http://localhost:4200',
        },
        maxHttpBufferSize: 1e8,
        ...spreadIfDefined('adapter', await getAdapter()),
        transports: ['websocket', 'polling'],
        path: '/api/socket.io',
        pingTimeout: 60000,
        pingInterval: 25000,
    });
    (app as any).io.use((socket: Socket, next: (err?: Error) => void) => {
        websocketService
            .verifyPrincipal(socket)
            .then(() => next())
            .catch(() => next(new Error('Authentication error')))
    });

    (app as any).io.on('connection', (socket: Socket) => rejectedPromiseHandler(websocketService.init(socket, app.log), app.log));
    (app as any).io.on('disconnect', (socket: Socket) => rejectedPromiseHandler(websocketService.onDisconnect(socket), app.log));

    await validateEnvPropsOnStartup(app.log)

    const edition = system.getEdition()
    app.log.info({
        edition,
    }, 'NeoTrix Edition')
    switch (edition) {
        case NtEdition.CLOUD:
            await app.register(adminPlatformModule)
            await app.register(adminPlatformTemplatesCloudModule)
            await app.register(appCredentialModule)
            await app.register(connectionKeyModule)
            await app.register(platformProjectModule)
            await platformAiCreditsService(app.log).init()
            await app.register(platformPlanModule)
            await app.register(projectMemberModule)
            await app.register(credentialModule)
            await app.register(appSumoModule)
            await app.register(customDomainModule)
            await app.register(signingKeyModule)
            await app.register(authnSsoSamlModule)
            await app.register(managedAuthnModule)
            await app.register(oauthAppModule)
            await app.register(platformPieceModule)
            await app.register(otpModule)
            await app.register(enterpriseLocalAuthnModule)
            await app.register(federatedAuthModule)
            await app.register(apiKeyModule)
            await app.register(gitRepoModule)
            await app.register(auditEventModule)
            await app.register(projectRoleModule)
            await app.register(projectReleaseModule)
            await app.register(globalConnectionModule)
            await app.register(licenseKeysModule)
            setPlatformOAuthService(platformOAuth2Service(app.log))
            projectHooks.set(projectEnterpriseHooks)
            eventsHooks.set(auditLogService)
            flagHooks.set(enterpriseFlagsHooks)
            exceptionHandler.initializeSentry(system.get(AppSystemProp.SENTRY_DSN))
            break
        case NtEdition.ENTERPRISE:
            await platformAiCreditsService(app.log).init()
            await app.register(platformPlanModule)
            await app.register(customDomainModule)
            await app.register(platformProjectModule)
            await app.register(projectMemberModule)
            await app.register(credentialModule)
            await app.register(signingKeyModule)
            await app.register(authnSsoSamlModule)
            await app.register(managedAuthnModule)
            await app.register(oauthAppModule)
            await app.register(platformPieceModule)
            await app.register(otpModule)
            await app.register(enterpriseLocalAuthnModule)
            await app.register(federatedAuthModule)
            await app.register(apiKeyModule)
            await app.register(gitRepoModule)
            await app.register(auditEventModule)
            await app.register(projectRoleModule)
            await app.register(projectReleaseModule)
            await app.register(globalConnectionModule)
            await app.register(licenseKeysModule)
            await app.register(queueMetricsModule)
            setPlatformOAuthService(platformOAuth2Service(app.log))
            projectHooks.set(projectEnterpriseHooks)
            eventsHooks.set(auditLogService)
            flagHooks.set(enterpriseFlagsHooks)
            break
        case NtEdition.COMMUNITY:
            await app.register(projectModule)
            await app.register(communityPiecesModule)
            await app.register(queueMetricsModule)
            await app.register(oauthAppModule) // Universal OAuth for community
            setPlatformOAuthService(platformOAuth2Service(app.log))
            break
    }

    app.addHook('onClose', async () => {
        app.log.info('Shutting down — draining active jobs')
        const shutdownTimeout = setTimeout(() => {
            app.log.warn('Shutdown timeout reached, forcing exit')
        }, 30_000)
        try {
            const { agentExecutionQueue } = await import('./neotrix/agent-execution-queue')
            await agentExecutionQueue(app.log).getQueue().drain()
            await agentExecutionQueue(app.log).close()
            const { agentPubSub } = await import('./neotrix/agent-pubsub')
            await agentPubSub(app.log).close()
            const { engineWorker } = await import('./engine/worker')
            await engineWorker.close()
            await systemJobsSchedule(app.log).close()
            await redisConnections.destroy()
            await distributedLock(app.log).destroy()
            await engineResponseWatcher(app.log).shutdown()
        } finally {
            clearTimeout(shutdownTimeout)
        }
    })

    return app
}



async function getAdapter() {
    try {
        const redisConnectionInstance = await redisConnections.useExisting()
        const sub = redisConnectionInstance.duplicate()
        const pub = redisConnectionInstance.duplicate()
        sub.on('error', (e) => app.log.warn(e, '[SocketIO-Sub] Redis error'))
        pub.on('error', (e) => app.log.warn(e, '[SocketIO-Pub] Redis error'))
        return createAdapter(pub, sub, {
            requestsTimeout: 30000,
        })
    }
    catch (e) {
        app.log.error(e, '[getAdapter] Redis adapter initialization failed, falling back to memory adapter')
        return undefined
    }
}


export async function appPostBoot(app: FastifyInstance): Promise<void> {

    app.log.info(`
                 _        _         
                | |      (_)        
  _ __  ___  ___| |_ _ __ ___  __  
 | '_ \\/ _ \\/ _ \\ __| '__| \\ \\/ / 
 | | | |  __/ (_) | |_| |  | |>  <  
 |_| |_|\\___|\\___/ \\__|_|  |_/_/\\_\\ 

` + `The application started on ${await domainHelper.getPublicApiUrl({ path: '' })}, as specified by the NT_FRONTEND_URL variables.`)

    const environment = system.get(AppSystemProp.ENVIRONMENT)
    const pieces = process.env.NT_DEV_PIECES

    try {
        await migrateQueuesAndRunConsumers(app)
        app.log.info('Queues migrated and consumers run')
    }
    catch (e: any) {
        app.log.warn(`[appPostBoot] Queue migration failed (likely Redlock quorum with single Redis): ${e.message}. Server will continue without queue migration.`)
    }

    await seedTemplatesIfNeeded(app.log)
    app.log.info('[appPostBoot] Template seeding complete')

    await oauthAppSeeder.seed(app.log)
    app.log.info('[appPostBoot] OAuth app seeding complete')
    if (environment === NtEnvironment.DEVELOPMENT) {
        app.log.warn(
            `[WARNING]: The application is running in ${environment} mode.`,
        )
        app.log.warn(
            `[WARNING]: This is only shows pieces specified in NT_DEV_PIECES ${pieces} environment variable.`,
        )
    }
}
