import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { SSEClientTransport } from '@modelcontextprotocol/sdk/client/sse.js';

export class MCPClient {
  private client: Client;
  private transport: SSEClientTransport;

  constructor(serverUrl: string) {
    this.transport = new SSEClientTransport(new URL(serverUrl));
    this.client = new Client({ name: 'neotrix-os', version: '1.0.0' }, { capabilities: {} });
    // connection is usually async, but this wraps the intent
    this.client.connect(this.transport).catch(console.error);
  }

  async getTools() {
    return await this.client.listTools();
  }

  async execute(name: string, args: any) {
    return await this.client.callTool({ name, arguments: args });
  }
}

export async function getMCPToolsForAgent(agentId: string) {
  // In a real system, query the DB for agent's custom MCP servers
  // Here we instantiate clients for whatever their config requires
  return [];
}
