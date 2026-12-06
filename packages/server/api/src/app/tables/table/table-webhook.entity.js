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
exports.TableWebhookEntity = void 0;
var typeorm_1 = require("typeorm");
var database_common_1 = require("../../database/database-common");
exports.TableWebhookEntity = new typeorm_1.EntitySchema({
    name: 'table_webhook',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { projectId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: false }), tableId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: false }), events: {
            type: String,
            array: true,
        }, flowId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: false }) }),
    relations: {
        project: {
            type: 'many-to-one',
            target: 'project',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'projectId',
                foreignKeyConstraintName: 'fk_table_webhook_project_id',
            },
        },
        table: {
            type: 'many-to-one',
            target: 'table',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'tableId',
                foreignKeyConstraintName: 'fk_table_webhook_table_id',
            },
        },
        flow: {
            type: 'many-to-one',
            target: 'flow',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'flowId',
                foreignKeyConstraintName: 'fk_table_webhook_flow_id',
            },
        },
    },
});
