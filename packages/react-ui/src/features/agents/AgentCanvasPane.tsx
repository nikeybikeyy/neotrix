// src/features/agents/AgentCanvasPane.tsx
import React, { useCallback, useMemo, useEffect, useState } from 'react';
import { 
  ReactFlow, 
  Background, 
  Controls, 
  MiniMap, 
  useNodesState, 
  useEdgesState, 
  NodeProps, 
  Handle, 
  Position,
  ConnectionLineType,
  BackgroundVariant,
  Node,
  Edge
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Brain, Zap, Wrench, Trash2 } from 'lucide-react';
import { NeotrixAgent } from './use-agent-builder';
import { agentCanvasBridge, hashAgentConfig } from './agent-canvas-bridge';
import { AgentConfigPatch } from './agent-tool-protocol';

// Custom Nodes mapping to the Agent concept
function TriggerNode({ data }: NodeProps) {
  return (
    <div className="px-4 py-3 rounded-xl shadow-lg border-2 border-purple-500/40 bg-zinc-900/95 backdrop-blur-md min-w-[180px]">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
          <Zap size={16} className="text-purple-400" />
        </div>
        <div className="font-semibold text-zinc-200">{data.label as string}</div>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-purple-400 border-none" />
    </div>
  );
}

function LLMNode({ data }: NodeProps) {
  return (
    <div className="px-4 py-3 rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.15)] border-2 border-cyan-500 bg-zinc-900/95 backdrop-blur-md min-w-[200px]">
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-cyan-400 border-none" />
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-cyan-500/20 flex items-center justify-center">
          <Brain size={16} className="text-cyan-400" />
        </div>
        <div>
          <div className="font-semibold text-zinc-100">{data.label as string}</div>
          <div className="text-[10px] text-zinc-400 uppercase tracking-wider mt-0.5">{data.model as string}</div>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-cyan-400 border-none" />
    </div>
  );
}

function ToolNode({ data, id }: NodeProps) {
  return (
    <div className="group px-4 py-3 rounded-xl shadow-lg border-2 border-emerald-500/30 bg-zinc-900/95 backdrop-blur-md min-w-[160px] relative">
      <Handle type="target" position={Position.Top} className="w-3 h-3 bg-emerald-400 border-none" />
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
          <Wrench size={16} className="text-emerald-400" />
        </div>
        <div className="font-semibold text-zinc-200">{data.label as string}</div>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-emerald-400 border-none" />
      
      {/* Action buttons appear on hover - note this doesn't directly mutate here, we use a custom event or handle it outside. For simplicity, we assume they just delete by pressing Backspace which React Flow supports */}
    </div>
  );
}

function RouterNode({ data }: NodeProps) {
  return (
    <div className="px-3 py-2 rounded-full shadow-lg border border-zinc-700 bg-zinc-800/90 text-xs font-mono font-semibold text-zinc-400 uppercase tracking-widest flex items-center justify-center min-w-[120px]">
      <Handle type="target" position={Position.Top} className="opacity-0 w-0 h-0" />
      {data.label as string}
      <Handle type="source" position={Position.Bottom} className="opacity-0 w-0 h-0" />
    </div>
  );
}

const nodeTypes = {
  agentTrigger: TriggerNode,
  agentLLM: LLMNode,
  agentTool: ToolNode,
  agentRouter: RouterNode,
};

export function AgentCanvasPane({ 
  agent, 
  onPatch 
}: { 
  agent: NeotrixAgent; 
  onPatch: (patch: AgentConfigPatch) => void; 
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [lastAgentHash, setLastAgentHash] = useState('');

  // SYNC 1: Agent → Canvas
  useEffect(() => {
    const currentHash = hashAgentConfig(agent);
    if (currentHash !== lastAgentHash) {
      const projection = agentCanvasBridge.agentToNodes(agent);
      setNodes(projection.nodes);
      setEdges(projection.edges);
      setLastAgentHash(currentHash);
    }
  }, [agent, lastAgentHash, setNodes, setEdges]);

  // SYNC 2: Canvas → Agent
  const onNodesDelete = useCallback((deletedNodes: Node[]) => {
    // Pass the remaining nodes to the bridge
    const remainingNodes = nodes.filter(n => !deletedNodes.some(dn => dn.id === n.id));
    const patch = agentCanvasBridge.nodesToAgentPatch(remainingNodes, agent);
    
    if (Object.keys(patch).length > 0) {
      onPatch(patch);
      // We don't need to manually update lastAgentHash here; the patch going up will cause the agent prop to update, firing SYNC 1 if needed
    }
  }, [nodes, agent, onPatch]);

  // Add neon grid style
  const gridColor = "rgba(6, 182, 212, 0.05)"; // cyan faint

  return (
    <div className="w-full h-full bg-zinc-950 relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodesDelete={onNodesDelete}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        className="agent-react-flow"
        minZoom={0.5}
        maxZoom={1.5}
        connectionLineType={ConnectionLineType.SmoothStep}
      >
        <Background variant={BackgroundVariant.Dots} gap={24} size={1} color={gridColor} style={{ backgroundColor: '#09090b' }} />
        <Controls className="fill-zinc-400 stroke-zinc-400 bg-zinc-900 border-zinc-800" />
        <MiniMap 
          nodeColor={(node) => {
            if (node.type === 'agentLLM') return '#06b6d4';
            if (node.type === 'agentTrigger') return '#a855f7';
            if (node.type === 'agentTool') return '#10b981';
            return '#52525b';
          }}
          maskColor="rgba(9, 9, 11, 0.8)"
          className="bg-zinc-900 border-zinc-800"
        />
      </ReactFlow>

      {/* Sync Badge overlay */}
      <div className="absolute top-4 left-4 flex gap-2">
        <div className="px-3 py-1.5 rounded-full bg-zinc-900/60 backdrop-blur-md border border-zinc-800/60 flex items-center gap-2 shadow-lg">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider">Live Sync Enabled</span>
        </div>
      </div>
    </div>
  );
}
