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
exports.TriggerSourceEntity = void 0;
var typeorm_1 = require("typeorm");
var database_common_1 = require("../../database/database-common");
exports.TriggerSourceEntity = new typeorm_1.EntitySchema({
    name: 'trigger_source',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { deleted: {
            type: 'timestamp with time zone',
            deleteDate: true,
            nullable: true,
        }, flowId: {
            type: String,
            nullable: false,
        }, flowVersionId: {
            type: String,
            nullable: false,
        }, triggerName: {
            type: String,
            nullable: false,
        }, projectId: {
            type: String,
            nullable: false,
        }, type: {
            type: String,
            nullable: false,
        }, schedule: {
            type: 'jsonb',
            nullable: true,
        }, pieceName: {
            type: String,
            nullable: false,
        }, pieceVersion: {
            type: String,
            nullable: false,
        }, simulate: {
            type: Boolean,
            nullable: false,
        } }),
    indices: [
        {
            columns: ['projectId', 'flowId', 'simulate'],
            name: 'idx_trigger_project_id_flow_id_simulate',
            where: 'deleted IS NULL',
            unique: true,
        },
        {
            columns: ['flowId', 'simulate'],
            name: 'idx_trigger_flow_id_simulate',
            where: 'deleted IS NULL',
            unique: true,
        },
        {
            columns: ['flowId'],
            name: 'idx_trigger_flow_id',
            unique: false,
        },
        {
            columns: ['projectId'],
            name: 'idx_trigger_project_id',
            unique: false,
        },
    ],
    relations: {
        flow: {
            type: 'many-to-one',
            target: 'flow',
            inverseSide: 'triggers',
            cascade: true,
            onDelete: 'CASCADE',
        },
        project: {
            type: 'many-to-one',
            target: 'project',
            inverseSide: 'triggers',
            cascade: true,
            onDelete: 'CASCADE',
        },
    },
});
