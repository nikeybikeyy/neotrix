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
exports.TodoActivityEntity = void 0;
var typeorm_1 = require("typeorm");
var database_common_1 = require("../../database/database-common");
exports.TodoActivityEntity = new typeorm_1.EntitySchema({
    name: 'todo_activity',
    columns: __assign(__assign({}, database_common_1.BaseColumnSchemaPart), { todoId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: false }), userId: __assign(__assign({}, database_common_1.ntIdSchema), { nullable: true }), content: {
            type: 'jsonb',
            nullable: false,
        } }),
    indices: [
        {
            name: 'idx_todo_activity_todo_id',
            columns: ['todoId'],
        },
        {
            name: 'idx_todo_activity_user_id',
            columns: ['userId'],
        },
    ],
    relations: {
        todo: {
            type: 'many-to-one',
            target: 'todo',
            cascade: true,
            onDelete: 'CASCADE',
            nullable: true,
            joinColumn: {
                name: 'todoId',
                foreignKeyConstraintName: 'fk_todo_activity_todo_id',
            },
        },
        user: {
            type: 'many-to-one',
            target: 'user',
            cascade: true,
            onDelete: 'CASCADE',
            joinColumn: {
                name: 'userId',
                foreignKeyConstraintName: 'fk_todo_activity_user_id',
            },
        },
    },
});
