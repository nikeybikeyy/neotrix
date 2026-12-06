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
exports.UserEntity = void 0;
var typeorm_1 = require("typeorm");
var database_common_1 = require("../database/database-common");
exports.UserEntity = new typeorm_1.EntitySchema({
    name: 'user',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { status: {
            type: String,
        }, platformRole: {
            type: String,
            nullable: false,
        }, identityId: {
            type: String,
            nullable: false,
        }, externalId: {
            type: String,
            nullable: true,
        }, platformId: {
            type: String,
            nullable: true,
        }, lastActiveDate: {
            type: 'timestamp with time zone',
            nullable: true,
        } }),
    indices: [
        {
            name: 'idx_user_platform_id_email',
            columns: ['platformId', 'identityId'],
            unique: true,
        },
        {
            name: 'idx_user_platform_id_external_id',
            columns: ['platformId', 'externalId'],
            unique: true,
        },
    ],
    relations: {
        projects: {
            type: 'one-to-many',
            target: 'project',
            inverseSide: 'owner',
        },
        identity: {
            type: 'many-to-one',
            target: 'user_identity',
            joinColumn: {
                name: 'identityId',
                referencedColumnName: 'id',
            },
        },
    },
});
