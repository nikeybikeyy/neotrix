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
exports.PieceTagEntity = void 0;
var typeorm_1 = require("typeorm");
var database_common_1 = require("../../../database/database-common");
exports.PieceTagEntity = new typeorm_1.EntitySchema({
    name: 'piece_tag',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { platformId: {
            type: String,
        }, pieceName: {
            type: String,
        }, tagId: {
            type: String,
        } }),
    uniques: [
        {
            columns: ['tagId', 'pieceName'],
        },
    ],
    indices: [
        {
            name: 'tag_platformId',
            columns: ['platformId'],
        },
    ],
    relations: {
        tag: {
            target: 'tag',
            type: 'many-to-one',
            cascade: true,
            joinColumn: {
                name: 'tagId',
            },
        },
        platform: {
            target: 'platform',
            type: 'many-to-one',
            cascade: true,
            joinColumn: {
                name: 'platformId',
            },
        },
    },
});
