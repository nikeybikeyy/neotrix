"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.flowRepo = void 0;
var repo_factory_1 = require("../../core/db/repo-factory");
var flow_entity_1 = require("./flow.entity");
exports.flowRepo = (0, repo_factory_1.repoFactory)(flow_entity_1.FlowEntity);
