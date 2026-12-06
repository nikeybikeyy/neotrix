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
exports.TemplateEntity = void 0;
var typeorm_1 = require("typeorm");
var database_common_1 = require("../database/database-common");
exports.TemplateEntity = new typeorm_1.EntitySchema({
    name: 'template',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { name: {
            type: String,
        }, summary: {
            type: String,
            nullable: false,
        }, description: {
            type: String,
        }, type: {
            type: String,
        }, platformId: {
            type: String,
            nullable: true,
        }, status: {
            type: String,
            nullable: false,
        }, flows: {
            type: 'jsonb',
            nullable: false,
        }, tags: {
            type: 'jsonb',
            nullable: false,
        }, blogUrl: {
            type: String,
            nullable: true,
        }, metadata: {
            type: 'jsonb',
            nullable: true,
        }, usageCount: {
            type: Number,
            nullable: false,
        }, author: {
            type: String,
            nullable: false,
        }, categories: {
            type: String,
            array: true,
            nullable: false,
        }, pieces: {
            type: String,
            array: true,
        } }),
    indices: [
        {
            name: 'idx_template_pieces',
            columns: ['pieces'],
            unique: false,
        },
        {
            name: 'idx_template_categories',
            columns: ['categories'],
            unique: false,
        },
    ],
    relations: {
        platform: {
            type: 'many-to-one',
            target: 'platform',
            cascade: true,
            onDelete: 'CASCADE',
            nullable: true,
            joinColumn: {
                name: 'platformId',
                foreignKeyConstraintName: 'fk_template_platform_id',
            },
        },
    },
});
