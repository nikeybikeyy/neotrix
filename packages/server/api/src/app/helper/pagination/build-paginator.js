"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildPaginator = buildPaginator;
var paginator_1 = __importDefault(require("./paginator"));
function buildPaginator(options) {
    var entity = options.entity, _a = options.query, query = _a === void 0 ? {} : _a, _b = options.alias, alias = _b === void 0 ? entity.options.name.toLowerCase() : _b;
    var paginator = new paginator_1.default(entity);
    paginator.setAlias(alias);
    if (query.afterCursor) {
        paginator.setAfterCursor(query.afterCursor);
    }
    if (query.beforeCursor) {
        paginator.setBeforeCursor(query.beforeCursor);
    }
    if (query.limit) {
        paginator.setLimit(query.limit);
    }
    if (query.orderBy) {
        if (Array.isArray(query.orderBy)) {
            paginator.setCompositeOrderBy(query.orderBy);
        }
        else {
            paginator.setOrderBy(query.orderBy);
            if (query.order) {
                paginator.setOrder(query.order);
            }
        }
    }
    else if (query.order) {
        paginator.setOrder(query.order);
    }
    return paginator;
}
