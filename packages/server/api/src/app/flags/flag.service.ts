import { AppSystemProp, ntVersionUtil, webhookSecretsUtils } from '@neotrix/server-shared'
import { NtEdition, NtFlagId, ExecutionMode, Flag, isNil, TemplateCategory } from '@neotrix/shared'
import { In } from 'typeorm'
import { repoFactory } from '../core/db/repo-factory'
import { federatedAuthnService } from '../ee/authentication/federated-authn/federated-authn-service'
import { domainHelper } from '../ee/custom-domains/domain-helper'
import { system } from '../helper/system/system'
import { FlagEntity } from './flag.entity'
import { defaultTheme } from './theme'

const flagRepo = repoFactory(FlagEntity)

export const flagService = {
    save: async (flag: FlagType): Promise<Flag> => {
        return flagRepo().save({
            id: flag.id,
            value: flag.value,
        })
    },
    async getOne(flagId: NtFlagId): Promise<Flag | null> {
        return flagRepo().findOneBy({ id: flagId })
    },
    async getAll(): Promise<Flag[]> {
        const flags = await flagRepo().findBy({
            id: In([
                NtFlagId.SHOW_POWERED_BY_IN_FORM,
                NtFlagId.CLOUD_AUTH_ENABLED,
                NtFlagId.CURRENT_VERSION,
                NtFlagId.EDITION,
                NtFlagId.EMAIL_AUTH_ENABLED,
                NtFlagId.EXECUTION_DATA_RETENTION_DAYS,
                NtFlagId.ENVIRONMENT,
                NtFlagId.PUBLIC_URL,
                NtFlagId.LATEST_VERSION,
                NtFlagId.PRIVACY_POLICY_URL,
                NtFlagId.PIECES_SYNC_MODE,
                NtFlagId.PRIVATE_PIECES_ENABLED,
                NtFlagId.FLOW_RUN_TIME_SECONDS,
                NtFlagId.SHOW_COMMUNITY,
                NtFlagId.SUPPORTED_APP_WEBHOOKS,
                NtFlagId.TELEMETRY_ENABLED,
                NtFlagId.TEMPLATES_PROJECT_ID,
                NtFlagId.TERMS_OF_SERVICE_URL,
                NtFlagId.THEME,
                NtFlagId.THIRD_PARTY_AUTH_PROVIDER_REDIRECT_URL,
                NtFlagId.THIRD_PARTY_AUTH_PROVIDERS_TO_SHOW_MAP,
                NtFlagId.SAML_AUTH_ACS_URL,
                NtFlagId.USER_CREATED,
                NtFlagId.WEBHOOK_URL_PREFIX,
                NtFlagId.ALLOW_NPM_PACKAGES_IN_CODE_STEP,
                NtFlagId.MAX_FIELDS_PER_TABLE,
                NtFlagId.MAX_RECORDS_PER_TABLE,
                NtFlagId.MAX_FILE_SIZE_MB,
                NtFlagId.TEMPLATES_CATEGORIES,
            ]),
        })
        const now = new Date().toISOString()
        const created = now
        const updated = now
        const currentVersion = await ntVersionUtil.getCurrentRelease()
        const latestVersion = await ntVersionUtil.getLatestRelease()
        flags.push(
            {
                id: NtFlagId.ENVIRONMENT,
                value: system.get(AppSystemProp.ENVIRONMENT),
                created,
                updated,
            },
            {
                id: NtFlagId.AGENTS_CONFIGURED,
                value: !!(
                    system.get(AppSystemProp.OPENROUTER_API_KEY) ||
                    system.get(AppSystemProp.OPENAI_API_KEY)
                ),
                created,
                updated,
            },
            {
                id: NtFlagId.SHOW_ALERTS,
                value: true,
                created,
                updated,
            },
            {
                id: NtFlagId.SHOW_PROJECT_MEMBERS,
                value: true,
                created,
                updated,
            },
            {
                id: NtFlagId.CAN_CONFIGURE_AI_PROVIDER,
                value: true,
                created,
                updated,
            },
            {
                id: NtFlagId.CAN_BUY_ACTIVE_FLOWS,
                value: system.getEdition() === NtEdition.CLOUD,
                created,
                updated,
            },
            {
                id: NtFlagId.CAN_BUY_AI_CREDITS,
                value: !isNil(system.get(AppSystemProp.OPENROUTER_PROVISION_KEY)),
                created,
                updated,
            },
            {
                id: NtFlagId.SHOW_BILLING_LIMITS_ON_SIDEBAR,
                value: system.getEdition() === NtEdition.CLOUD,
                created,
                updated,
            },
            {
                id: NtFlagId.SHOW_BILLING_PAGE,
                value: false,
                created,
                updated,
            },
            {
                id: NtFlagId.SHOW_POWERED_BY_IN_FORM,
                value: false,
                created,
                updated,
            },
            {
                id: NtFlagId.PIECES_SYNC_MODE,
                value: system.get(AppSystemProp.PIECES_SYNC_MODE),
                created,
                updated,
            },
            {
                id: NtFlagId.ENABLE_FLOW_ON_PUBLISH,
                value: system.getBoolean(AppSystemProp.ENABLE_FLOW_ON_PUBLISH) ?? true,
                created,
                updated,
            },
            {
                id: NtFlagId.EXECUTION_DATA_RETENTION_DAYS,
                value: system.getNumber(AppSystemProp.EXECUTION_DATA_RETENTION_DAYS),
                created,
                updated,
            },
            {
                id: NtFlagId.CLOUD_AUTH_ENABLED,
                value: false,
                created,
                updated,
            },
            {
                id: NtFlagId.EDITION,
                value: NtEdition.ENTERPRISE,
                created,
                updated,
            },
            {
                id: NtFlagId.THIRD_PARTY_AUTH_PROVIDERS_TO_SHOW_MAP,
                value: {},
                created,
                updated,
            },
            {
                id: NtFlagId.THIRD_PARTY_AUTH_PROVIDER_REDIRECT_URL,
                value: await federatedAuthnService(system.globalLogger()).getThirdPartyRedirectUrl(undefined),
                created,
                updated,
            },
            {
                id: NtFlagId.EMAIL_AUTH_ENABLED,
                value: true,
                created,
                updated,
            },
            {
                id: NtFlagId.THEME,
                value: defaultTheme,
                created,
                updated,
            },
            {
                id: NtFlagId.SHOW_COMMUNITY,
                value: false,
                created,
                updated,
            },
            {
                id: NtFlagId.PRIVATE_PIECES_ENABLED,
                value: true,
                created,
                updated,
            },
            {
                id: NtFlagId.PRIVACY_POLICY_URL,
                value: 'https://neotrix.ai/privacy',
                created,
                updated,
            },
            {
                id: NtFlagId.TERMS_OF_SERVICE_URL,
                value: 'https://neotrix.ai/terms',
                created,
                updated,
            },
            {
                id: NtFlagId.TELEMETRY_ENABLED,
                value: system.getBoolean(AppSystemProp.TELEMETRY_ENABLED) ?? true,
                created,
                updated,
            },
            {
                id: NtFlagId.PUBLIC_URL,
                value: await domainHelper.getPublicUrl({
                    path: '',
                }),
                created,
                updated,
            },
            {
                id: NtFlagId.FLOW_RUN_TIME_SECONDS,
                value: system.getNumberOrThrow(AppSystemProp.FLOW_TIMEOUT_SECONDS),
                created,
                updated,
            },
            {
                id: NtFlagId.FLOW_RUN_MEMORY_LIMIT_KB,
                value: system.getNumber(AppSystemProp.SANDBOX_MEMORY_LIMIT),
                created,
                updated,
            },
            {
                id: NtFlagId.PAUSED_FLOW_TIMEOUT_DAYS,
                value: system.getNumber(AppSystemProp.PAUSED_FLOW_TIMEOUT_DAYS),
                created,
                updated,
            },
            {
                id: NtFlagId.WEBHOOK_TIMEOUT_SECONDS,
                value: system.getNumber(AppSystemProp.WEBHOOK_TIMEOUT_SECONDS),
                created,
                updated,
            },
            {
                id: NtFlagId.CURRENT_VERSION,
                value: currentVersion,
                created,
                updated,
            },
            {
                id: NtFlagId.LATEST_VERSION,
                value: latestVersion,
                created,
                updated,
            },
            {
                id: NtFlagId.ALLOW_NPM_PACKAGES_IN_CODE_STEP,
                value: system.get(AppSystemProp.EXECUTION_MODE) !== ExecutionMode.SANDBOX_CODE_ONLY,
                created,
                updated,
            },
            {
                id: NtFlagId.MAX_RECORDS_PER_TABLE,
                value: system.getNumber(AppSystemProp.MAX_RECORDS_PER_TABLE),
                created,
                updated,
            },
            {
                id: NtFlagId.MAX_FIELDS_PER_TABLE,
                value: system.getNumber(AppSystemProp.MAX_FIELDS_PER_TABLE),
                created,
                updated,
            },
            {
                id: NtFlagId.MAX_FILE_SIZE_MB,
                value: system.getNumber(AppSystemProp.MAX_FILE_SIZE_MB),
                created,
                updated,
            },
        )

        if (system.isApp()) {
            flags.push(
                {
                    id: NtFlagId.WEBHOOK_URL_PREFIX,
                    value: await domainHelper.getPublicApiUrl({
                        path: 'v1/webhooks',
                    }),
                    created,
                    updated,
                },
                {
                    id: NtFlagId.SUPPORTED_APP_WEBHOOKS,
                    value: getSupportedAppWebhooks(),
                    created,
                    updated,
                },
            )
        }
        return flags
    },

    aiCreditsEnabled(): boolean {
        return !isNil(system.get(AppSystemProp.OPENROUTER_PROVISION_KEY))
    },
}



function getSupportedAppWebhooks(): string[] {
    const webhookSecrets = system.get(AppSystemProp.APP_WEBHOOK_SECRETS)
    if (isNil(webhookSecrets)) {
        return []
    }
    const parsed = webhookSecretsUtils.parseWebhookSecrets(webhookSecrets)
    return Object.keys(parsed)
}

export type FlagType =
    | BaseFlagStructure<NtFlagId.PUBLIC_URL, string>
    | BaseFlagStructure<NtFlagId.TELEMETRY_ENABLED, boolean>
    | BaseFlagStructure<NtFlagId.USER_CREATED, boolean>
    | BaseFlagStructure<NtFlagId.WEBHOOK_URL_PREFIX, string>
    | BaseFlagStructure<NtFlagId.TEMPLATES_CATEGORIES, TemplateCategory[]>

type BaseFlagStructure<K extends NtFlagId, V> = {
    id: K
    value: V
}
