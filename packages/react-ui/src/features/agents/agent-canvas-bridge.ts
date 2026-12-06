import { Node, Edge } from '@xyflow/react';
import { AgentConfigPatch } from './agent-tool-protocol';
import { NeotrixAgent } from './use-agent-builder';

// We import from useAgentBuilder actually:
// import { NeotrixAgent } from './use-agent-builder'; 
// import { AgentConfigPatch } from './agent-tool-protocol';

// Re-implement hash logic to track sync status
export function hashAgentConfig(agent: Partial<NeotrixAgent>): string {
    const payload = JSON.stringify({
        role: agent.role ?? '',
        systemPrompt: agent.systemPrompt ?? '',
        model: agent.model ?? 'openai/gpt-4o-mini',
        temperature: agent.temperature ?? 0.7,
        skills: [...(agent.skills ?? [])].sort(),
        triggers: agent.triggers ?? [],
    });
    
    let hash = 0;
    for (let i = 0; i < payload.length; i++) {
        const char = payload.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit int
    }
    return Math.abs(hash).toString(16);
}

const START_X = 250;
const START_Y = 100;
const Y_SPACING = 150;

export const agentCanvasBridge = {
  /**
   * Direction 1: Agent → Canvas
   * Deterministic projection of DB state into visual nodes
   */
  agentToNodes(agent: any): { nodes: Node[]; edges: Edge[] } {
    const nodes: Node[] = [];
    const edges: Edge[] = [];
    let currentY = START_Y;

    // 1. Trigger Node
    const hasCron = agent.triggers?.some((t: any) => t.type === 'scheduled');
    const triggerId = hasCron ? 'trigger_cron_1' : 'trigger_manual_1';
    
    nodes.push({
      id: triggerId,
      type: 'agentTrigger',
      position: { x: START_X, y: currentY },
      data: { 
        label: hasCron ? 'Scheduled Run' : 'Manual Trigger',
        type: hasCron ? 'cron' : 'manual'
      },
    });

    currentY += Y_SPACING;
    let lastId = triggerId;

    // 2. LLM Node (Brain)
    const llmId = 'llm_think_node';
    nodes.push({
      id: llmId,
      type: 'agentLLM',
      position: { x: START_X, y: currentY },
      data: {
        label: 'Cognitive Engine',
        model: agent.model,
      },
    });

    edges.push({
      id: `e-${lastId}-${llmId}`,
      source: lastId,
      target: llmId,
      animated: true,
      style: { stroke: '#06b6d4', strokeWidth: 2 }
    });

    currentY += Y_SPACING;
    lastId = llmId;

    // 3. Tool Nodes (Skills)
    if (agent.skills && agent.skills.length > 0) {
      const routerId = 'tool_router';
      nodes.push({
        id: routerId,
        type: 'agentRouter',
        position: { x: START_X, y: currentY },
        data: { label: 'Tool Router' }
      });
      
      edges.push({
        id: `e-${lastId}-${routerId}`,
        source: lastId,
        target: routerId,
        animated: true,
        style: { stroke: '#06b6d4', strokeDasharray: '5 5' }
      });

      currentY += Y_SPACING;
      
      const TOOL_WIDTH = 200;
      const totalWidth = agent.skills.length * TOOL_WIDTH;
      let currentX = START_X - (totalWidth / 2) + (TOOL_WIDTH / 2);

      agent.skills.forEach((skill: string) => {
        const toolId = `tool_${skill.replace(/[^a-zA-Z0-9]/g, '_')}`;
        
        nodes.push({
          id: toolId,
          type: 'agentTool',
          position: { x: currentX, y: currentY },
          data: { label: skill, skill }
        });

        edges.push({
          id: `e-${routerId}-${toolId}`,
          source: routerId,
          target: toolId,
          animated: true,
          style: { stroke: '#10b981' }
        });

        edges.push({
          id: `e-${toolId}-${llmId}-return`,
          source: toolId,
          target: llmId,
          animated: true,
          style: { stroke: '#10b981', strokeDasharray: '4 4', opacity: 0.5 }
        });

        currentX += TOOL_WIDTH;
      });
    }

    return { nodes, edges };
  },

  /**
   * Direction 2: Canvas → Agent
   */
  nodesToAgentPatch(nodes: Node[], prev: any): any {
    const patch: any = {};
    
    // Reverse extract skills
    const toolNodes = nodes.filter(n => n.type === 'agentTool');
    const skills = toolNodes.map(n => n.data.skill as string).filter(Boolean);
    
    const currentSkills = [...(prev.skills || [])].sort();
    const newSkills = [...skills].sort();
    
    if (JSON.stringify(currentSkills) !== JSON.stringify(newSkills)) {
      patch.skills = skills;
    }

    // Reverse extract model from LLM node
    const llmNode = nodes.find(n => n.type === 'agentLLM');
    if (llmNode && llmNode.data.model && llmNode.data.model !== prev.model) {
      patch.model = llmNode.data.model as string;
    }
    
    // Reverse extract triggers
    const cronTrigger = nodes.find(n => n.type === 'agentTrigger' && n.data.type === 'cron');
    const triggers: any[] = [];
    if (cronTrigger) triggers.push({ type: 'scheduled', config: {} });
    else triggers.push({ type: 'manual', config: {} });
    
    const prevTriggerTypes = (prev.triggers || []).map((t: any) => t.type).sort();
    const newTriggerTypes = triggers.map(t => t.type).sort();
    
    if (JSON.stringify(prevTriggerTypes) !== JSON.stringify(newTriggerTypes)) {
      patch.triggers = triggers;
    }

    return patch;
  }

};
