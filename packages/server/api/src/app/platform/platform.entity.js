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
exports.PlatformEntity = void 0;
var shared_1 = require("@neotrix/shared");
var typeorm_1 = require("typeorm");
var database_common_1 = require("../database/database-common");
exports.PlatformEntity = new typeorm_1.EntitySchema({
    name: 'platform',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { ownerId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: false }), name: {
            type: String,
            nullable: false,
        }, primaryColor: {
            type: String,
            nullable: false,
        }, logoIconUrl: {
            type: String,
            nullable: false,
        }, fullLogoUrl: {
            type: String,
            nullable: false,
        }, favIconUrl: {
            type: String,
            nullable: false,
        }, cloudAuthEnabled: {
            type: Boolean,
            nullable: false,
            default: true,
        }, filteredPieceNames: {
            type: String,
            array: true,
            nullable: false,
        }, filteredPieceBehavior: {
            type: String,
            enum: shared_1.FilteredPieceBehavior,
            nullable: false,
        }, allowedAuthDomains: {
            type: String,
            array: true,
        }, enforceAllowedAuthDomains: {
            type: Boolean,
            nullable: false,
        }, emailAuthEnabled: {
            type: Boolean,
            nullable: false,
        }, federatedAuthProviders: {
            type: 'jsonb',
        }, pinnedPieces: {
            type: String,
            array: true,
            nullable: false,
        } }),
    indices: [],
    relations: {
        owner: {
            type: 'one-to-one',
            target: 'user',
            onDelete: 'RESTRICT',
            onUpdate: 'RESTRICT',
            joinColumn: {
                name: 'ownerId',
                referencedColumnName: 'id',
                foreignKeyConstraintName: 'fk_platform_user',
            },
        },
    },
});
