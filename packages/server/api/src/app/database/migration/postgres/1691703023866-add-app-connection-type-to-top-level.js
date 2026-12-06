"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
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
exports.AddAppConnectionTypeToTopLevel1691703023866 = void 0;
var crypto = __importStar(require("crypto"));
var server_shared_1 = require("@neotrix/server-shared");
var system_1 = require("../../../helper/system/system");
var log = system_1.system.globalLogger();
var algorithm = 'aes-256-cbc';
var AddAppConnectionTypeToTopLevel1691703023866 = /** @class */ (function () {
    function AddAppConnectionTypeToTopLevel1691703023866() {
        this.name = 'AddAppConnectionTypeToTopLevel1691703023866';
    }
    AddAppConnectionTypeToTopLevel1691703023866.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var connections, _i, connections_1, currentConnection, connectionValue, e_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info('AddAppConnectionTypeToTopLevel1691703023866 up');
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "app_connection" ADD "type" character varying')];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query('SELECT * FROM app_connection')];
                    case 2:
                        connections = _a.sent();
                        _i = 0, connections_1 = connections;
                        _a.label = 3;
                    case 3:
                        if (!(_i < connections_1.length)) return [3 /*break*/, 8];
                        currentConnection = connections_1[_i];
                        _a.label = 4;
                    case 4:
                        _a.trys.push([4, 6, , 7]);
                        connectionValue = decryptObject(currentConnection.value);
                        return [4 /*yield*/, queryRunner.query("UPDATE \"app_connection\" SET \"type\" = '".concat(connectionValue.type, "' WHERE id = '").concat(currentConnection.id, "'"))];
                    case 5:
                        _a.sent();
                        return [3 /*break*/, 7];
                    case 6:
                        e_1 = _a.sent();
                        log.error(e_1);
                        return [3 /*break*/, 7];
                    case 7:
                        _i++;
                        return [3 /*break*/, 3];
                    case 8: return [4 /*yield*/, queryRunner.query('ALTER TABLE "app_connection" ALTER COLUMN "type" SET NOT NULL')];
                    case 9:
                        _a.sent();
                        log.info('AddAppConnectionTypeToTopLevel1691703023866 finished');
                        return [2 /*return*/];
                }
            });
        });
    };
    AddAppConnectionTypeToTopLevel1691703023866.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        log.info('AddAppConnectionTypeToTopLevel1691703023866 down');
                        return [4 /*yield*/, queryRunner.query('ALTER TABLE "app_connection" DROP COLUMN "type"')];
                    case 1:
                        _a.sent();
                        log.info('AddAppConnectionTypeToTopLevel1691703023866 finished');
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddAppConnectionTypeToTopLevel1691703023866;
}());
exports.AddAppConnectionTypeToTopLevel1691703023866 = AddAppConnectionTypeToTopLevel1691703023866;
function decryptObject(encryptedObject) {
    var iv = Buffer.from(encryptedObject.iv, 'hex');
    var key = Buffer.from(system_1.system.getOrThrow(server_shared_1.AppSystemProp.ENCRYPTION_KEY), 'binary');
    var decipher = crypto.createDecipheriv(algorithm, key, iv);
    var decrypted = decipher.update(encryptedObject.data, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return JSON.parse(decrypted);
}
