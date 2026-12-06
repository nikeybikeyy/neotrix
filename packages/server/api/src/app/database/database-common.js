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
exports.BaseColumnSchemaPart = exports.NtIdSchema = exports.ntIdSchema = exports.COLLATION = void 0;
exports.isNotOneOfTheseEditions = isNotOneOfTheseEditions;
var server_shared_1 = require("@neotrix/server-shared");
var system_1 = require("../helper/system/system");
var databaseType = system_1.system.get(server_shared_1.AppSystemProp.DB_TYPE);
exports.COLLATION = databaseType === server_shared_1.DatabaseType.PGLITE ? undefined : 'en_natural';
exports.ntIdSchema = {
    type: String,
    length: 21,
};
// Alias for backward compatibility
exports.NtIdSchema = exports.ntIdSchema;
exports.BaseColumnSchemaPart = {
    id: __assign(__assign({}, exports.ntIdSchema), { primary: true }),
    created: {
        name: 'created',
        type: 'timestamp with time zone',
        createDate: true,
    },
    updated: {
        name: 'updated',
        type: 'timestamp with time zone',
        updateDate: true,
    },
};
function isNotOneOfTheseEditions(editions) {
    return !editions.includes(system_1.system.getEdition());
}
