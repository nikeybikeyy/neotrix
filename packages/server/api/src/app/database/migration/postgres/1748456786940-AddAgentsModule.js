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
exports.AddAgentsModule1748456786940 = void 0;
var AddAgentsModule1748456786940 = /** @class */ (function () {
    function AddAgentsModule1748456786940() {
        this.name = 'AddAgentsModule1748456786940';
    }
    AddAgentsModule1748456786940.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"agent\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"profilePictureUrl\" character varying NOT NULL,\n                \"displayName\" character varying NOT NULL,\n                \"description\" character varying NOT NULL,\n                \"testPrompt\" character varying NOT NULL,\n                \"systemPrompt\" character varying NOT NULL,\n                \"projectId\" character varying NOT NULL,\n                \"maxSteps\" integer NOT NULL,\n                \"platformId\" character varying NOT NULL,\n                CONSTRAINT \"PK_1000e989398c5d4ed585cf9a46f\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"todo\"\n            ADD \"agentId\" character varying(21)\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"todo\" DROP CONSTRAINT \"fk_todo_flow_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"todo\"\n            ALTER COLUMN \"flowId\" DROP NOT NULL\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"todo\"\n            ADD CONSTRAINT \"FK_e536f48cd7c23bce4e3958de2d6\" FOREIGN KEY (\"agentId\") REFERENCES \"agent\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"todo\"\n            ADD CONSTRAINT \"fk_todo_flow_id\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"agent\"\n            ADD CONSTRAINT \"FK_7103e2d16e62e3e3dc335307175\" FOREIGN KEY (\"projectId\") REFERENCES \"project\"(\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"agent\"\n            ADD CONSTRAINT \"FK_bb2611fd1fdb5469f50c00eaf31\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\"(\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n        ")];
                    case 8:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AddAgentsModule1748456786940.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"agent\" DROP CONSTRAINT \"FK_bb2611fd1fdb5469f50c00eaf31\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"agent\" DROP CONSTRAINT \"FK_7103e2d16e62e3e3dc335307175\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"todo\" DROP CONSTRAINT \"fk_todo_flow_id\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"todo\" DROP CONSTRAINT \"FK_e536f48cd7c23bce4e3958de2d6\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"todo\"\n            ALTER COLUMN \"flowId\"\n            SET NOT NULL\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"todo\"\n            ADD CONSTRAINT \"fk_todo_flow_id\" FOREIGN KEY (\"flowId\") REFERENCES \"flow\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 6:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"todo\" DROP COLUMN \"agentId\"\n        ")];
                    case 7:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"agent\"\n        ")];
                    case 8:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddAgentsModule1748456786940;
}());
exports.AddAgentsModule1748456786940 = AddAgentsModule1748456786940;
