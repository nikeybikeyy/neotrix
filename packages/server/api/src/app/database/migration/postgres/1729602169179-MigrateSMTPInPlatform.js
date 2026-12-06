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
exports.MigrateSMTPInPlatform1729602169179 = void 0;
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var MigrateSMTPInPlatform1729602169179 = /** @class */ (function () {
    function MigrateSMTPInPlatform1729602169179() {
        this.name = 'MigrateSMTPInPlatform1729602169179';
    }
    MigrateSMTPInPlatform1729602169179.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info({
                            name: this.name,
                        }, 'up');
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\"\n            ADD \"smtp\" jsonb\n        ")
                            // Data migration
                        ];
                    case 1:
                        _a.sent();
                        // Data migration
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"platform\"\n            SET \"smtp\" = jsonb_build_object(\n                'user', \"smtpUser\",\n                'senderEmail', \"smtpSenderEmail\",\n                'senderName', '',\n                'password', \"smtpPassword\",\n                'host', \"smtpHost\",\n                'port', \"smtpPort\"\n            )\n        ")];
                    case 2:
                        // Data migration
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\" DROP COLUMN \"smtpHost\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\" DROP COLUMN \"smtpPort\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\" DROP COLUMN \"smtpUser\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\" DROP COLUMN \"smtpPassword\"\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\" DROP COLUMN \"smtpSenderEmail\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\" DROP COLUMN \"smtpUseSSL\"\n        ")];
                    case 8:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\" DROP COLUMN \"privacyPolicyUrl\"\n        ")];
                    case 9:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\" DROP COLUMN \"termsOfServiceUrl\"\n        ")];
                    case 10:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    MigrateSMTPInPlatform1729602169179.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info({
                            name: this.name,
                        }, 'down');
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\"\n            ADD \"termsOfServiceUrl\" character varying\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\"\n            ADD \"privacyPolicyUrl\" character varying\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\"\n            ADD \"smtpUseSSL\" boolean\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\"\n            ADD \"smtpSenderEmail\" character varying\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\"\n            ADD \"smtpPassword\" character varying\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\"\n            ADD \"smtpUser\" character varying\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\"\n            ADD \"smtpPort\" integer\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\"\n            ADD \"smtpHost\" character varying\n        ")
                            // Data migration
                        ];
                    case 8:
                        _a.sent();
                        // Data migration
                        return [4 /*yield*/, queryRunner.query("\n            UPDATE \"platform\"\n            SET \"smtpUser\" = \"smtp\"->>'user',\n                \"smtpSenderEmail\" = \"smtp\"->>'senderEmail',\n                \"smtpPassword\" = \"smtp\"->>'password',\n                \"smtpHost\" = \"smtp\"->>'host',\n                \"smtpPort\" = (\"smtp\"->>'port')::integer\n        ")];
                    case 9:
                        // Data migration
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"platform\" DROP COLUMN \"smtp\"\n        ")];
                    case 10:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return MigrateSMTPInPlatform1729602169179;
}());
exports.MigrateSMTPInPlatform1729602169179 = MigrateSMTPInPlatform1729602169179;
