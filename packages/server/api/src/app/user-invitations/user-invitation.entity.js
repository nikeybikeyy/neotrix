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
exports.UserInvitationEntity = void 0;
var typeorm_1 = require("typeorm");
var database_common_1 = require("../database/database-common");
exports.UserInvitationEntity = new typeorm_1.EntitySchema({
    name: 'user_invitation',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { platformId: {
            type: String,
            nullable: false,
        }, type: {
            type: String,
            nullable: false,
        }, platformRole: {
            type: String,
            nullable: true,
        }, email: {
            type: String,
        }, projectId: {
            type: String,
            nullable: true,
        }, status: {
            type: String,
            nullable: false,
        }, projectRoleId: {
            type: String,
            nullable: true,
        } }),
    indices: [
        {
            name: 'idx_user_invitation_email_platform_project',
            columns: ['email', 'platformId', 'projectId'],
            unique: true,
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
                foreignKeyConstraintName: 'fk_user_invitation_project_id',
            },
        },
        projectRole: {
            type: 'many-to-one',
            target: 'project_role',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'projectRoleId',
                referencedColumnName: 'id',
                foreignKeyConstraintName: 'fk_user_invitation_project_role_id',
            },
        },
    },
});
