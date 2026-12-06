"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.repoFactory = void 0;
var database_connection_1 = require("../../database/database-connection");
var instances = new Map();
/**
 * Creates a {@link RepoGetter} for the given entity.
 * @param entity The entity to create a {@link RepoGetter} for.
 * @returns A {@link RepoGetter} for the given entity.
 */
var repoFactory = function (entity) {
    if (instances.has(entity)) {
        return instances.get(entity);
    }
    var newInstance = function (entityManager) {
        var _a;
        return ((_a = entityManager === null || entityManager === void 0 ? void 0 : entityManager.getRepository(entity)) !== null && _a !== void 0 ? _a : (0, database_connection_1.databaseConnection)().getRepository(entity));
    };
    instances.set(entity, newInstance);
    return newInstance;
};
exports.repoFactory = repoFactory;
