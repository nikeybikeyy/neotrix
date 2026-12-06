"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.systemJobHandlers = void 0;
var shared_1 = require("@neotrix/shared");
var jobHandlers = new Map();
exports.systemJobHandlers = {
    registerJobHandler: function (name, handler) {
        jobHandlers.set(name, handler);
    },
    getJobHandler: function (name) {
        var jobHandler = jobHandlers.get(name);
        if ((0, shared_1.isNil)(jobHandler)) {
            throw new Error("No handler for job ".concat(name));
        }
        return jobHandler;
    },
};
