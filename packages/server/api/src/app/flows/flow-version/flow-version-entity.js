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
exports.FlowVersionEntity = void 0;
var typeorm_1 = require("typeorm");
var database_common_1 = require("../../database/database-common");
exports.FlowVersionEntity = new typeorm_1.EntitySchema({
    name: 'flow_version',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { flowId: database_common_1.NtIdSchema, displayName: {
            type: String,
        }, schemaVersion: {
            type: String,
            nullable: true,
        }, trigger: {
            type: 'jsonb',
            nullable: true,
        }, connectionIds: {
            type: String,
            array: true,
            nullable: false,
        }, agentIds: {
            type: String,
            array: true,
            nullable: false,
        }, updatedBy: {
            type: String,
            nullable: true,
        }, valid: {
            type: Boolean,
        }, state: {
            type: String,
        }, backupFiles: {
            type: 'jsonb',
            nullable: true,
        } }),
    indices: [
        {
            name: 'idx_flow_version_flow_id_created_desc',
            columns: ['flowId', 'created'],
            unique: false,
        },
        {
            name: 'idx_flow_version_schema_version',
            columns: ['schemaVersion'],
            unique: false,
        },
    ],
    relations: {
        updatedByUser: {
            type: 'many-to-one',
            target: 'user',
            cascade: true,
            onDelete: 'SET NULL',
            joinColumn: {
                name: 'updatedBy',
                foreignKeyConstraintName: 'fk_updated_by_user_flow',
            },
        },
        flow: {
            type: 'many-to-one',
            target: 'flow',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'flowId',
                foreignKeyConstraintName: 'fk_flow_version_flow',
            },
        },
    },
});
