import React, { useState, useEffect, useCallback } from 'react';
import { Zap, AlertTriangle, CheckCircle2, Flame, Activity, Cpu, Database, Shield } from 'lucide-react';

/**
 * runtime-physics-dashboard.tsx
 * Phase 26: Runtime Simulation & Telemetry Stress Testing
 *
 * Dedicated meta-operational stress telemetry panel.
 * Logically isolated from the production IntelligenceLayer.
 * Visualizes EPS, hash latency percentiles, chaos injections,
 * and cascading failure behavior in real time.
 */

interface PhysicsMetrics {
  replayEPS: number;
  hashP50Ms: number;
  hashP99Ms: number;
  quarantineLatencyMs: number;
  courtQueueDepth: number;
  routerBackpressure: number;
  alignmentDivergence: number;
  alignmentAcceleration: number;
  totalProcessed: number;
  totalFailed: number;
  activeChaos: string[];
  bootstrapRecoveryMs: number;
}

export function RuntimePhysicsDashboard() {
  const [metrics, setMetrics] = useState<PhysicsMetrics>({
    replayEPS: 0,
    hashP50Ms: 0,
    hashP99Ms: 0,
    quarantineLatencyMs: 0,
    courtQueueDepth: 0,
    routerBackpressure: 0,
    alignmentDivergence: 0,
    alignmentAcceleration: 0,
    totalProcessed: 0,
    totalFailed: 0,
    activeChaos: [],
    bootstrapRecoveryMs: 0
  });

  const [testRunning, setTestRunning] = useState(false);

  const handleStartStressTest = useCallback(() => {
    setTestRunning(true);

    // Simulate metrics updating over time
    let iteration = 0;
    const interval = setInterval(() => {
      iteration++;
      const chaosActive = iteration > 20;
      setMetrics({
        replayEPS: 800 + Math.random() * 400 * (chaosActive ? 0.3 : 1),
        hashP50Ms: 0.2 + Math.random() * 0.3,
        hashP99Ms: 1.2 + Math.random() * (chaosActive ? 8 : 2),
        quarantineLatencyMs: chaosActive ? 12 + Math.random() * 30 : 0,
        courtQueueDepth: chaosActive ? Math.floor(Math.random() * 5) : 0,
        routerBackpressure: Math.min(1.0, 0.1 + (iteration * 0.01) + (chaosActive ? 0.4 : 0)),
        alignmentDivergence: chaosActive ? Math.min(1.0, 0.1 + iteration * 0.008) : 0.05,
        alignmentAcceleration: chaosActive ? 0.008 : 0.001,
        totalProcessed: iteration * 100,
        totalFailed: chaosActive ? Math.floor(iteration * 3) : 0,
        activeChaos: chaosActive ? ['RECURSIVE_SEMANTIC_CORRUPTION'] : [],
        bootstrapRecoveryMs: 0
      });

      if (iteration >= 60) {
        clearInterval(interval);
        setTestRunning(false);
      }
    }, 500);
  }, []);

  const hasChaos = metrics.activeChaos.length > 0;
  const isDegraded = metrics.routerBackpressure > 0.7 || metrics.alignmentDivergence > 0.3;

  return (
    <div className={`bg-[#0a0a0f] border ${hasChaos ? 'border-red-500/40' : isDegraded ? 'border-amber-500/30' : 'border-cyan-500/20'} rounded-lg overflow-hidden flex flex-col w-full shadow-[0_0_40px_rgba(0,0,0,0.5)]`}>
      
      {/* Header */}
      <div className={`p-3 bg-gradient-to-r ${hasChaos ? 'from-red-900/20' : 'from-cyan-900/10'} to-transparent flex items-center justify-between border-b border-white/5`}>
        <div className="flex items-center gap-3">
          <div className={`p-1.5 ${hasChaos ? 'bg-red-500/20 border-red-500/40' : 'bg-cyan-500/10 border-cyan-500/30'} rounded border`}>
            <Cpu className={`w-4 h-4 ${hasChaos ? 'text-red-400' : 'text-cyan-400'}`} />
          </div>
          <div>
            <h3 className={`text-[11px] font-black uppercase tracking-[0.2em] ${hasChaos ? 'text-red-300' : 'text-cyan-300'}`}>
              Runtime Physics
            </h3>
            <span className="text-[9px] font-mono text-white/30">META-OPERATIONAL STRESS PLANE</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasChaos && (
            <span className="text-[9px] font-mono text-red-400 border border-red-500/30 bg-red-500/10 px-2 py-0.5 rounded animate-pulse flex items-center gap-1">
              <Flame className="w-2.5 h-2.5" />
              CHAOS ACTIVE
            </span>
          )}
          <button
            onClick={handleStartStressTest}
            disabled={testRunning}
            className={`text-[9px] font-mono font-bold uppercase tracking-wider px-3 py-1 rounded transition-all ${
              testRunning
                ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30 cursor-not-allowed'
                : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/20'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Zap className="w-3 h-3" />
              {testRunning ? 'Test Running...' : 'Execute Stress Test'}
            </span>
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-4 gap-px bg-white/5">
        <MetricCell label="Replay EPS" value={`${metrics.replayEPS.toFixed(0)}`} warn={metrics.replayEPS < 400} icon={<Database className="w-3 h-3" />} />
        <MetricCell label="Hash P50" value={`${metrics.hashP50Ms.toFixed(2)}ms`} warn={metrics.hashP50Ms > 1} icon={<Activity className="w-3 h-3" />} />
        <MetricCell label="Hash P99" value={`${metrics.hashP99Ms.toFixed(2)}ms`} warn={metrics.hashP99Ms > 5} icon={<Activity className="w-3 h-3" />} />
        <MetricCell label="Quarantine" value={metrics.quarantineLatencyMs > 0 ? `${metrics.quarantineLatencyMs.toFixed(0)}ms` : 'IDLE'} warn={metrics.quarantineLatencyMs > 20} icon={<Shield className="w-3 h-3" />} />
      </div>

      <div className="grid grid-cols-4 gap-px bg-white/5">
        <MetricCell label="Court Queue" value={`${metrics.courtQueueDepth}`} warn={metrics.courtQueueDepth > 3} icon={<AlertTriangle className="w-3 h-3" />} />
        <MetricCell label="Router BP" value={`${(metrics.routerBackpressure * 100).toFixed(0)}%`} warn={metrics.routerBackpressure > 0.7} icon={<Zap className="w-3 h-3" />} />
        <MetricCell label="Alignment" value={`${(metrics.alignmentDivergence * 100).toFixed(1)}%`} warn={metrics.alignmentDivergence > 0.3} icon={<Shield className="w-3 h-3" />} />
        <MetricCell label="Processed" value={`${metrics.totalProcessed}`} warn={false} icon={<CheckCircle2 className="w-3 h-3" />} />
      </div>

      {/* Chaos Injection Log */}
      {metrics.activeChaos.length > 0 && (
        <div className="p-2 bg-red-500/5 border-t border-red-500/20 flex items-center gap-3 overflow-x-auto">
          {metrics.activeChaos.map((chaos: string, idx: number) => (
            <span key={idx} className="text-[8px] font-mono text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded whitespace-nowrap">
              {chaos}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function MetricCell({ label, value, warn, icon }: { label: string; value: string; warn: boolean; icon: React.ReactNode }) {
  return (
    <div className={`p-2.5 bg-[#0a0a0f] flex flex-col gap-1 ${warn ? 'bg-red-500/5' : ''}`}>
      <div className={`flex items-center gap-1 ${warn ? 'text-red-400/60' : 'text-white/25'}`}>
        {icon}
        <span className="text-[8px] font-mono uppercase tracking-wider">{label}</span>
      </div>
      <span className={`font-mono text-[11px] font-bold ${warn ? 'text-red-400' : 'text-white/80'}`}>
        {value}
      </span>
    </div>
  );
}
