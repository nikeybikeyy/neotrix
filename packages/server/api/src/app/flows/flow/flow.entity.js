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
exports.FlowEntity = void 0;
var shared_1 = require("@neotrix/shared");
var typeorm_1 = require("typeorm");
var database_common_1 = require("../../database/database-common");
exports.FlowEntity = new typeorm_1.EntitySchema({
    name: 'flow',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { projectId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: false }), folderId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: true }), status: {
            type: String,
            enum: shared_1.FlowStatus,
            nullable: false,
            default: shared_1.FlowStatus.DISABLED,
        }, externalId: {
            type: String,
            nullable: false,
        }, publishedVersionId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: true, unique: true }), metadata: {
            type: 'jsonb',
            nullable: true,
        }, operationStatus: {
            type: String,
            nullable: false,
            default: shared_1.FlowOperationStatus.NONE,
        }, timeSavedPerRun: {
            type: Number,
            nullable: true,
        } }),
    indices: [
        {
            name: 'idx_flow_project_id',
            columns: ['projectId'],
            unique: false,
        },
        {
            name: 'idx_flow_folder_id',
            columns: ['folderId'],
            unique: false,
        },
    ],
    relations: {
        runs: {
            type: 'one-to-many',
            target: 'flow_run',
            inverseSide: 'flow',
        },
        folder: {
            type: 'many-to-one',
            target: 'folder',
            onDelete: 'SET NULL',
            nullable: true,
            joinColumn: {
                name: 'folderId',
                foreignKeyConstraintName: 'fk_flow_folder_id',
            },
        },
        events: {
            type: 'one-to-many',
            target: 'trigger_event',
            inverseSide: 'flow',
        },
        versions: {
            type: 'one-to-many',
            target: 'flow_version',
            inverseSide: 'flow',
        },
        project: {
            type: 'many-to-one',
            target: 'project',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'projectId',
                foreignKeyConstraintName: 'fk_flow_project_id',
            },
        },
        publishedVersion: {
            type: 'one-to-one',
            target: 'flow_version',
            nullable: true,
            onDelete: 'RESTRICT',
            joinColumn: {
                name: 'publishedVersionId',
                referencedColumnName: 'id',
                foreignKeyConstraintName: 'fk_flow_published_version',
            },
        },
        tableWebhooks: {
            type: 'one-to-many',
            target: 'table_webhook',
            inverseSide: 'flow',
        },
    },
});
