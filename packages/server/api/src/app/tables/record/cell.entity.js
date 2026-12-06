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
exports.CellEntity = void 0;
var typeorm_1 = require("typeorm");
var database_common_1 = require("../../database/database-common");
exports.CellEntity = new typeorm_1.EntitySchema({
    name: 'cell',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { recordId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: false }), fieldId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: false }), projectId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: false }), value: {
            type: 'varchar',
        } }),
    indices: [
        {
            name: 'idx_cell_project_id_field_id_record_id_unique',
            columns: ['projectId', 'fieldId', 'recordId'],
            unique: true,
        },
    ],
    relations: {
        record: {
            type: 'many-to-one',
            target: 'record',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'recordId',
                foreignKeyConstraintName: 'fk_cell_record_id',
            },
        },
        field: {
            type: 'many-to-one',
            target: 'field',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'fieldId',
                foreignKeyConstraintName: 'fk_cell_field_id',
            },
        },
        project: {
            type: 'many-to-one',
            target: 'project',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'projectId',
                foreignKeyConstraintName: 'fk_cell_project_id',
            },
        },
    },
});
