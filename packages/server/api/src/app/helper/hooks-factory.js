"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.hooksFactory = void 0;
var shared_1 = require("@neotrix/shared");
exports.hooksFactory = {
    create: function (defaultHooks) {
        var hooksCreator;
        return {
            set: function (newHooksCreator) {
                hooksCreator = newHooksCreator;
            },
            get: function (log) {
                if ((0, shared_1.isNil)(hooksCreator)) {
                    return defaultHooks(log);
                }
                return hooksCreator(log);
            },
        };
    },
};
