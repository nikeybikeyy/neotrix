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
exports.FileEntity = void 0;
var shared_1 = require("@neotrix/shared");
var typeorm_1 = require("typeorm");
var database_common_1 = require("../database/database-common");
exports.FileEntity = new typeorm_1.EntitySchema({
    name: 'file',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { projectId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: true }), platformId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: true }), data: {
            type: 'bytea',
            nullable: true,
        }, location: {
            type: String,
            nullable: false,
        }, fileName: {
            type: String,
            nullable: true,
        }, size: {
            type: Number,
            nullable: true,
        }, metadata: {
            type: 'jsonb',
            nullable: true,
        }, s3Key: {
            type: String,
            nullable: true,
        }, type: {
            type: String,
            default: shared_1.FileType.UNKNOWN,
            nullable: false,
        }, compression: {
            type: String,
            default: shared_1.FileCompression.NONE,
            nullable: false,
        } }),
    indices: [
        {
            name: 'idx_file_project_id',
            columns: ['projectId'],
        },
        {
            name: 'idx_file_type_created_desc',
            columns: ['type', 'created'],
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
                foreignKeyConstraintName: 'fk_file_project_id',
            },
        },
    },
});
