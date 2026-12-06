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
exports.FlowRunEntity = void 0;
var typeorm_1 = require("typeorm");
var database_common_1 = require("../../database/database-common");
exports.FlowRunEntity = new typeorm_1.EntitySchema({
    name: 'flow_run',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { projectId: database_common_1.NtIdSchema, flowId: database_common_1.NtIdSchema, flowVersionId: database_common_1.NtIdSchema, environment: {
            type: String,
            nullable: true,
        }, logsFileId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: true }), parentRunId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: true }), failParentOnFailure: {
            type: Boolean,
            nullable: false,
            default: true,
        }, status: {
            type: String,
        }, tags: {
            type: String,
            array: true,
            nullable: true,
        }, startTime: {
            type: 'timestamp with time zone',
            nullable: true,
        }, finishTime: {
            nullable: true,
            type: 'timestamp with time zone',
        }, pauseMetadata: {
            type: 'jsonb',
            nullable: true,
        }, failedStep: {
            type: 'jsonb',
            nullable: true,
        }, archivedAt: {
            type: String,
            nullable: true,
            default: null,
        }, stepNameToTest: {
            type: String,
            nullable: true,
        }, stepsCount: {
            type: Number,
            nullable: false,
            default: 0,
        } }),
    indices: [
        {
            name: 'idx_run_project_id_environment_flow_id_status_created_archived_',
            columns: ['projectId', 'environment', 'flowId', 'status', 'created', 'archivedAt'],
        },
        {
            name: 'idx_run_project_id_environment_status_created_archived_at',
            columns: ['projectId', 'environment', 'status', 'created', 'archivedAt'],
        },
        {
            name: 'idx_run_project_id_environment_created_archived_at',
            columns: ['projectId', 'environment', 'created', 'archivedAt'],
        },
        {
            name: 'idx_run_project_id_environment_flow_id_created_archived_at',
            columns: ['projectId', 'environment', 'flowId', 'created', 'archivedAt'],
        },
        {
            name: 'idx_run_flow_id',
            columns: ['flowId'],
        },
        {
            name: 'idx_run_logs_file_id',
            columns: ['logsFileId'],
        },
        {
            name: 'idx_run_parent_run_id',
            columns: ['parentRunId'],
        },
        {
            name: 'idx_run_flow_version_id',
            columns: ['flowVersionId'],
        },
    ],
    relations: {
        project: {
            type: 'many-to-one',
            target: 'project',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'projectId',
                foreignKeyConstraintName: 'fk_flow_run_project_id',
            },
        },
        flow: {
            type: 'many-to-one',
            target: 'flow',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'flowId',
                foreignKeyConstraintName: 'fk_flow_run_flow_id',
            },
        },
        flowVersion: {
            type: 'many-to-one',
            target: 'flow_version',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'flowVersionId',
                foreignKeyConstraintName: 'fk_flow_run_flow_version_id',
            },
        },
        logsFile: {
            type: 'many-to-one',
            target: 'file',
            cascade: true,
            onDelete: 'SET NULL',
            joinColumn: {
                name: 'logsFileId',
                foreignKeyConstraintName: 'fk_flow_run_logs_file_id',
            },
        },
    },
});
