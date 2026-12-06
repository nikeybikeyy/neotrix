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
exports.UserIdentityEntity = void 0;
var typeorm_1 = require("typeorm");
var database_common_1 = require("../../database/database-common");
exports.UserIdentityEntity = new typeorm_1.EntitySchema({
    name: 'user_identity',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { email: {
            type: String,
            nullable: false,
            unique: true,
        }, password: {
            type: String,
        }, trackEvents: {
            type: Boolean,
            nullable: true,
        }, newsLetter: {
            type: Boolean,
            nullable: true,
        }, verified: {
            type: Boolean,
            nullable: false,
            default: false,
        }, firstName: {
            type: String,
            nullable: false,
        }, lastName: {
            type: String,
            nullable: false,
        }, tokenVersion: {
            type: String,
            nullable: true,
        }, provider: {
            type: String,
            nullable: false,
        } }),
    indices: [
        {
            name: 'idx_user_identity_email',
            columns: ['email'],
            unique: true,
        },
    ],
});
