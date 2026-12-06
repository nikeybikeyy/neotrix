"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pieceSorting = void 0;
var shared_1 = require("@neotrix/shared");
var dayjs_1 = __importDefault(require("dayjs"));
exports.pieceSorting = {
    sortAndOrder: function (sortBy, orderBy, pieces) {
        var sortByDefault = sortBy !== null && sortBy !== void 0 ? sortBy : shared_1.PieceSortBy.NAME;
        var orderByDefault = orderBy !== null && orderBy !== void 0 ? orderBy : shared_1.PieceOrderBy.ASC;
        var sortedPiece = sortPieces(sortByDefault, pieces);
        return reverseIfDesc(orderByDefault, sortedPiece);
    },
};
var sortPieces = function (sortBy, pieces) {
    var sortByDefault = sortBy !== null && sortBy !== void 0 ? sortBy : shared_1.PieceSortBy.NAME;
    switch (sortByDefault) {
        case shared_1.PieceSortBy.POPULARITY: {
            return sortByPopularity(pieces);
        }
        case shared_1.PieceSortBy.NAME: {
            return sortByName(pieces);
        }
        case shared_1.PieceSortBy.UPDATED: {
            return sortByUpdated(pieces);
        }
        case shared_1.PieceSortBy.CREATED: {
            return sortByCreated(pieces);
        }
    }
};
var reverseIfDesc = function (orderBy, pieces) {
    if (orderBy === shared_1.PieceOrderBy.ASC) {
        return pieces;
    }
    return pieces.reverse();
};
var sortByPopularity = function (pieces) {
    return pieces.sort(function (a, b) {
        return a.projectUsage - b.projectUsage;
    });
};
var sortByName = function (pieces) {
    return pieces.sort(function (a, b) {
        return a.displayName.toLocaleLowerCase().localeCompare(b.displayName.toLocaleLowerCase());
    });
};
var sortByCreated = function (pieces) {
    return pieces.sort(function (a, b) { return (0, dayjs_1.default)(a.created).unix() - (0, dayjs_1.default)(b.created).unix(); });
};
var sortByUpdated = function (pieces) {
    return pieces.sort(function (a, b) { return (0, dayjs_1.default)(a.updated).unix() - (0, dayjs_1.default)(b.updated).unix(); });
};
