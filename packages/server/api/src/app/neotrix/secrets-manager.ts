// packages/server/api/src/app/neotrix/secrets-manager.ts
import { FastifyBaseLogger } from 'fastify'

/**
 * SecretsManager
 * Provides a runtime abstraction over process.env to prevent accidental leakage.
 * All sensitive values must be accessed through this layer.
 */
export class SecretsManager {
    static get(key: string): string {
        const value = process.env[key];
        if (!value) {
            throw new Error(`[SecretsManager] Required secret missing: ${key}`);
        }
        return value;
    }

    static getOptional(key: string, defaultValue = ''): string {
        return process.env[key] || defaultValue;
    }

    /**
     * Safely logs the presence of keys without exposing their values.
     */
    static logStatus(log: FastifyBaseLogger, keys: string[]) {
        const status: Record<string, 'PRESENT' | 'MISSING'> = {};
        for (const key of keys) {
            status[key] = process.env[key] ? 'PRESENT' : 'MISSING';
        }
        log.info({ secretsStatus: status }, '[SecretsManager] Environment secrets loaded');
    }
}
