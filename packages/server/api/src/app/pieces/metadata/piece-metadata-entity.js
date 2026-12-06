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
exports.PieceMetadataEntity = void 0;
var typeorm_1 = require("typeorm");
var database_common_1 = require("../../database/database-common");
exports.PieceMetadataEntity = new typeorm_1.EntitySchema({
    name: 'piece_metadata',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { name: {
            type: String,
            nullable: false,
        }, authors: {
            type: String,
            nullable: false,
            array: true,
        }, displayName: {
            type: String,
            nullable: false,
        }, logoUrl: {
            type: String,
            nullable: false,
        }, projectUsage: {
            type: Number,
            nullable: false,
            default: 0,
        }, description: {
            type: String,
            nullable: true,
        }, platformId: {
            type: String,
            nullable: true,
        }, version: {
            type: String,
            nullable: false,
            collation: database_common_1.COLLATION,
        }, minimumSupportedRelease: {
            type: String,
            nullable: false,
            collation: database_common_1.COLLATION,
        }, maximumSupportedRelease: {
            type: String,
            nullable: false,
            collation: database_common_1.COLLATION,
        }, auth: {
            type: 'json',
            nullable: true,
        }, actions: {
            type: 'json',
            nullable: false,
        }, triggers: {
            type: 'json',
            nullable: false,
        }, pieceType: {
            type: String,
            nullable: false,
        }, categories: {
            type: String,
            nullable: true,
            array: true,
        }, packageType: {
            type: String,
            nullable: false,
        }, archiveId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: true }), i18n: {
            type: 'json',
            nullable: true,
        } }),
    indices: [
        {
            name: 'idx_piece_metadata_name_platform_id_version',
            columns: ['name', 'version', 'platformId'],
            unique: true,
        },
    ],
    relations: {
        archiveId: {
            type: 'one-to-one',
            target: 'file',
            onDelete: 'RESTRICT',
            onUpdate: 'RESTRICT',
            joinColumn: {
                name: 'archiveId',
                referencedColumnName: 'id',
                foreignKeyConstraintName: 'fk_piece_metadata_file',
            },
        },
    },
});
