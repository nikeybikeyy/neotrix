"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.appEventRoutingService = void 0;
var shared_1 = require("@neotrix/shared");
var repo_factory_1 = require("../../core/db/repo-factory");
var app_event_routing_entity_1 = require("./app-event-routing.entity");
var appEventRoutingRepo = (0, repo_factory_1.repoFactory)(app_event_routing_entity_1.AppEventRoutingEntity);
exports.appEventRoutingService = {
    listListeners: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var appName = _b.appName, event = _b.event, identifierValue = _b.identifierValue;
            return __generator(this, function (_c) {
                return [2 /*return*/, appEventRoutingRepo().findBy({ appName: appName, event: event, identifierValue: identifierValue })];
            });
        });
    },
    createListeners: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var upsertCommands;
            var appName = _b.appName, events = _b.events, identifierValue = _b.identifierValue, flowId = _b.flowId, projectId = _b.projectId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        upsertCommands = [];
                        events.forEach(function (event) {
                            var upsert = appEventRoutingRepo().upsert({
                                id: (0, shared_1.ntId)(),
                                appName: appName,
                                event: event,
                                identifierValue: identifierValue,
                                flowId: flowId,
                                projectId: projectId,
                            }, ['appName', 'event', 'identifierValue', 'projectId', 'flowId']);
                            upsertCommands.push(upsert);
                        });
                        return [4 /*yield*/, Promise.all(upsertCommands)];
                    case 1:
                        _c.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    deleteListeners: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var projectId = _b.projectId, flowId = _b.flowId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, appEventRoutingRepo().delete({
                            projectId: projectId,
                            flowId: flowId,
                        })];
                    case 1:
                        _c.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
};
