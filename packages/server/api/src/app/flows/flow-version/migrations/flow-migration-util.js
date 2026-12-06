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
exports.flowMigrationUtil = void 0;
var shared_1 = require("@neotrix/shared");
exports.flowMigrationUtil = {
    pinPieceToVersion: function (flowVersion, pieceName, pieceVersion) {
        var newVersion = shared_1.flowStructureUtil.transferFlow(flowVersion, function (step) {
            if ((step.type === shared_1.FlowActionType.PIECE || step.type === shared_1.FlowTriggerType.PIECE) && step.settings.pieceName === pieceName) {
                return __assign(__assign({}, step), { settings: __assign(__assign({}, step.settings), { pieceVersion: pieceVersion }) });
            }
            return step;
        });
        return newVersion;
    },
};
