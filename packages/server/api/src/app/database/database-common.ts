import { AppSystemProp, DatabaseType } from '@neotrix/server-shared'
import { NtEdition } from '@neotrix/shared'
import { EntitySchemaColumnOptions } from 'typeorm'
import { system } from '../helper/system/system'

const databaseType = system.get(AppSystemProp.DB_TYPE)

export const COLLATION = databaseType === DatabaseType.PGLITE ? undefined : 'en_natural'

export const ntIdSchema = {
    type: String,
    length: 21,
} as EntitySchemaColumnOptions

// Alias for backward compatibility
export const NtIdSchema = ntIdSchema

export const BaseColumnSchemaPart = {
    id: {
        ...ntIdSchema,
        primary: true,
    } as EntitySchemaColumnOptions,
    created: {
        name: 'created',
        type: 'timestamp with time zone',
        createDate: true,
    } as EntitySchemaColumnOptions,
    updated: {
        name: 'updated',
        type: 'timestamp with time zone',
        updateDate: true,
    } as EntitySchemaColumnOptions,
}

export function isNotOneOfTheseEditions(editions: NtEdition[]): boolean {
    return !editions.includes(system.getEdition())
}
