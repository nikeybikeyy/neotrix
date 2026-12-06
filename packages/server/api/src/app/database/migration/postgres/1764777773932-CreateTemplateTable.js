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
exports.CreateTemplateTable1764777773932 = void 0;
var shared_1 = require("@neotrix/shared");
var typebox_1 = require("@sinclair/typebox");
var system_1 = require("../../../helper/system/system");
var cloudPlatformId = 'NgixMLyPUxy1ZgCcxw5cM';
var logger = system_1.system.globalLogger();
var TemplateCategory;
(function (TemplateCategory) {
    TemplateCategory["ANALYTICS"] = "ANALYTICS";
    TemplateCategory["COMMUNICATION"] = "COMMUNICATION";
    TemplateCategory["CONTENT"] = "CONTENT";
    TemplateCategory["CUSTOMER_SUPPORT"] = "CUSTOMER_SUPPORT";
    TemplateCategory["DEVELOPMENT"] = "DEVELOPMENT";
    TemplateCategory["E_COMMERCE"] = "E_COMMERCE";
    TemplateCategory["FINANCE"] = "FINANCE";
    TemplateCategory["HR"] = "HR";
    TemplateCategory["IT_OPERATIONS"] = "IT_OPERATIONS";
    TemplateCategory["MARKETING"] = "MARKETING";
    TemplateCategory["PRODUCTIVITY"] = "PRODUCTIVITY";
    TemplateCategory["SALES"] = "SALES";
})(TemplateCategory || (TemplateCategory = {}));
var ColorHex = typebox_1.Type.String({
    pattern: '^#[0-9A-Fa-f]{6}$',
});
var TemplateTag = typebox_1.Type.Object({
    title: typebox_1.Type.String(),
    color: ColorHex,
    icon: typebox_1.Type.Optional(typebox_1.Type.String()),
});
var TemplateType;
(function (TemplateType) {
    TemplateType["OFFICIAL"] = "OFFICIAL";
    TemplateType["SHARED"] = "SHARED";
    TemplateType["CUSTOM"] = "CUSTOM";
})(TemplateType || (TemplateType = {}));
var FlowVersionTemplate = typebox_1.Type.Omit(shared_1.FlowVersion, ['id', 'created', 'updated', 'flowId', 'state', 'updatedBy', 'agentIds', 'connectionIds', 'backupFiles']);
var CreateTemplateTable1764777773932 = /** @class */ (function () {
    function CreateTemplateTable1764777773932() {
        this.name = 'CreateTemplateTable1764777773932';
    }
    CreateTemplateTable1764777773932.prototype.up = function (queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            var isTableExists, flowTemplates, templateValues, _i, flowTemplates_1, flowTemplate, id, name_1, summary, description, flows, tags, blogUrl, metadata, usageCount, author, categories, pieces, type, platformId, valuesPlaceholders, flattenedValues;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        logger.info('Running migration CreateTemplateTable1764777773932');
                        return [4 /*yield*/, queryRunner.query("\n            CREATE TABLE \"template\" (\n                \"id\" character varying(21) NOT NULL,\n                \"created\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"updated\" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),\n                \"platformId\" character varying,\n                \"type\" character varying NOT NULL,\n                \"name\" character varying NOT NULL,\n                \"summary\" character varying NOT NULL,\n                \"description\" character varying NOT NULL,\n                \"flows\" jsonb NOT NULL,\n                \"tags\" jsonb NOT NULL,\n                \"blogUrl\" character varying,\n                \"metadata\" jsonb,\n                \"usageCount\" integer NOT NULL,\n                \"author\" character varying NOT NULL,\n                \"categories\" character varying array NOT NULL,\n                \"pieces\" character varying array NOT NULL,\n                CONSTRAINT \"PK_fbae2ac36bd9b5e1e793b957b7f\" PRIMARY KEY (\"id\")\n            )\n        ")];
                    case 1:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_template_pieces\" ON \"template\" (\"pieces\")\n        ")];
                    case 2:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            CREATE INDEX \"idx_template_categories\" ON \"template\" (\"categories\")\n        ")];
                    case 3:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.query("\n            ALTER TABLE \"template\"\n            ADD CONSTRAINT \"fk_template_platform_id\" FOREIGN KEY (\"platformId\") REFERENCES \"platform\"(\"id\") ON DELETE CASCADE ON UPDATE NO ACTION\n        ")];
                    case 4:
                        _a.sent();
                        return [4 /*yield*/, queryRunner.hasTable('flow_template')];
                    case 5:
                        isTableExists = _a.sent();
                        if (!isTableExists) {
                            logger.info('flow_template table does not exist, skipping migration');
                            return [2 /*return*/];
                        }
                        return [4 /*yield*/, queryRunner.query("\n            SELECT * FROM \"flow_template\"\n        ")];
                    case 6:
                        flowTemplates = _a.sent();
                        if (flowTemplates.length === 0) {
                            logger.info('No flow templates to migrate');
                            return [2 /*return*/];
                        }
                        templateValues = [];
                        for (_i = 0, flowTemplates_1 = flowTemplates; _i < flowTemplates_1.length; _i++) {
                            flowTemplate = flowTemplates_1[_i];
                            id = (0, shared_1.ntId)();
                            name_1 = flowTemplate.name;
                            summary = flowTemplate.description || '';
                            description = flowTemplate.description || '';
                            flows = [flowTemplate.template];
                            tags = flowTemplate.tags.map(function (tag) { return ({
                                title: tag,
                                color: '#e4fded',
                                icon: undefined,
                            }); });
                            blogUrl = flowTemplate.blogUrl;
                            metadata = flowTemplate.metadata;
                            usageCount = 0;
                            author = flowTemplate.platformId === cloudPlatformId ? 'NeoTrix Team' : 'Platform Admin';
                            categories = [];
                            pieces = flowTemplate.pieces;
                            type = flowTemplate.platformId === cloudPlatformId ? TemplateType.OFFICIAL : (0, shared_1.isNil)(flowTemplate.projectId) ? TemplateType.CUSTOM : TemplateType.SHARED;
                            platformId = flowTemplate.platformId;
                            templateValues.push([
                                id,
                                name_1,
                                summary,
                                description,
                                JSON.stringify(flows),
                                JSON.stringify(tags),
                                blogUrl,
                                metadata ? JSON.stringify(metadata) : null,
                                usageCount,
                                author,
                                categories,
                                pieces,
                                type,
                                platformId,
                            ]);
                        }
                        valuesPlaceholders = templateValues.map(function (_, index) {
                            var offset = index * 14;
                            return "($".concat(offset + 1, ", $").concat(offset + 2, ", $").concat(offset + 3, ", $").concat(offset + 4, ", $").concat(offset + 5, ", $").concat(offset + 6, ", $").concat(offset + 7, ", $").concat(offset + 8, ", $").concat(offset + 9, ", $").concat(offset + 10, ", $").concat(offset + 11, ", $").concat(offset + 12, ", $").concat(offset + 13, ", $").concat(offset + 14, ")");
                        }).join(', ');
                        flattenedValues = templateValues.flat();
                        return [4 /*yield*/, queryRunner.query("\n            INSERT INTO \"template\" (\"id\", \"name\", \"summary\", \"description\", \"flows\", \"tags\", \"blogUrl\", \"metadata\", \"usageCount\", \"author\", \"categories\", \"pieces\", \"type\", \"platformId\") \n            VALUES ".concat(valuesPlaceholders, "\n        "), flattenedValues)];
                    case 7:
                        _a.sent();
                        logger.info("Finished migration CreateTemplateTable1764777773932, migrated ".concat(flowTemplates.length, " flow templates"));
                        return [2 /*return*/];
                }
            });
        });
    };
    CreateTemplateTable1764777773932.prototype.down = function (_queryRunner) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/];
            });
        });
    };
    return CreateTemplateTable1764777773932;
}());
exports.CreateTemplateTable1764777773932 = CreateTemplateTable1764777773932;
