"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.paginationHelper = void 0;
exports.atob = atob;
exports.btoa = btoa;
exports.encodeByType = encodeByType;
exports.decodeByType = decodeByType;
var shared_1 = require("@neotrix/shared");
var dayjs_1 = __importDefault(require("dayjs"));
function atob(value) {
    return Buffer.from(value, 'base64').toString();
}
function btoa(value) {
    return Buffer.from(value).toString('base64');
}
function encodeByType(type, value) {
    if (value === null)
        return null;
    switch (type) {
        case 'timestamp with time zone':
        case 'datetime':
        case 'date': {
            return (0, dayjs_1.default)(value)
                .valueOf()
                .toString();
        }
        case 'number': {
            return "".concat(value);
        }
        case 'string': {
            return encodeURIComponent(value);
        }
        case 'object': {
            /**
       * if reflection type is Object, check whether an object is a date.
       * see: https://github.com/rbuckton/reflect-metadata/issues/84
       */
            if (typeof value.getTime === 'function') {
                return value.getTime().toString();
            }
            break;
        }
        default:
            break;
    }
    throw new Error("unknown type in cursor: [".concat(type, "]").concat(value));
}
function decodeByType(type, value) {
    switch (type) {
        case 'object':
        case 'timestamp with time zone':
        case 'datetime':
        case 'date': {
            var timestamp = parseInt(value, 10);
            if (Number.isNaN(timestamp)) {
                throw new Error('date column in cursor should be a valid timestamp');
            }
            return new Date(timestamp).toISOString();
        }
        case 'number': {
            var num = parseFloat(value);
            if (Number.isNaN(num)) {
                throw new Error('number column in cursor should be a valid number');
            }
            return num;
        }
        case 'string': {
            return decodeURIComponent(value);
        }
        default: {
            throw new Error("unknown type in cursor: [".concat(type, "]").concat(value));
        }
    }
}
var decode = function (str) {
    return Buffer.from(str, 'base64').toString('binary');
};
var encode = function (str) {
    return Buffer.from(str, 'binary').toString('base64');
};
function encodeNextCursor(cursor) {
    if ((0, shared_1.isNil)(cursor)) {
        return null;
    }
    return encode('next_' + cursor);
}
function encodePreviousCursor(cursor) {
    if ((0, shared_1.isNil)(cursor)) {
        return null;
    }
    return encode('prev_' + cursor);
}
exports.paginationHelper = {
    createPage: function (data, cursor) {
        return {
            next: encodeNextCursor(cursor === null || cursor === void 0 ? void 0 : cursor.afterCursor),
            previous: encodePreviousCursor(cursor === null || cursor === void 0 ? void 0 : cursor.beforeCursor),
            data: data,
        };
    },
    decodeCursor: function (encodedCursor) {
        if ((0, shared_1.isNil)(encodedCursor)) {
            return {
                nextCursor: undefined,
                previousCursor: undefined,
            };
        }
        var decodedRawCursor = decode(encodedCursor);
        var isNext = decodedRawCursor.startsWith('next_');
        var cursor = decodedRawCursor.split('_')[1];
        return {
            nextCursor: isNext ? cursor : undefined,
            previousCursor: isNext ? undefined : cursor,
        };
    },
};
