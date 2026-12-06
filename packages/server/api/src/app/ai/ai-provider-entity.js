"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIProviderEntity = void 0;
var shared_1 = require("@neotrix/shared");
var typebox_1 = require("@sinclair/typebox");
var typeorm_1 = require("typeorm");
var database_common_1 = require("../database/database-common");
var encryption_1 = require("../helper/encryption");
var AIProviderEncrypted = typebox_1.Type.Composite([typebox_1.Type.Omit(shared_1.AIProvider, ['auth']), typebox_1.Type.Object({
        auth: encryption_1.EncryptedObject,
        config: shared_1.AIProviderConfig,
    })]);
exports.AIProviderEntity = new typeorm_1.EntitySchema({
    name: 'ai_provider',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { config: {
            type: 'json',
            nullable: false,
        }, auth: {
            type: 'json',
            nullable: false,
        }, provider: {
            type: String,
            nullable: false,
        }, platformId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: false }), displayName: {
            type: String,
            nullable: false,
        } }),
    indices: [
        {
            name: 'idx_ai_provider_platform_id_provider',
            columns: ['platformId', 'provider'],
            unique: true,
        },
    ],
    relations: {
        platform: {
            type: 'many-to-one',
            target: 'platform',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'platformId',
                foreignKeyConstraintName: 'fk_ai_provider_platform_id',
            },
        },
    },
});
