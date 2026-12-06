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
exports.userInvitationsService = void 0;
var shared_1 = require("@neotrix/shared");
var typeorm_1 = require("typeorm");
var user_identity_service_1 = require("../authentication/user-identity/user-identity-service");
var repo_factory_1 = require("../core/db/repo-factory");
var domain_helper_1 = require("../ee/custom-domains/domain-helper");
var smtp_email_sender_1 = require("../ee/helper/email/email-sender/smtp-email-sender");
var email_service_1 = require("../ee/helper/email/email-service");
var project_member_service_1 = require("../ee/projects/project-members/project-member.service");
var project_role_service_1 = require("../ee/projects/project-role/project-role.service");
var jwt_utils_1 = require("../helper/jwt-utils");
var build_paginator_1 = require("../helper/pagination/build-paginator");
var pagination_utils_1 = require("../helper/pagination/pagination-utils");
var platform_service_1 = require("../platform/platform.service");
var project_service_1 = require("../project/project-service");
var user_service_1 = require("../user/user-service");
var user_invitation_entity_1 = require("./user-invitation.entity");
var repo = (0, repo_factory_1.repoFactory)(user_invitation_entity_1.UserInvitationEntity);
var userInvitationsService = function (log) { return ({
    getOneByInvitationTokenOrThrow: function (invitationToken) {
        return __awaiter(this, void 0, void 0, function () {
            var decodedToken, _a, _b, invitation;
            var _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        _b = (_a = jwt_utils_1.jwtUtils).decodeAndVerify;
                        _c = {
                            jwt: invitationToken
                        };
                        return [4 /*yield*/, jwt_utils_1.jwtUtils.getJwtSecret()];
                    case 1: return [4 /*yield*/, _b.apply(_a, [(_c.key = _d.sent(),
                                _c)])];
                    case 2:
                        decodedToken = _d.sent();
                        return [4 /*yield*/, repo().findOneBy({
                                id: decodedToken.id,
                            })];
                    case 3:
                        invitation = _d.sent();
                        if ((0, shared_1.isNil)(invitation)) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
                                params: {
                                    entityId: "id=".concat(decodedToken.id),
                                    entityType: 'UserInvitation',
                                },
                            });
                        }
                        return [2 /*return*/, invitation];
                }
            });
        });
    },
    provisionUserInvitation: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var invitations, _i, invitations_1, invitation, _c, projectId, projectRoleId, platform, projectRole, project;
            var user = _b.user, email = _b.email;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0: return [4 /*yield*/, repo().createQueryBuilder('user_invitation')
                            .where('LOWER("user_invitation"."email") = :email', { email: email.toLowerCase().trim() })
                            .andWhere({
                            status: shared_1.InvitationStatus.ACCEPTED,
                        })
                            .getMany()];
                    case 1:
                        invitations = _d.sent();
                        log.info({ count: invitations.length }, '[provisionUserInvitation] list invitations');
                        _i = 0, invitations_1 = invitations;
                        _d.label = 2;
                    case 2:
                        if (!(_i < invitations_1.length)) return [3 /*break*/, 14];
                        invitation = invitations_1[_i];
                        log.info({ invitation: invitation }, '[provisionUserInvitation] provision');
                        _c = invitation.type;
                        switch (_c) {
                            case shared_1.InvitationType.PLATFORM: return [3 /*break*/, 3];
                            case shared_1.InvitationType.PROJECT: return [3 /*break*/, 5];
                        }
                        return [3 /*break*/, 11];
                    case 3:
                        (0, shared_1.assertNotNullOrUndefined)(invitation.platformRole, 'platformRole');
                        return [4 /*yield*/, user_service_1.userService.update({
                                id: user.id,
                                platformId: invitation.platformId,
                                platformRole: invitation.platformRole,
                            })];
                    case 4:
                        _d.sent();
                        return [3 /*break*/, 11];
                    case 5:
                        projectId = invitation.projectId, projectRoleId = invitation.projectRoleId;
                        (0, shared_1.assertNotNullOrUndefined)(projectId, 'projectId');
                        (0, shared_1.assertNotNullOrUndefined)(projectRoleId, 'projectRoleId');
                        return [4 /*yield*/, platform_service_1.platformService.getOneWithPlanOrThrow(invitation.platformId)];
                    case 6:
                        platform = _d.sent();
                        (0, shared_1.assertEqual)(platform.plan.projectRolesEnabled, true, 'Project roles are not enabled', 'PROJECT_ROLES_NOT_ENABLED');
                        return [4 /*yield*/, project_role_service_1.projectRoleService.getOneOrThrowById({
                                id: projectRoleId,
                            })];
                    case 7:
                        projectRole = _d.sent();
                        return [4 /*yield*/, project_service_1.projectService.exists({
                                projectId: projectId,
                                isSoftDeleted: false,
                            })];
                    case 8:
                        project = _d.sent();
                        if (!!(0, shared_1.isNil)(project)) return [3 /*break*/, 10];
                        return [4 /*yield*/, (0, project_member_service_1.projectMemberService)(log).upsert({
                                projectId: projectId,
                                userId: user.id,
                                projectRoleName: projectRole.name,
                            })];
                    case 9:
                        _d.sent();
                        _d.label = 10;
                    case 10: return [3 /*break*/, 11];
                    case 11: return [4 /*yield*/, repo().delete({
                            id: invitation.id,
                        })];
                    case 12:
                        _d.sent();
                        _d.label = 13;
                    case 13:
                        _i++;
                        return [3 /*break*/, 2];
                    case 14: return [2 /*return*/];
                }
            });
        });
    },
    create: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var platform, id, userInvitation;
            var email = _b.email, platformId = _b.platformId, projectId = _b.projectId, type = _b.type, projectRoleId = _b.projectRoleId, platformRole = _b.platformRole, invitationExpirySeconds = _b.invitationExpirySeconds, status = _b.status;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, platform_service_1.platformService.getOneOrThrow(platformId)];
                    case 1:
                        platform = _c.sent();
                        id = (0, shared_1.ntId)();
                        return [4 /*yield*/, repo().upsert({
                                id: id,
                                status: status,
                                type: type,
                                email: email.toLowerCase().trim(),
                                platformId: platformId,
                                projectRoleId: type === shared_1.InvitationType.PLATFORM ? undefined : projectRoleId,
                                platformRole: type === shared_1.InvitationType.PROJECT ? undefined : platformRole,
                                projectId: type === shared_1.InvitationType.PLATFORM ? undefined : projectId,
                            }, ['email', 'platformId', 'projectId'])];
                    case 2:
                        _c.sent();
                        return [4 /*yield*/, this.getOneOrThrow({
                                id: id,
                                platformId: platformId,
                            })];
                    case 3:
                        userInvitation = _c.sent();
                        if (!(status === shared_1.InvitationStatus.ACCEPTED)) return [3 /*break*/, 5];
                        return [4 /*yield*/, this.accept({
                                invitationId: id,
                                platformId: platformId,
                            })];
                    case 4:
                        _c.sent();
                        return [2 /*return*/, userInvitation];
                    case 5: return [2 /*return*/, enrichWithInvitationLink(platform, userInvitation, invitationExpirySeconds, log)];
                }
            });
        });
    },
    list: function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var decodedCursor, paginator, queryBuilder, _a, data, cursor, enrichedData, _b, _c;
            var _this = this;
            var _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        decodedCursor = pagination_utils_1.paginationHelper.decodeCursor((_d = params.cursor) !== null && _d !== void 0 ? _d : null);
                        paginator = (0, build_paginator_1.buildPaginator)({
                            entity: user_invitation_entity_1.UserInvitationEntity,
                            query: {
                                limit: params.limit,
                                order: 'ASC',
                                afterCursor: decodedCursor.nextCursor,
                                beforeCursor: decodedCursor.previousCursor,
                            },
                        });
                        queryBuilder = repo().createQueryBuilder('user_invitation')
                            .where(__assign(__assign(__assign({ platformId: params.platformId }, (0, shared_1.spreadIfDefined)('projectId', params.projectId)), (0, shared_1.spreadIfDefined)('status', params.status)), (0, shared_1.spreadIfDefined)('type', params.type)));
                        return [4 /*yield*/, paginator.paginate(queryBuilder)];
                    case 1:
                        _a = _e.sent(), data = _a.data, cursor = _a.cursor;
                        return [4 /*yield*/, Promise.all(data.map(function (invitation) { return __awaiter(_this, void 0, void 0, function () {
                                var _a;
                                var _b;
                                return __generator(this, function (_c) {
                                    switch (_c.label) {
                                        case 0:
                                            _b = {};
                                            if (!!(0, shared_1.isNil)(invitation.projectRoleId)) return [3 /*break*/, 2];
                                            return [4 /*yield*/, project_role_service_1.projectRoleService.getOneOrThrowById({
                                                    id: invitation.projectRoleId,
                                                })];
                                        case 1:
                                            _a = _c.sent();
                                            return [3 /*break*/, 3];
                                        case 2:
                                            _a = null;
                                            _c.label = 3;
                                        case 3: return [2 /*return*/, __assign.apply(void 0, [(_b.projectRole = _a, _b), invitation])];
                                    }
                                });
                            }); }))];
                    case 2:
                        enrichedData = _e.sent();
                        _c = (_b = pagination_utils_1.paginationHelper).createPage;
                        return [4 /*yield*/, Promise.all(enrichedData)];
                    case 3: return [2 /*return*/, _c.apply(_b, [_e.sent(), cursor])];
                }
            });
        });
    },
    delete: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var invitation;
            var id = _b.id, platformId = _b.platformId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.getOneOrThrow({ id: id, platformId: platformId })];
                    case 1:
                        invitation = _c.sent();
                        return [4 /*yield*/, repo().delete({
                                id: invitation.id,
                                platformId: platformId,
                            })];
                    case 2:
                        _c.sent();
                        return [2 /*return*/];
                }
            });
        });
    },
    getOneOrThrow: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var invitation;
            var id = _b.id, platformId = _b.platformId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, repo().findOne({
                            where: {
                                id: id,
                                platformId: platformId,
                            },
                        })];
                    case 1:
                        invitation = _c.sent();
                        if ((0, shared_1.isNil)(invitation)) {
                            throw new shared_1.NeoTrixError({
                                code: shared_1.ErrorCode.ENTITY_NOT_FOUND,
                                params: {
                                    entityId: "id=".concat(id),
                                    entityType: 'UserInvitation',
                                },
                            });
                        }
                        return [2 /*return*/, invitation];
                }
            });
        });
    },
    accept: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var invitation, identity, user;
            var invitationId = _b.invitationId, platformId = _b.platformId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.getOneOrThrow({ id: invitationId, platformId: platformId })];
                    case 1:
                        invitation = _c.sent();
                        return [4 /*yield*/, repo().update(invitation.id, {
                                status: shared_1.InvitationStatus.ACCEPTED,
                            })];
                    case 2:
                        _c.sent();
                        return [4 /*yield*/, (0, user_identity_service_1.userIdentityService)(log).getIdentityByEmail(invitation.email)];
                    case 3:
                        identity = _c.sent();
                        if ((0, shared_1.isNil)(identity)) {
                            return [2 /*return*/, {
                                    registered: false,
                                }];
                        }
                        return [4 /*yield*/, user_service_1.userService.getOrCreateWithProject({
                                identity: identity,
                                platformId: invitation.platformId,
                            })];
                    case 4:
                        user = _c.sent();
                        return [4 /*yield*/, this.provisionUserInvitation({
                                email: invitation.email,
                                user: user,
                            })];
                    case 5:
                        _c.sent();
                        return [2 /*return*/, {
                                registered: true,
                            }];
                }
            });
        });
    },
    hasAnyAcceptedInvitations: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var invitations;
            var email = _b.email, platformId = _b.platformId;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, repo().createQueryBuilder().where({
                            platformId: platformId,
                            status: shared_1.InvitationStatus.ACCEPTED,
                        }).andWhere('LOWER(user_invitation.email) = :email', { email: email.toLowerCase().trim() })
                            .getMany()];
                    case 1:
                        invitations = _c.sent();
                        return [2 /*return*/, invitations.length > 0];
                }
            });
        });
    },
    getByEmailAndPlatformIdOrThrow: function (_a) {
        return __awaiter(this, arguments, void 0, function (_b) {
            var email = _b.email, platformId = _b.platformId, projectId = _b.projectId;
            return __generator(this, function (_c) {
                return [2 /*return*/, repo().findOneBy({
                        email: email,
                        platformId: platformId,
                        projectId: (0, shared_1.isNil)(projectId) ? (0, typeorm_1.IsNull)() : projectId,
                    })];
            });
        });
    },
}); };
exports.userInvitationsService = userInvitationsService;
function generateInvitationLink(userInvitation, expireyInSeconds) {
    return __awaiter(this, void 0, void 0, function () {
        var token, _a, _b;
        var _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    _b = (_a = jwt_utils_1.jwtUtils).sign;
                    _c = {
                        payload: {
                            id: userInvitation.id,
                        },
                        expiresInSeconds: expireyInSeconds
                    };
                    return [4 /*yield*/, jwt_utils_1.jwtUtils.getJwtSecret()];
                case 1: return [4 /*yield*/, _b.apply(_a, [(_c.key = _d.sent(),
                            _c)])];
                case 2:
                    token = _d.sent();
                    return [2 /*return*/, domain_helper_1.domainHelper.getPublicUrl({
                            platformId: userInvitation.platformId,
                            path: "invitation?token=".concat(token, "&email=").concat(encodeURIComponent(userInvitation.email)),
                        })];
            }
        });
    });
}
var enrichWithInvitationLink = function (platform, userInvitation, expireyInSeconds, log) { return __awaiter(void 0, void 0, void 0, function () {
    var invitationLink;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, generateInvitationLink(userInvitation, expireyInSeconds)];
            case 1:
                invitationLink = _a.sent();
                if (!(0, smtp_email_sender_1.smtpEmailSender)(log).isSmtpConfigured()) {
                    return [2 /*return*/, __assign(__assign({}, userInvitation), { link: invitationLink })];
                }
                return [4 /*yield*/, (0, email_service_1.emailService)(log).sendInvitation({
                        userInvitation: userInvitation,
                        invitationLink: invitationLink,
                    })];
            case 2:
                _a.sent();
                return [2 /*return*/, userInvitation];
        }
    });
}); };
