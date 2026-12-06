"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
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
exports.Order = void 0;
var typeorm_1 = require("typeorm");
var pagination_utils_1 = require("./pagination-utils");
var Order;
(function (Order) {
    Order["ASC"] = "ASC";
    Order["DESC"] = "DESC";
})(Order || (exports.Order = Order = {}));
var PAGINATION_KEY = 'created';
var Paginator = /** @class */ (function () {
    function Paginator(entity) {
        this.entity = entity;
        this.afterCursor = null;
        this.beforeCursor = null;
        this.nextAfterCursor = null;
        this.nextBeforeCursor = null;
        this.limit = 100;
        this.order = Order.DESC;
        this.orderBy = PAGINATION_KEY;
        this.compositeOrderBy = null;
        this.alias = this.entity.options.name;
    }
    Paginator.prototype.setAlias = function (alias) {
        this.alias = alias;
    };
    Paginator.prototype.setAfterCursor = function (cursor) {
        this.afterCursor = cursor;
    };
    Paginator.prototype.setBeforeCursor = function (cursor) {
        this.beforeCursor = cursor;
    };
    Paginator.prototype.setLimit = function (limit) {
        this.limit = limit;
    };
    Paginator.prototype.setOrder = function (order) {
        this.order = order;
    };
    Paginator.prototype.setOrderBy = function (orderBy) {
        this.orderBy = orderBy;
    };
    Paginator.prototype.setCompositeOrderBy = function (orderByConfig) {
        this.compositeOrderBy = orderByConfig;
    };
    Paginator.prototype.paginate = function (builder) {
        return __awaiter(this, void 0, void 0, function () {
            var result, mergedData, hasMore;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.appendPagingQuery(builder).getRawAndEntities()];
                    case 1:
                        result = _a.sent();
                        mergedData = result.entities.map(function (entity, index) {
                            var rawRow = result.raw[index];
                            var additionalColumns = {};
                            for (var _i = 0, _a = Object.entries(rawRow); _i < _a.length; _i++) {
                                var _b = _a[_i], key = _b[0], value = _b[1];
                                if (!key.startsWith("".concat(_this.alias, "_"))) {
                                    additionalColumns[key] = value;
                                }
                            }
                            return __assign(__assign({}, entity), additionalColumns);
                        });
                        if (this.isUnlimited()) {
                            return [2 /*return*/, {
                                    data: mergedData,
                                    cursor: { beforeCursor: null, afterCursor: null },
                                }];
                        }
                        hasMore = mergedData.length > this.limit;
                        if (hasMore) {
                            mergedData.splice(mergedData.length - 1, 1);
                        }
                        if (mergedData.length === 0) {
                            return [2 /*return*/, this.toPagingResult(mergedData)];
                        }
                        if (!this.hasAfterCursor() && this.hasBeforeCursor()) {
                            mergedData.reverse();
                        }
                        if (this.hasBeforeCursor() || hasMore) {
                            this.nextAfterCursor = this.encode(mergedData[mergedData.length - 1]);
                        }
                        if (this.hasAfterCursor() || (hasMore && this.hasBeforeCursor())) {
                            this.nextBeforeCursor = this.encode(mergedData[0]);
                        }
                        return [2 /*return*/, this.toPagingResult(mergedData)];
                }
            });
        });
    };
    Paginator.prototype.getCursor = function () {
        return {
            afterCursor: this.nextAfterCursor,
            beforeCursor: this.nextBeforeCursor,
        };
    };
    Paginator.prototype.appendPagingQuery = function (builder) {
        var _this = this;
        var cursors = {};
        var clonedBuilder = new typeorm_1.SelectQueryBuilder(builder);
        if (!this.isUnlimited()) {
            if (this.hasAfterCursor()) {
                Object.assign(cursors, this.decode(this.afterCursor));
            }
            else if (this.hasBeforeCursor()) {
                Object.assign(cursors, this.decode(this.beforeCursor));
            }
            if (Object.keys(cursors).length > 0) {
                clonedBuilder.andWhere(new typeorm_1.Brackets(function (where) { return _this.buildCursorQuery(where, cursors); }));
            }
            clonedBuilder.take(this.limit + 1);
        }
        for (var _i = 0, _a = Object.entries(this.buildOrder()); _i < _a.length; _i++) {
            var _b = _a[_i], key = _b[0], value = _b[1];
            clonedBuilder.addOrderBy(key, value);
        }
        return clonedBuilder;
    };
    Paginator.prototype.buildCursorQuery = function (where, cursors) {
        if (this.compositeOrderBy) {
            this.buildCompositeCursorQuery(where, cursors);
            return;
        }
        var operator = this.getOperator();
        var queryString = "DATE_TRUNC('second', ".concat(this.alias, ".").concat(PAGINATION_KEY, ") ").concat(operator, " DATE_TRUNC('second', :").concat(PAGINATION_KEY, "::timestamp)");
        where.orWhere(queryString, cursors);
    };
    Paginator.prototype.buildCompositeCursorQuery = function (where, cursors) {
        var _this = this;
        where.andWhere(new typeorm_1.Brackets(function (qb) {
            var _loop_1 = function (i) {
                qb.orWhere(new typeorm_1.Brackets(function (subQb) {
                    var _a, _b;
                    for (var j = 0; j < i; j++) {
                        var config = _this.compositeOrderBy[j];
                        var paramKey = "cursor_eq_".concat(j, "_").concat(i);
                        subQb.andWhere("".concat(_this.alias, ".").concat(config.field, " = :").concat(paramKey), (_a = {},
                            _a[paramKey] = cursors[config.field],
                            _a));
                    }
                    var currentConfig = _this.compositeOrderBy[i];
                    var currentParamKey = "cursor_cmp_".concat(i);
                    var operator = _this.getOperatorForConfig(currentConfig);
                    subQb.andWhere("".concat(_this.alias, ".").concat(currentConfig.field, " ").concat(operator, " :").concat(currentParamKey), (_b = {},
                        _b[currentParamKey] = cursors[currentConfig.field],
                        _b));
                }));
            };
            for (var i = 0; i < _this.compositeOrderBy.length; i++) {
                _loop_1(i);
            }
        }));
    };
    Paginator.prototype.getOperatorForConfig = function (config) {
        if (this.hasAfterCursor()) {
            return config.order === Order.ASC ? '>' : '<';
        }
        if (this.hasBeforeCursor()) {
            return config.order === Order.ASC ? '<' : '>';
        }
        return '=';
    };
    Paginator.prototype.getOperator = function () {
        if (this.hasAfterCursor()) {
            return this.order === Order.ASC ? '>' : '<';
        }
        if (this.hasBeforeCursor()) {
            return this.order === Order.ASC ? '<' : '>';
        }
        return '=';
    };
    Paginator.prototype.buildOrder = function () {
        if (this.compositeOrderBy) {
            var orderByCondition_1 = {};
            for (var _i = 0, _a = this.compositeOrderBy; _i < _a.length; _i++) {
                var config = _a[_i];
                var order_1 = config.order;
                if (!this.hasAfterCursor() && this.hasBeforeCursor()) {
                    order_1 = this.flipOrder(order_1);
                }
                var expression = config.sqlExpression || "".concat(this.alias, ".").concat(config.field);
                orderByCondition_1[expression] = order_1;
            }
            return orderByCondition_1;
        }
        var order = this.order;
        if (!this.hasAfterCursor() && this.hasBeforeCursor()) {
            order = this.flipOrder(order);
        }
        var orderByCondition = {};
        orderByCondition["".concat(this.alias, ".").concat(this.orderBy)] = order;
        return orderByCondition;
    };
    Paginator.prototype.hasAfterCursor = function () {
        return this.afterCursor !== null;
    };
    Paginator.prototype.hasBeforeCursor = function () {
        return this.beforeCursor !== null;
    };
    Paginator.prototype.isUnlimited = function () {
        return this.limit === Paginator.NO_LIMIT;
    };
    Paginator.prototype.encode = function (entity) {
        if (this.compositeOrderBy) {
            var cursorData = {};
            for (var _i = 0, _a = this.compositeOrderBy; _i < _a.length; _i++) {
                var config = _a[_i];
                cursorData[config.field] = entity[config.field];
            }
            return (0, pagination_utils_1.btoa)(JSON.stringify(cursorData));
        }
        var type = this.getEntityPropertyType(PAGINATION_KEY);
        var value = (0, pagination_utils_1.encodeByType)(type, entity[PAGINATION_KEY]);
        var payload = "".concat(PAGINATION_KEY, ":").concat(value);
        return (0, pagination_utils_1.btoa)(payload);
    };
    Paginator.prototype.decode = function (cursor) {
        var _this = this;
        if (this.compositeOrderBy) {
            try {
                return JSON.parse((0, pagination_utils_1.atob)(cursor));
            }
            catch (_a) {
                return {};
            }
        }
        var cursors = {};
        var columns = (0, pagination_utils_1.atob)(cursor).split(',');
        columns.forEach(function (column) {
            var _a = column.split(':'), key = _a[0], raw = _a[1];
            var type = _this.getEntityPropertyType(key);
            var value = (0, pagination_utils_1.decodeByType)(type, raw);
            cursors[key] = value;
        });
        return cursors;
    };
    Paginator.prototype.getEntityPropertyType = function (key) {
        var col = this.entity.options.columns[key];
        if (col === undefined) {
            throw new Error('entity property not found ' + key);
        }
        return col.type.toString();
    };
    Paginator.prototype.flipOrder = function (order) {
        return order === Order.ASC ? Order.DESC : Order.ASC;
    };
    Paginator.prototype.toPagingResult = function (entities) {
        return {
            data: entities,
            cursor: this.getCursor(),
        };
    };
    Paginator.NO_LIMIT = -1;
    return Paginator;
}());
exports.default = Paginator;
