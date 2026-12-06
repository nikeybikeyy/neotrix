import { NodeOutput } from './nodes/base-types'

export interface WorkflowNode {
  id: string
  type: string
  config: Record<string, any>
}

export interface WorkflowEdge {
  id: string
  source: string
  sourceHandle?: string
  target: string
  targetHandle?: string
}

export interface WorkflowGraph {
  nodes: WorkflowNode[]
  edges: WorkflowEdge[]
}

/**
 * Very basic topological sort for the DAG
 */
export function buildExecutionOrder(graph: WorkflowGraph): string[] {
  const inDegree: Record<string, number> = {}
  const adjList: Record<string, string[]> = {}

  for (const node of graph.nodes) {
    inDegree[node.id] = 0
    adjList[node.id] = []
  }

  for (const edge of graph.edges) {
    if (!adjList[edge.source]) adjList[edge.source] = []
    adjList[edge.source].push(edge.target)
    inDegree[edge.target] = (inDegree[edge.target] || 0) + 1
  }

  const queue: string[] = []
  for (const nodeId in inDegree) {
    if (inDegree[nodeId] === 0) queue.push(nodeId)
  }

  const order: string[] = []
  while (queue.length > 0) {
    const current = queue.shift()!
    order.push(current)

    for (const neighbor of adjList[current]) {
      inDegree[neighbor]--
      if (inDegree[neighbor] === 0) queue.push(neighbor)
    }
  }

  if (order.length !== graph.nodes.length) {
    throw new Error('Cyclic dependency detected in workflow DAG')
  }

  return order
}

/**
 * Runner stub
 * In a real scenario, this would dynamically import nodes
 * from src/app/engine/nodes/{category}/{type}/index.ts and call execute()
 */
export async function runWorkflow(graph: WorkflowGraph, initialTriggerData: any): Promise<Record<string, NodeOutput>> {
  const order = buildExecutionOrder(graph)
  const nodeResults: Record<string, NodeOutput> = {}

  // Root node input comes from the trigger. Downstream nodes get input from edges.
  let isFirst = true

  for (const nodeId of order) {
    const nodeDef = graph.nodes.find(n => n.id === nodeId)!
    
    // Naive input accumulation from previous nodes
    let inputForNode = isFirst ? initialTriggerData : {}
    if (!isFirst) {
      const incomingEdges = graph.edges.filter(e => e.target === nodeId)
      for (const edge of incomingEdges) {
        if (nodeResults[edge.source]) {
          // Merge data from previous
          inputForNode = { ...inputForNode, ...nodeResults[edge.source]?.data }
        }
      }
    }

    try {
      // Dynamically resolve node file path
      const { resolve } = await import('path')
      const { globSync } = await import('glob')
      
      const nodePathMatches = globSync(`**/${nodeDef.type}/index.ts`, {
        cwd: resolve(__dirname, 'nodes'),
        absolute: true,
      })
      
      if (nodePathMatches.length === 0) {
        throw new Error(`Node execution file for type '${nodeDef.type}' not found.`)
      }
      
      const { execute } = await import(nodePathMatches[0])
      
      // Execute unmocked module logic
      nodeResults[nodeId] = await execute(nodeDef.config, inputForNode, {})
      
    } catch (err: any) {
      nodeResults[nodeId] = {
        success: false,
        error: { code: err.code || 'UNKNOWN', message: err.message },
        metadata: { durationMs: 0 }
      }
      // Stop DAG execution on first unhandled failing node
      break;
    }
    
    isFirst = false
  }

  return nodeResults
}
