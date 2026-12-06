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
exports.PlatformAnalyticsReportEntity = void 0;
var typeorm_1 = require("typeorm");
var database_common_1 = require("../database/database-common");
exports.PlatformAnalyticsReportEntity = new typeorm_1.EntitySchema({
    name: 'platform_analytics_report',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { estimatedTimeSavedPerStep: {
            type: Number,
            nullable: true,
        }, platformId: {
            type: String,
        }, outdated: {
            type: Boolean,
        }, totalFlows: {
            type: Number,
        }, activeFlows: {
            type: Number,
        }, totalUsers: {
            type: Number,
        }, activeUsers: {
            type: Number,
        }, totalProjects: {
            type: Number,
        }, activeFlowsWithAI: {
            type: Number,
        }, totalFlowRuns: {
            type: Number,
        }, topPieces: {
            type: 'jsonb',
            nullable: false,
        }, topProjects: {
            type: 'jsonb',
            nullable: false,
        }, runsUsage: {
            type: 'jsonb',
            nullable: false,
        }, flowsDetails: {
            type: 'jsonb',
            nullable: false,
        } }),
    relations: {
        platform: {
            target: 'platform',
            type: 'one-to-one',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'platformId',
                referencedColumnName: 'id',
                foreignKeyConstraintName: 'fk_platform_analytics_report_platform_id',
            },
        },
    },
});
