// packages/server/api/src/app/neotrix/capability-schemas.ts

import type { ToolDefinition } from './openrouter.service'

export interface PiecePropertyDef {
    type: string;
    description?: string;
    displayName?: string;
    required?: boolean;
}

export interface PieceActionDef {
    description?: string;
    displayName?: string;
    props?: Record<string, PiecePropertyDef>;
}

export interface PieceDef {
    name?: string;
    actions?: Record<string, PieceActionDef>;
}

export function buildOpenRouterTools(piecesRaw: PieceDef[]): ToolDefinition[] {
    const tools: ToolDefinition[] = [];

    for (const piece of piecesRaw) {
        if (!piece.actions) continue;
        
        const pieceNameRaw = piece.name || '';
        const pieceSlug = pieceNameRaw.replace('@neotrix/piece-', '').replace(/[^a-zA-Z0-9_-]/g, '_');

        for (const [actionName, actionDef] of Object.entries(piece.actions)) {
            const properties: Record<string, any> = {};
            const required: string[] = [];

            for (const [propName, propDef] of Object.entries(actionDef.props || {})) {
                let type = 'string';
                if (propDef.type === 'NUMBER') type = 'number';
                if (propDef.type === 'CHECKBOX') type = 'boolean';
                if (propDef.type === 'ARRAY') type = 'array';
                if (propDef.type === 'OBJECT' || propDef.type === 'JSON' || propDef.type === 'DYNAMIC') type = 'object';
                
                // Skip files as they are tricky for raw AI tools without pre-upload context
                if (propDef.type === 'FILE') continue;

                properties[propName] = {
                    type,
                    description: propDef.description || propDef.displayName || propName,
                };

                if (type === 'array') {
                    properties[propName].items = { type: 'string' };
                }

                if (propDef.required) {
                    required.push(propName);
                }
            }

            tools.push({
                type: 'function',
                function: {
                    name: `${pieceSlug}__${actionName}`,
                    description: actionDef.description || actionDef.displayName || 'Execute action',
                    parameters: {
                        type: 'object',
                        properties,
                        required,
                    }
                }
            });
        }
    }

    // --- PHASE 10: Native Agent Task Management Tools ---
    tools.push({
        type: 'function',
        function: {
            name: 'neotrix_create_task',
            description: 'Create a new native project task on the Kanban board',
            parameters: {
                type: 'object',
                properties: {
                    title: { type: 'string', description: 'Task title' },
                    description: { type: 'string', description: 'Longer HTML or markdown description' },
                    priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH'] },
                    dueDate: { type: 'string', description: 'ISO string format' },
                    inputData: { type: 'object', description: 'Any required JSON context variables for execution' }
                },
                required: ['title', 'priority'],
            }
        }
    });

    tools.push({
        type: 'function',
        function: {
            name: 'neotrix_update_task',
            description: 'Update the status, assignment or details of an existing Kanban board task',
            parameters: {
                type: 'object',
                properties: {
                    taskId: { type: 'string', description: 'The unique task ID' },
                    status: { type: 'string', enum: ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'COMPLETED', 'CANCELED'] },
                    title: { type: 'string' },
                    priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH'] },
                    outputData: { type: 'object', description: 'Attached results or metrics upon completion' }
                },
                required: ['taskId'],
            }
        }
    });

    tools.push({
        type: 'function',
        function: {
            name: 'neotrix_get_tasks',
            description: 'Fetch the current list of agent tasks from the Kanban board to review status',
            parameters: {
                type: 'object',
                properties: {
                    statusFilter: { type: 'string', description: 'Optional filter by TODO, IN_PROGRESS, COMPLETED' }
                },
                required: []
            }
        }
    });

    return tools;
}
