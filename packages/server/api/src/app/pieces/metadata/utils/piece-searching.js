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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.pieceSearching = void 0;
var shared_1 = require("@neotrix/shared");
var fuse_js_1 = __importDefault(require("fuse.js"));
exports.pieceSearching = {
    search: function (params) {
        return filterBasedOnCategories(params.categories, filterBasedOnSearchQuery(params));
    },
};
var filterBasedOnSearchQuery = function (_a) {
    var searchQuery = _a.searchQuery, pieces = _a.pieces, suggestionType = _a.suggestionType;
    if (!searchQuery) {
        return pieces;
    }
    var putActionsAndTriggersInAnArray = pieces.map(function (piece) {
        var actions = suggestionType === shared_1.SuggestionType.ACTION ||
            suggestionType === shared_1.SuggestionType.ACTION_AND_TRIGGER
            ? Object.values(piece.actions)
            : [];
        var triggers = suggestionType === shared_1.SuggestionType.TRIGGER ||
            suggestionType === shared_1.SuggestionType.ACTION_AND_TRIGGER
            ? Object.values(piece.triggers)
            : [];
        return __assign(__assign({}, piece), { actions: actions, triggers: triggers });
    });
    var pieceWithTriggersAndActionsFilterKeys = [
        {
            name: 'displayName',
            weight: 3,
        },
        {
            name: 'description',
            weight: 1,
        },
        'actions.displayName',
        'actions.description',
        'triggers.displayName',
        'triggers.description',
    ];
    var fuse = new fuse_js_1.default(putActionsAndTriggersInAnArray, {
        isCaseSensitive: false,
        shouldSort: true,
        keys: pieceWithTriggersAndActionsFilterKeys,
        threshold: 0.2,
        distance: 250,
    });
    return fuse.search(searchQuery).map(function (_a) {
        var item = _a.item;
        var suggestedActions = searchForSuggestion(item.actions, searchQuery, item.displayName);
        var suggestedTriggers = searchForSuggestion(item.triggers, searchQuery, item.displayName);
        return __assign(__assign({}, item), { actions: suggestedActions, triggers: suggestedTriggers });
    });
};
var filterBasedOnCategories = function (categories, pieces) {
    if (!categories) {
        return pieces;
    }
    return pieces.filter(function (p) {
        return categories.some(function (item) { var _a; return ((_a = p.categories) !== null && _a !== void 0 ? _a : []).includes(item); });
    });
};
function searchForSuggestion(actionsOrTriggers, searchQuery, pieceDisplayName) {
    var actionsOrTriggerWithPieceDisplayName = actionsOrTriggers.map(function (actionOrTrigger) { return (__assign(__assign({}, actionOrTrigger), { pieceDisplayName: pieceDisplayName })); });
    var nestedFuse = new fuse_js_1.default(actionsOrTriggerWithPieceDisplayName, {
        isCaseSensitive: false,
        shouldSort: true,
        keys: ['pieceDisplayName', 'displayName', 'description'],
        threshold: 0.2,
    });
    var suggestions = nestedFuse.search(searchQuery);
    return suggestions.reduce(function (filteredSuggestions, _a) {
        var item = _a.item;
        filteredSuggestions[item.name] = __assign(__assign({}, item), { pieceDisplayName: undefined });
        return filteredSuggestions;
    }, {});
}
