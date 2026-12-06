import React, { useState } from 'react';
import { Plug, X, CheckCircle2, Loader2, Plus } from 'lucide-react';

export function McpConnectButton({ mini }: { mini?: boolean }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [token, setToken] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [connected, setConnected] = useState(false);

  const handleConnect = () => {
    if (!url.trim()) return;
    setConnecting(true);
    setTimeout(() => {
      setConnecting(false);
      setConnected(true);
      setTimeout(() => {
        setOpen(false);
        setConnected(false);
        setUrl('');
        setToken('');
      }, 1500);
    }, 1500);
  };

  if (mini) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full flex items-center justify-center gap-1.5 py-2 mt-2 rounded-lg border border-dashed border-white/10 hover:border-white/20 text-[10px] text-white/30 hover:text-white/60 transition-all"
      >
        <Plus size={10} /> Add MCP Server
      </button>
    );
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-violet-500/30 transition-all text-xs font-medium text-white/60 hover:text-white"
      >
        <Plug size={14} />
        Connect MCP
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-[400px] bg-[#0B0C10] border border-white/10 rounded-2xl shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                  <Plug size={14} className="text-violet-400" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">Connect MCP Server</h3>
                  <p className="text-[10px] text-white/30">One-click like signing in with Google</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="text-white/30 hover:text-white/60">
                <X size={16} />
              </button>
            </div>

            {connected ? (
              <div className="px-6 py-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto">
                  <CheckCircle2 size={24} className="text-emerald-400" />
                </div>
                <p className="text-sm font-medium text-white">Connected!</p>
                <p className="text-xs text-white/40">MCP server is now available to your agents.</p>
              </div>
            ) : (
              <div className="px-6 py-6 space-y-4">
                <p className="text-xs text-white/40 leading-relaxed">
                  Enter your MCP server details below. This works like OAuth — paste the URL and token provided by your MCP host.
                </p>
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] font-medium text-white/30 uppercase tracking-wider block mb-1.5">Server URL</label>
                    <input
                      type="text"
                      value={url}
                      onChange={e => setUrl(e.target.value)}
                      placeholder="https://mcp.example.com"
                      className="w-full bg-black border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-white/15 focus:outline-none focus:border-violet-500/40"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-medium text-white/30 uppercase tracking-wider block mb-1.5">API Token</label>
                    <input
                      type="password"
                      value={token}
                      onChange={e => setToken(e.target.value)}
                      placeholder="nt-mcp-..."
                      className="w-full bg-black border border-white/10 rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-white/15 focus:outline-none focus:border-violet-500/40"
                    />
                  </div>
                </div>
                <button
                  onClick={handleConnect}
                  disabled={!url.trim() || connecting}
                  className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-all"
                >
                  {connecting ? (
                    <><Loader2 size={14} className="animate-spin" /> Connecting...</>
                  ) : (
                    <><Plug size={14} /> Connect MCP Server</>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
