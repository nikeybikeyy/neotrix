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
exports.AppEventRoutingEntity = void 0;
var typeorm_1 = require("typeorm");
var database_common_1 = require("../../database/database-common");
exports.AppEventRoutingEntity = new typeorm_1.EntitySchema({
    name: 'app_event_routing',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { appName: {
            type: String,
        }, projectId: database_common_1.NtIdSchema, flowId: database_common_1.NtIdSchema, identifierValue: {
            type: String,
        }, event: {
            type: String,
        } }),
    indices: [
        {
            name: 'idx_app_event_routing_flow_id',
            columns: ['flowId'],
            unique: false,
        },
        {
            name: 'idx_app_event_flow_id_project_id_appName_identifier_value_event',
            columns: ['appName', 'projectId', 'flowId', 'identifierValue', 'event'],
            unique: true,
        },
        {
            name: 'idx_app_event_appName_identifier_event',
            columns: ['appName', 'identifierValue', 'event'],
            unique: false,
        },
    ],
});
