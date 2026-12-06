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
exports.credentialsOauth2Service = void 0;
var pieces_framework_1 = require("@neotrix/pieces-framework");
var server_shared_1 = require("@neotrix/server-shared");
var shared_1 = require("@neotrix/shared");
var axios_1 = require("axios");
var oauth2_util_1 = require("../oauth2-util");
var credentialsOauth2Service = function (log) { return ({
    claim: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var grantType, body_1, headers, authorizationMethod, urlSearchParams, response, e_1;
            var _c, _d, _e, _f;
            var request = _b.request;
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0:
                        _g.trys.push([0, 2, , 3]);
                        grantType = (_c = request.grantType) !== null && _c !== void 0 ? _c : shared_1.OAuth2GrantType.AUTHORIZATION_CODE;
                        body_1 = {
                            grant_type: grantType,
                        };
                        switch (grantType) {
                            case shared_1.OAuth2GrantType.AUTHORIZATION_CODE: {
                                body_1.redirect_uri = request.redirectUrl;
                                body_1.code = request.code;
                                break;
                            }
                            case shared_1.OAuth2GrantType.CLIENT_CREDENTIALS:
                                if (request.scope) {
                                    body_1.scope = (0, shared_1.resolveValueFromProps)(request.props, request.scope);
                                }
                                if (request.props) {
                                    Object.entries(request.props).forEach(function (_a) {
                                        var key = _a[0], value = _a[1];
                                        body_1[key] = value;
                                    });
                                }
                                break;
                        }
                        if (request.codeVerifier) {
                            body_1.code_verifier = request.codeVerifier;
                        }
                        headers = {
                            'content-type': 'application/x-www-form-urlencoded',
                            accept: 'application/json',
                        };
                        authorizationMethod = request.authorizationMethod || pieces_framework_1.OAuth2AuthorizationMethod.BODY;
                        switch (authorizationMethod) {
                            case pieces_framework_1.OAuth2AuthorizationMethod.BODY:
                                body_1.client_id = request.clientId;
                                body_1.client_secret = request.clientSecret;
                                break;
                            case pieces_framework_1.OAuth2AuthorizationMethod.HEADER:
                                headers.authorization = "Basic ".concat(Buffer.from("".concat(request.clientId, ":").concat(request.clientSecret)).toString('base64'));
                                break;
                            default:
                                throw new Error("Unknown authorization method: ".concat(authorizationMethod));
                        }
                        urlSearchParams = new URLSearchParams(Object.fromEntries(Object.entries(body_1).map(function (_a) {
                            var key = _a[0], value = _a[1];
                            return [key, String(value)];
                        })));
                        return [4 /*yield*/, server_shared_1.ntAxios.post(request.tokenUrl, urlSearchParams, {
                                headers: headers,
                            })];
                    case 1:
                        response = (_g.sent()).data;
                        return [2 /*return*/, __assign(__assign({ type: shared_1.AppConnectionType.OAUTH2 }, (0, oauth2_util_1.oauth2Util)(log).formatOAuth2Response(response)), { token_url: request.tokenUrl, client_id: request.clientId, client_secret: request.clientSecret, redirect_url: request.redirectUrl, grant_type: grantType, props: request.props, authorization_method: authorizationMethod })];
                    case 2:
                        e_1 = _g.sent();
                        if (e_1 instanceof axios_1.AxiosError) {
                            log.error('Axios Error:');
                            log.error((_d = e_1.response) === null || _d === void 0 ? void 0 : _d.data);
                            log.error({
                                clientId: request.clientId,
                                tokenUrl: request.tokenUrl,
                            });
                        }
                        else {
                            log.error('Unknown Error:');
                            log.error(e_1);
                        }
                        throw new shared_1.NeoTrixError({
                            code: shared_1.ErrorCode.INVALID_CLAIM,
                            params: {
                                clientId: request.clientId,
                                tokenUrl: request.tokenUrl,
                                redirectUrl: (_e = request.redirectUrl) !== null && _e !== void 0 ? _e : '',
                                message: e_1 instanceof axios_1.AxiosError ? (_f = e_1.response) === null || _f === void 0 ? void 0 : _f.data.error_description : 'unknown error',
                            },
                        });
                    case 3: return [2 /*return*/];
                }
            });
        });
    },
    refresh: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var appConnection, grantType, body, headers, authorizationMethod, response, mergedObject;
            var _c;
            var connectionValue = _b.connectionValue;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        appConnection = connectionValue;
                        if (!(0, oauth2_util_1.oauth2Util)(log).isExpired(appConnection)) {
                            return [2 /*return*/, appConnection];
                        }
                        grantType = (_c = connectionValue.grant_type) !== null && _c !== void 0 ? _c : shared_1.OAuth2GrantType.AUTHORIZATION_CODE;
                        body = {};
                        switch (grantType) {
                            case shared_1.OAuth2GrantType.AUTHORIZATION_CODE: {
                                body.grant_type = 'refresh_token';
                                body.refresh_token = appConnection.refresh_token;
                                break;
                            }
                            case shared_1.OAuth2GrantType.CLIENT_CREDENTIALS: {
                                body.grant_type = shared_1.OAuth2GrantType.CLIENT_CREDENTIALS;
                                if (appConnection.scope) {
                                    body.scope = (0, shared_1.resolveValueFromProps)(appConnection.props, appConnection.scope);
                                }
                                if (appConnection.props) {
                                    Object.entries(appConnection.props).forEach(function (_a) {
                                        var key = _a[0], value = _a[1];
                                        body[key] = String(value);
                                    });
                                }
                                break;
                            }
                            default:
                                throw new Error("Unknown grant type: ".concat(grantType));
                        }
                        headers = {
                            'content-type': 'application/x-www-form-urlencoded',
                            accept: 'application/json',
                        };
                        authorizationMethod = appConnection.authorization_method || pieces_framework_1.OAuth2AuthorizationMethod.BODY;
                        switch (authorizationMethod) {
                            case pieces_framework_1.OAuth2AuthorizationMethod.BODY:
                                body.client_id = appConnection.client_id;
                                body.client_secret = appConnection.client_secret;
                                break;
                            case pieces_framework_1.OAuth2AuthorizationMethod.HEADER:
                                headers.authorization = "Basic ".concat(Buffer.from("".concat(appConnection.client_id, ":").concat(appConnection.client_secret)).toString('base64'));
                                break;
                            default:
                                throw new Error("Unknown authorization method: ".concat(authorizationMethod));
                        }
                        return [4 /*yield*/, server_shared_1.ntAxios.post(appConnection.token_url, new URLSearchParams(body), {
                                headers: headers,
                                timeout: 20000,
                            })];
                    case 1:
                        response = (_d.sent()).data;
                        mergedObject = mergeNonNull(appConnection, (0, oauth2_util_1.oauth2Util)(log).formatOAuth2Response(__assign({}, response)));
                        return [2 /*return*/, __assign(__assign({}, mergedObject), { props: appConnection.props })];
                }
            });
        });
    },
}); };
exports.credentialsOauth2Service = credentialsOauth2Service;
/**
 * When the refresh token is null or undefined, it indicates that the original connection's refresh token is also null
 * or undefined. Therefore, we only need to merge non-null values to avoid overwriting the original refresh token with a
 *  null or undefined value.
 */
function mergeNonNull(appConnection, oAuth2Response) {
    var formattedOAuth2Response = Object.fromEntries(Object.entries(oAuth2Response).filter(function (_a) {
        var value = _a[1];
        return !(0, shared_1.isNil)(value);
    }));
    return __assign(__assign({}, appConnection), formattedOAuth2Response);
}
