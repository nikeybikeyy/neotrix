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
exports.FlagEntity = void 0;
var typeorm_1 = require("typeorm");
var database_common_1 = require("../database/database-common");
exports.FlagEntity = new typeorm_1.EntitySchema({
    name: 'flag',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { value: {
            type: 'jsonb',
        } }),
    indices: [],
    relations: {},
});
