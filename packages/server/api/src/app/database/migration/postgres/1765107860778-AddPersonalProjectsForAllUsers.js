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
exports.AddPersonalProjectsForAllUsers1765107860778 = void 0;
var shared_1 = require("@neotrix/shared");
var system_1 = require("../../../helper/system/system");
var ProjectType;
(function (ProjectType) {
    ProjectType["TEAM"] = "TEAM";
    ProjectType["PERSONAL"] = "PERSONAL";
})(ProjectType || (ProjectType = {}));
var ColorName;
(function (ColorName) {
    ColorName["RED"] = "RED";
    ColorName["BLUE"] = "BLUE";
    ColorName["YELLOW"] = "YELLOW";
    ColorName["PURPLE"] = "PURPLE";
    ColorName["GREEN"] = "GREEN";
    ColorName["PINK"] = "PINK";
    ColorName["VIOLET"] = "VIOLET";
    ColorName["ORANGE"] = "ORANGE";
    ColorName["DARK_GREEN"] = "DARK_GREEN";
    ColorName["CYAN"] = "CYAN";
})(ColorName || (ColorName = {}));
var COLORS = Object.values(ColorName);
var BATCH_SIZE = 1000;
var AddPersonalProjectsForAllUsers1765107860778 = /** @class */ (function () {
    function AddPersonalProjectsForAllUsers1765107860778() {
        this.name = 'AddPersonalProjectsForAllUsers1765107860778';
    }
    AddPersonalProjectsForAllUsers1765107860778.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var users, totalCreated, i, batch, values, params, paramIndex, _i, batch_1, user, randomColor, id, created, updated, ownerId, displayName, type, platformId, icon, releasesEnabled;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            SELECT DISTINCT u.id, u.\"platformId\", ui.\"firstName\"\n            FROM \"user\" u\n            LEFT JOIN \"user_identity\" ui ON u.\"identityId\" = ui.id\n            LEFT JOIN \"project\" p ON u.id = p.\"ownerId\" AND p.type = '".concat(ProjectType.PERSONAL, "'\n            WHERE p.id IS NULL\n        "))];
                    case 1:
                        users = _a.sent();
                        if (users.length === 0) {
                            system_1.system.globalLogger().info('AddPersonalProjectsForAllUsers1765107860778: No users need personal projects');
                            return [2 /*return*/];
                        }
                        totalCreated = 0;
                        i = 0;
                        _a.label = 2;
                    case 2:
                        if (!(i < users.length)) return [3 /*break*/, 5];
                        batch = users.slice(i, i + BATCH_SIZE);
                        values = [];
                        params = [];
                        paramIndex = 1;
                        for (_i = 0, batch_1 = batch; _i < batch_1.length; _i++) {
                            user = batch_1[_i];
                            randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
                            id = (0, shared_1.ntId)();
                            created = new Date().toISOString();
                            updated = new Date().toISOString();
                            ownerId = user.id;
                            displayName = "".concat(user.firstName, "'s Project");
                            type = ProjectType.PERSONAL;
                            platformId = user.platformId;
                            icon = JSON.stringify({ color: randomColor });
                            releasesEnabled = false;
                            values.push("($".concat(paramIndex, ", $").concat(paramIndex + 1, ", $").concat(paramIndex + 2, ", $").concat(paramIndex + 3, ", $").concat(paramIndex + 4, ", $").concat(paramIndex + 5, ", $").concat(paramIndex + 6, ", $").concat(paramIndex + 7, ", $").concat(paramIndex + 8, ")"));
                            params.push(id, created, updated, ownerId, displayName, type, platformId, icon, releasesEnabled);
                            paramIndex += 9;
                        }
                        if (!(values.length > 0)) return [3 /*break*/, 4];
                        return [4 /*yield*/, queryRunner.query("INSERT INTO \"project\" (\"id\", \"created\", \"updated\", \"ownerId\", \"displayName\", \"type\", \"platformId\", \"icon\", \"releasesEnabled\") \n                    VALUES ".concat(values.join(', ')), params)];
                    case 3:
                        _a.sent();
                        totalCreated += values.length;
                        system_1.system.globalLogger().info({
                            projectsCreated: totalCreated,
                            batchSize: values.length,
                            batchStart: i,
                        }, 'AddPersonalProjectsForAllUsers1765107860778 up BATCH');
                        _a.label = 4;
                    case 4:
                        i += BATCH_SIZE;
                        return [3 /*break*/, 2];
                    case 5:
                        system_1.system.globalLogger().info({
                            totalProjectsCreated: totalCreated,
                        }, 'AddPersonalProjectsForAllUsers1765107860778 up COMPLETED');
                        return [2 /*return*/];
                }
            });
        });
    };
    AddPersonalProjectsForAllUsers1765107860778.prototype.down = function (_queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/];
            });
        });
    };
    return AddPersonalProjectsForAllUsers1765107860778;
}());
exports.AddPersonalProjectsForAllUsers1765107860778 = AddPersonalProjectsForAllUsers1765107860778;
