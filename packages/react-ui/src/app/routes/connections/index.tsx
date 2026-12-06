import React, { useState } from 'react';
import { Check, RefreshCw, Key, Shield, ArrowRight, Slack, Mail, CreditCard, Database, FileText } from 'lucide-react';

const availableIntegrations = [
  {
    id: 'gmail',
    name: 'Google Workspace',
    icon: Mail,
    color: 'text-red-600 bg-red-50',
    description: 'Connect Gmail, Calendar, and Drive for autonomous email handling and scheduling.',
    status: 'connected',
    lastSync: '2 minutes ago',
  },
  {
    id: 'slack',
    name: 'Slack',
    icon: Slack,
    color: 'text-indigo-600 bg-indigo-50',
    description: 'Trigger workflows and send alerts directly to your team Slack channels.',
    status: 'disconnected',
    lastSync: null,
  },
  {
    id: 'stripe',
    name: 'Stripe',
    icon: CreditCard,
    color: 'text-violet-600 bg-violet-50',
    description: 'Process invoices, monitor payments, and trigger actions based on transactions.',
    status: 'disconnected',
    lastSync: null,
  },
  {
    id: 'notion',
    name: 'Notion',
    icon: FileText,
    color: 'text-slate-800 bg-slate-100',
    description: 'Sync AI knowledge base and read/write to your Notion workspaces securely.',
    status: 'connected',
    lastSync: '1 hour ago',
  },
  {
    id: 'postgresql',
    name: 'PostgreSQL',
    icon: Database,
    color: 'text-blue-600 bg-blue-50',
    description: 'Direct, secure native connection to your internal databases. End-to-end encrypted.',
    status: 'disconnected',
    lastSync: null,
  }
];

export function AppConnectionsPage() {
  const [connecting, setConnecting] = useState<string | null>(null);

  const handleConnect = async (id: string) => {
    setConnecting(id);
    try {
      await fetch(`/api/v1/app-connections/${id}/authorize`, { method: 'POST' });
    } catch {
      // Backend endpoint not available yet; OAuth flow will be implemented in a future phase
    } finally {
      setConnecting(null);
    }
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-8 bg-[#F7F5F0] font-sans min-h-[calc(100vh-64px)]">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-[#0D0D0D] mb-2 tracking-tight">Integrations Hub</h1>
        <p className="text-sm font-medium text-gray-500 max-w-2xl">
          Connect native 1st-party applications to empower your NeoTrix AI agents with real-world capabilities. All connections are secured with strict OAuth 2.0 per-agent scoping.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {availableIntegrations.map((app) => (
          <div key={app.id} className="bg-white border border-gray-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${app.color}`}>
                  <app.icon className="w-6 h-6" />
                </div>
                {app.status === 'connected' ? (
                  <span className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider bg-green-50 text-green-700 px-2.5 py-1 rounded-full border border-green-200">
                    <Check className="w-3 h-3" /> Connected
                  </span>
                ) : (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full border border-gray-200">
                    Disconnected
                  </span>
                )}
              </div>
              <h3 className="text-lg font-bold text-[#0D0D0D] mb-2">{app.name}</h3>
              <p className="text-sm text-gray-500 leading-relaxed min-h-[60px]">
                {app.description}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between">
              {app.status === 'connected' ? (
                <>
                  <span className="text-xs font-medium text-gray-400 flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5" /> {app.lastSync}
                  </span>
                  <button aria-label={`Revoke ${app.name} connection`} className="text-[10px] font-bold text-gray-400 hover:text-red-500 transition-colors uppercase tracking-wider px-2 py-1 rounded hover:bg-red-50">
                    Revoke
                  </button>
                </>
              ) : (
                <>
                  <span className="text-xs font-medium text-gray-400 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" /> OAuth 2.0
                  </span>
                  <button 
                    onClick={() => handleConnect(app.id)}
                    disabled={connecting === app.id}
                    className="flex items-center gap-2 text-xs font-bold bg-[#0D0D0D] text-[#F7F5F0] px-4 py-2 rounded-lg hover:bg-[#C94F2C] transition-colors disabled:opacity-50"
                  >
                    {connecting === app.id ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <>Connect <ArrowRight className="w-3.5 h-3.5" /></>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        ))}

        {/* Custom API / Webhook Card */}
        <div className="bg-[#0D0D0D] border border-gray-800 p-6 rounded-2xl shadow-sm flex flex-col justify-between text-[#F7F5F0]">
          <div>
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-gray-800 text-white">
                <Key className="w-6 h-6" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-800 text-gray-300 px-2.5 py-1 rounded-full border border-gray-700">
                Advanced
              </span>
            </div>
            <h3 className="text-lg font-bold mb-2">Custom Integration</h3>
            <p className="text-sm text-gray-400 leading-relaxed min-h-[60px]">
              Need something custom? Connect native external APIs using custom Access Tokens and NeoTrix Webhooks.
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-gray-800 flex items-center justify-between">
             <span className="text-xs font-medium text-gray-500 flex items-center gap-1.5">
               REST / GraphQL
             </span>
             <button className="flex items-center gap-2 text-xs font-bold bg-white text-[#0D0D0D] px-4 py-2 rounded-lg hover:opacity-90 transition-opacity">
                Setup Credentials <ArrowRight className="w-3.5 h-3.5" />
             </button>
          </div>
        </div>

      </div>
    </div>
  );
}
