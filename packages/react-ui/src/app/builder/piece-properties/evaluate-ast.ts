import jsep from 'jsep';

function evaluateASTNode(node: jsep.Expression, scope: Record<string, any>): any {
    switch (node.type) {
        case 'Identifier': {
            const identifierNode = node as jsep.Identifier;
            if (typeof identifierNode.name === 'string' && Object.prototype.hasOwnProperty.call(scope, identifierNode.name)) {
                return scope[identifierNode.name];
            }
            return undefined;
        }
        case 'MemberExpression': {
            const obj = evaluateASTNode((node as any).object, scope);
            if (obj === undefined || obj === null) return undefined;
            
            let propName: string | number;
            if ((node as any).computed) {
                propName = evaluateASTNode((node as any).property, scope);
            } else {
                propName = ((node as any).property as jsep.Identifier).name as string;
            }
            
            if (typeof propName !== 'string' && typeof propName !== 'number') {
                return undefined;
            }
            
            if (!Object.prototype.hasOwnProperty.call(obj, propName)) {
                return undefined;
            }
            
            return obj[propName];
        }
        case 'Literal':
            return (node as jsep.Literal).value;
        case 'CallExpression': {
            const callNode = node as jsep.CallExpression;
            const callee = evaluateASTNode(callNode.callee as jsep.Expression, scope);
            const args = (callNode.arguments || []).map((arg: any) => evaluateASTNode(arg as jsep.Expression, scope));
            if (typeof callee === 'function') {
                return callee(...args);
            }
            return undefined;
        }
        case 'BinaryExpression': {
            const binNode = node as jsep.BinaryExpression;
            const left = evaluateASTNode(binNode.left, scope);
            const right = evaluateASTNode(binNode.right, scope);
            switch (binNode.operator) {
                case '==': return left == right;
                case '===': return left === right;
                case '!=': return left != right;
                case '!==': return left !== right;
                case '<': return left < right;
                case '<=': return left <= right;
                case '>': return left > right;
                case '>=': return left >= right;
                case '+': return left + right;
                case '-': return left - right;
                case '*': return left * right;
                case '/': return left / right;
                case '%': return left % right;
                default: return undefined;
            }
        }
        case 'LogicalExpression': {
            const logNode = node as jsep.LogicalExpression;
            const left = evaluateASTNode(logNode.left, scope);
            switch (logNode.operator) {
                case '&&': return left && evaluateASTNode(logNode.right, scope);
                case '||': return left || evaluateASTNode(logNode.right, scope);
                default: return undefined;
            }
        }
        case 'UnaryExpression': {
            const unNode = node as jsep.UnaryExpression;
            const arg = evaluateASTNode(unNode.argument, scope);
            switch (unNode.operator) {
                case '!': return !arg;
                case '-': return -arg;
                case '+': return +arg;
                default: return undefined;
            }
        }
        case 'ConditionalExpression': {
            const condNode = node as any;
            return evaluateASTNode(condNode.test, scope) 
                ? evaluateASTNode(condNode.consequent, scope) 
                : evaluateASTNode(condNode.alternate, scope);
        }
        default:
            return undefined;
    }
}

export function evaluateExpression(js: string, scope: Record<string, unknown>): unknown {
    try {
        const ast = jsep(js);
        return evaluateASTNode(ast, scope);
    } catch (err) {
        console.warn('[evaluateExpression] Error evaluating expression securely:', err);
        return undefined;
    }
}
