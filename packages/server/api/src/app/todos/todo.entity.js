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
exports.TodoEntity = void 0;
var typeorm_1 = require("typeorm");
var database_common_1 = require("../database/database-common");
exports.TodoEntity = new typeorm_1.EntitySchema({
    name: 'todo',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { title: {
            type: String,
            nullable: false,
        }, description: {
            type: String,
            nullable: true,
        }, environment: {
            type: String,
            nullable: false,
        }, status: {
            type: 'jsonb',
            nullable: false,
        }, statusOptions: {
            type: 'jsonb',
            nullable: false,
        }, assigneeId: __assign(__assign({}, database_common_1.NtIdSchema), { nullable: true }), platformId: __assign(__assign({}, database_common_1.NtIdSchema), { nullable: false }), projectId: __assign(__assign({}, database_common_1.NtIdSchema), { nullable: false }), createdByUserId: __assign(__assign({}, database_common_1.NtIdSchema), { nullable: true }), flowId: __assign(__assign({}, database_common_1.NtIdSchema), { nullable: true }), runId: __assign(__assign({}, database_common_1.NtIdSchema), { nullable: true }), resolveUrl: {
            type: String,
            nullable: true,
        }, locked: {
            type: Boolean,
            nullable: false,
            default: false,
        } }),
    indices: [
        {
            name: 'idx_todo_project_id',
            columns: ['projectId'],
        },
        {
            name: 'idx_todo_flow_id',
            columns: ['flowId'],
        },
        {
            name: 'idx_todo_platform_id',
            columns: ['platformId'],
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
                foreignKeyConstraintName: 'fk_todo_platform_id',
            },
        },
        createdByUser: {
            type: 'many-to-one',
            target: 'user',
            cascade: true,
            onDelete: 'CASCADE',
        },
        project: {
            type: 'many-to-one',
            target: 'project',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'projectId',
                foreignKeyConstraintName: 'fk_todo_project_id',
            },
        },
        flow: {
            type: 'many-to-one',
            target: 'flow',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'flowId',
                foreignKeyConstraintName: 'fk_todo_flow_id',
            },
        },
        run: {
            type: 'many-to-one',
            target: 'flow_run',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'runId',
                foreignKeyConstraintName: 'fk_todo_run_id',
            },
        },
        assignee: {
            type: 'many-to-one',
            target: 'user',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'assigneeId',
                foreignKeyConstraintName: 'fk_todo_assignee_id',
            },
        },
    },
});
