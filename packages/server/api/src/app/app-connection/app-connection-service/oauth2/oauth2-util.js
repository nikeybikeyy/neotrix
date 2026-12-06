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
exports.oauth2Util = void 0;
var pieces_framework_1 = require("@neotrix/pieces-framework");
var shared_1 = require("@neotrix/shared");
var axios_1 = require("axios");
var piece_metadata_service_1 = require("../../../pieces/metadata/piece-metadata-service");
var oauth2Util = function (log) { return ({
    formatOAuth2Response: function (response) {
        var secondsSinceEpoch = Math.round(Date.now() / 1000);
        var formattedResponse = __assign(__assign({}, response), { data: response, claimed_at: secondsSinceEpoch });
        (0, shared_1.deleteProps)(formattedResponse.data, [
            'access_token',
            'expires_in',
            'refresh_token',
            'scope',
            'token_type',
        ]);
        return formattedResponse;
    },
    isExpired: function (connection) {
        var _a, _b;
        var secondsSinceEpoch = Math.round(Date.now() / 1000);
        var grantType = (_a = connection.grant_type) !== null && _a !== void 0 ? _a : shared_1.OAuth2GrantType.AUTHORIZATION_CODE;
        if (grantType === shared_1.OAuth2GrantType.AUTHORIZATION_CODE &&
            !connection.refresh_token) {
            return false;
        }
        // Some providers use a string for expires_in, ensure it's a number
        var expiresIn = Number((_b = connection.expires_in) !== null && _b !== void 0 ? _b : 3600);
        // Handle edge cases where expires_in is 0 or negative (immediate expiry)
        if (expiresIn <= 0) {
            return true;
        }
        var refreshThreshold = 10 * 60; // 10 minutes buffer
        var expiryTime = connection.claimed_at + expiresIn;
        var isPastThreshold = secondsSinceEpoch + refreshThreshold >= expiryTime;
        return isPastThreshold;
    },
    isUserError: function (e) {
        var _a, _b, _c;
        if ((0, axios_1.isAxiosError)(e)) {
            var status_1 = (_a = e.response) === null || _a === void 0 ? void 0 : _a.status;
            var error = (_c = (_b = e.response) === null || _b === void 0 ? void 0 : _b.data) === null || _c === void 0 ? void 0 : _c.error;
            // Standard OAuth2 error codes that indicate user-fixable grant/revocation issues
            var userErrorCodes = [
                'invalid_grant',
                'unauthorized_client',
                'access_denied',
                'invalid_scope',
            ];
            if (userErrorCodes.includes(error)) {
                return true;
            }
            // HTTP 400, 401, 403 generally indicate that the user needs to re-authenticate or fix permissions
            if (status_1 === 400 || status_1 === 401 || status_1 === 403) {
                return true;
            }
        }
        return false;
    },
    getOAuth2TokenUrl: function (_a) { return __awaiter(void 0, [_a], void 0, function (_b) {
        var pieceMetadata, pieceAuth;
        var platformId = _b.platformId, pieceName = _b.pieceName, props = _b.props;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0: return [4 /*yield*/, (0, piece_metadata_service_1.pieceMetadataService)(log).getOrThrow({
                        name: pieceName,
                        platformId: platformId,
                        version: undefined,
                    })];
                case 1:
                    pieceMetadata = _c.sent();
                    pieceAuth = Array.isArray(pieceMetadata.auth) ? pieceMetadata.auth.find(function (auth) { return auth.type === pieces_framework_1.PropertyType.OAUTH2; }) : pieceMetadata.auth;
                    (0, shared_1.assertNotNullOrUndefined)(pieceAuth, 'auth');
                    switch (pieceAuth.type) {
                        case pieces_framework_1.PropertyType.OAUTH2:
                            return [2 /*return*/, (0, shared_1.resolveValueFromProps)(props, pieceAuth.tokenUrl)];
                        default:
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.INVALID_APP_CONNECTION,
                                params: {
                                    error: 'invalid auth type',
                                },
                            });
                    }
                    return [2 /*return*/];
            }
        });
    }); },
    removeRefreshTokenAndClientSecret: function (connection) {
        if (connection.value.type === shared_1.AppConnectionType.OAUTH2 && connection.value.grant_type === shared_1.OAuth2GrantType.CLIENT_CREDENTIALS) {
            connection.value.client_secret = '(REDACTED)';
        }
        if (connection.value.type === shared_1.AppConnectionType.OAUTH2
            || connection.value.type === shared_1.AppConnectionType.CLOUD_OAUTH2
            || connection.value.type === shared_1.AppConnectionType.PLATFORM_OAUTH2) {
            connection.value = __assign(__assign({}, connection.value), { refresh_token: '(REDACTED)' });
        }
        return connection;
    },
}); };
exports.oauth2Util = oauth2Util;
