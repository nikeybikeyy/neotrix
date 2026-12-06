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
exports.RenameTodoPostiveVariantName1745272231418 = void 0;
var OLD_STATUS_VARIANT = 'Postive (Green)';
var NEW_STATUS_VARIANT = 'Positive (Green)';
var RenameTodoPostiveVariantName1745272231418 = /** @class */ (function () {
    function RenameTodoPostiveVariantName1745272231418() {
        this.name = 'RenameTodoPostiveVariantName1745272231418';
    }
    RenameTodoPostiveVariantName1745272231418.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var allTodos, _i, allTodos_1, todo, status_1, statusOptions, _a, statusOptions_1, statusOption;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, queryRunner.query('SELECT * FROM todo')];
                    case 1:
                        allTodos = _b.sent();
                        _i = 0, allTodos_1 = allTodos;
                        _b.label = 2;
                    case 2:
                        if (!(_i < allTodos_1.length)) return [3 /*break*/, 5];
                        todo = allTodos_1[_i];
                        status_1 = todo.status;
                        if (status_1.variant === OLD_STATUS_VARIANT) {
                            status_1.variant = NEW_STATUS_VARIANT;
                        }
                        statusOptions = todo.statusOptions;
                        for (_a = 0, statusOptions_1 = statusOptions; _a < statusOptions_1.length; _a++) {
                            statusOption = statusOptions_1[_a];
                            if (statusOption.variant === OLD_STATUS_VARIANT) {
                                statusOption.variant = NEW_STATUS_VARIANT;
                            }
                        }
                        return [4 /*yield*/, queryRunner.query('UPDATE todo SET status = $1, "statusOptions" = $2 WHERE id = $3', [JSON.stringify(status_1), JSON.stringify(statusOptions), todo.id])];
                    case 3:
                        _b.sent();
                        _b.label = 4;
                    case 4:
                        _i++;
                        return [3 /*break*/, 2];
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    RenameTodoPostiveVariantName1745272231418.prototype.down = function (_queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/];
            });
        });
    };
    return RenameTodoPostiveVariantName1745272231418;
}());
exports.RenameTodoPostiveVariantName1745272231418 = RenameTodoPostiveVariantName1745272231418;
