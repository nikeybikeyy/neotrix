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
exports.AddPieceTags1712107871405 = void 0;
var AddPieceTags1712107871405 = /** @class */ (function () {
    function AddPieceTags1712107871405() {
        this.name = 'AddPieceTags1712107871405';
    }
    AddPieceTags1712107871405.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"tag\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"platformId\" character varying NOT NULL,\n                \"name\" character varying NOT NULL,\n                CONSTRAINT \"UQ_0aaf8e30187e0b89ebc9c4764ba\" UNIQUE (\"platformId\", \"name\"),\n                CONSTRAINT \"PK_8e4052373c579afc1471f526760\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"piece_tag\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"platformId\" character varying NOT NULL,\n                \"pieceName\" character varying NOT NULL,\n                \"tagId\" character varying NOT NULL,\n                CONSTRAINT \"UQ_84a810ed305b758e07fa57f604a\" UNIQUE (\"tagId\", \"pieceName\"),\n                CONSTRAINT \"PK_f06201adf8d82249e8f2f390426\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"tag_platformId\" ON \"piece_tag\" (\"platformId\")\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"tag\"\n            ADD CONSTRAINT \"FK_9dec09e187398715b7f1e32a6cb\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\"(\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"piece_tag\"\n            ADD CONSTRAINT \"FK_6ee5c7cca2b33700e400ea2703e\" FOREIGN KEY (\"tagId\") REFERENCES \"tag\"(\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"piece_tag\"\n            ADD CONSTRAINT \"FK_5f483919deb37416ff32594918a\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\"(\"id\") ON DELETE NO ACTION ON UPDATE NO ACTION\n        ")];
                    case 6:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    AddPieceTags1712107871405.prototype.down = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"piece_tag\" DROP CONSTRAINT \"FK_5f483919deb37416ff32594918a\"\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"piece_tag\" DROP CONSTRAINT \"FK_6ee5c7cca2b33700e400ea2703e\"\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"tag\" DROP CONSTRAINT \"FK_9dec09e187398715b7f1e32a6cb\"\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP INDEX \"tag_platformId\"\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"piece_tag\"\n        ")];
                    case 5:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            DROP TABLE \"tag\"\n        ")];
                    case 6:
                        _a.sent();
                        return [2 /*return*/];
                }
            });
        });
    };
    return AddPieceTags1712107871405;
}());
exports.AddPieceTags1712107871405 = AddPieceTags1712107871405;
