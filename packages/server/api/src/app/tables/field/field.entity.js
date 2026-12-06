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
exports.FieldEntity = void 0;
var shared_1 = require("@neotrix/shared");
var typeorm_1 = require("typeorm");
var database_common_1 = require("../../database/database-common");
exports.FieldEntity = new typeorm_1.EntitySchema({
    name: 'field',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { name: {
            type: String,
        }, type: {
            type: String,
            enum: shared_1.FieldType,
        }, tableId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: false }), projectId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: false }), externalId: {
            type: String,
            nullable: false,
        }, data: {
            type: 'jsonb',
            nullable: true,
        } }),
    indices: [
        {
            name: 'idx_field_project_id_table_id_name',
            columns: ['projectId', 'tableId', 'name'],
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
                foreignKeyConstraintName: 'fk_field_table_id',
            },
        },
        project: {
            type: 'many-to-one',
            target: 'project',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'projectId',
                foreignKeyConstraintName: 'fk_field_project_id',
            },
        },
        cells: {
            type: 'one-to-many',
            target: 'cell',
            inverseSide: 'field',
        },
    },
});
