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
exports.TableEntity = void 0;
var typeorm_1 = require("typeorm");
var database_common_1 = require("../../database/database-common");
exports.TableEntity = new typeorm_1.EntitySchema({
    name: 'table',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { name: {
            type: String,
        }, externalId: {
            type: String,
        }, trigger: {
            type: String,
            nullable: true,
        }, status: {
            type: String,
            nullable: true,
        }, projectId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: false }) }),
    indices: [
        {
            name: 'idx_table_project_id_name',
            columns: ['projectId', 'name'],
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
                foreignKeyConstraintName: 'fk_table_project_id',
            },
        },
        fields: {
            type: 'one-to-many',
            target: 'field',
            inverseSide: 'table',
        },
        records: {
            type: 'one-to-many',
            target: 'record',
            inverseSide: 'table',
        },
        tableWebhooks: {
            type: 'one-to-many',
            target: 'table_webhook',
            inverseSide: 'table',
        },
    },
});
