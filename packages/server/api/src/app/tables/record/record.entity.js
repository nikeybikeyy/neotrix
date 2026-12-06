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
exports.RecordEntity = void 0;
var typeorm_1 = require("typeorm");
var database_common_1 = require("../../database/database-common");
exports.RecordEntity = new typeorm_1.EntitySchema({
    name: 'record',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { tableId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: false }), projectId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: false }) }),
    indices: [
        {
            name: 'idx_record_project_id_table_id',
            columns: ['projectId', 'tableId'],
        },
        {
            name: 'idx_record_table_id_project_id_record_id',
            columns: ['tableId', 'projectId', 'id'],
        },
    ],
    relations: {
        table: {
            type: 'many-to-one',
            target: 'table',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'tableId',
                foreignKeyConstraintName: 'fk_record_table_id',
            },
        },
        project: {
            type: 'many-to-one',
            target: 'project',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'projectId',
                foreignKeyConstraintName: 'fk_record_project_id',
            },
        },
        cells: {
            type: 'one-to-many',
            target: 'cell',
            inverseSide: 'record',
        },
    },
});
