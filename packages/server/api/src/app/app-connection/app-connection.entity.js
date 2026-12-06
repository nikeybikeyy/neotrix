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
exports.AppConnectionEntity = void 0;
var shared_1 = require("@neotrix/shared");
var typeorm_1 = require("typeorm");
var database_common_1 = require("../database/database-common");
exports.AppConnectionEntity = new typeorm_1.EntitySchema({
    name: 'app_connection',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { displayName: {
            type: String,
        }, externalId: {
            type: String,
        }, type: {
            type: String,
        }, status: {
            type: String,
            default: shared_1.AppConnectionStatus.ACTIVE,
        }, platformId: {
            type: String,
            nullable: false,
        }, pieceName: {
            type: String,
        }, ownerId: {
            type: String,
            nullable: true,
        }, projectIds: {
            type: String,
            array: true,
            nullable: false,
        }, scope: {
            type: String,
        }, value: {
            type: 'jsonb',
        }, metadata: {
            type: 'jsonb',
            nullable: true,
        }, pieceVersion: {
            type: String,
        } }),
    indices: [
        {
            name: 'idx_app_connection_platform_id_and_external_id',
            columns: ['platformId', 'externalId'],
        },
        {
            name: 'idx_app_connection_owner_id',
            columns: ['ownerId'],
        },
    ],
    relations: {
        owner: {
            type: 'many-to-one',
            target: 'user',
            cascade: true,
            onDelete: 'SET NULL',
            joinColumn: {
                name: 'ownerId',
                foreignKeyConstraintName: 'fk_app_connection_owner_id',
            },
        },
    },
});
