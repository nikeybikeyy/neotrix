import React from 'react';
import { CognitiveThermalMonitor } from './CognitiveThermalMonitor';
import { RiskEscalationCenter } from './RiskEscalationCenter';
import { OperationalCoherenceIndicator } from './operational-coherence-indicator';
import { SynchronizationStateOverlay } from './synchronization-state-overlay';
import { ExecutionFragmentViewer } from './execution-fragment-viewer';
import { CognitionStabilityMeter } from './cognition-stability-meter';
import { RecoveryStateVisualizer } from './recovery-state-visualizer';
import { TemporalDivergenceMonitor } from './temporal-divergence-monitor';
import { FailoverTransitionViewer } from './failover-transition-viewer';
import { FederationTopologyViewer } from './federation-topology-viewer';
import { SovereignGovernancePanel } from './sovereign-governance-panel';
import { ConsensusReplicationMonitor } from './consensus-replication-monitor';
import { RegionalCoherenceMap } from './regional-coherence-map';
import { ContractVersionTracker } from './contract-version-tracker';
import { SemanticCalibrationMatrix } from './semantic-calibration-matrix';
import { SemanticConsensusDashboard } from './semantic-consensus-dashboard';
import { SemanticRecoveryTimeline } from './semantic-recovery-timeline';
import { ConstitutionalCourtDocket } from './constitutional-court-docket';
import { ConstitutionalEpochTimeline } from './constitutional-epoch-timeline';
import { CivilizationalStabilityIndex } from './civilizational-stability-index';
import { ExistentialForecastRadar } from './existential-forecast-radar';
import { AutonomousBootstrapConsole } from './autonomous-bootstrap-console';

export function IntelligenceLayer() {
  return (
    <div className="flex flex-col h-full bg-bg-base gap-px bg-border/50 overflow-y-auto">

      {/* Phase 25: Autonomous Bootstrap Console (Absolute Foundation) */}
      <div className="shrink-0 bg-bg-surface">
        <AutonomousBootstrapConsole />
      </div>
      
      {/* Phase 24: Existential Forecast Radar */}
      <div className="shrink-0 bg-bg-surface">
        <ExistentialForecastRadar />
      </div>

      {/* Phase 23: Civilizational Stability Index */}
      <div className="shrink-0 bg-bg-surface">
        <CivilizationalStabilityIndex />
      </div>

      {/* Phase 22: Constitutional Epoch Timeline (Absolute highest governance layer) */}
      <div className="shrink-0 bg-bg-surface">
        <ConstitutionalEpochTimeline />
      </div>

      {/*
        Phase 15: OperationalCoherenceIndicator is the highest-priority signal.
        Coherence failure invalidates every other metric on the panel.
      */}
      <div className="shrink-0 p-3 border-b border-border/50 bg-bg-surface flex items-center justify-between gap-2">
        <span className="text-[9px] font-bold uppercase tracking-widest text-text-faint">Coherence</span>
        <OperationalCoherenceIndicator />
      </div>

      {/* Phase 16: Cognition Stability — substrate-wide coherence confidence */}
      <div className="shrink-0 bg-bg-surface">
        <CognitionStabilityMeter />
      </div>

      {/* Phase 21: Semantic Constitutional Court Docket */}
      <div className="shrink-0 bg-bg-surface min-h-0">
        <ConstitutionalCourtDocket />
      </div>

      {/* Phase 20: Semantic Recovery Timeline (Only visible during active recovery) */}
      <div className="shrink-0 bg-bg-surface min-h-0">
        <SemanticRecoveryTimeline />
      </div>

      {/* Phase 17: Federation Topology */}
      <div className="shrink-0 bg-bg-surface">
        <FederationTopologyViewer />
      </div>

      {/* Phase 19: Semantic Consensus Dashboard */}
      <div className="shrink-0 bg-bg-surface min-h-0">
        <SemanticConsensusDashboard />
      </div>

      {/* Phase 18: Semantic Calibration Matrix */}
      <div className="shrink-0 bg-bg-surface min-h-0">
        <SemanticCalibrationMatrix />
      </div>

      {/* Phase 18: Contract Version Tracker */}
      <div className="shrink-0 bg-bg-surface min-h-0">
        <ContractVersionTracker />
      </div>

      {/* Phase 17: Sovereign Governance */}
      <div className="shrink-0 bg-bg-surface min-h-0">
        <SovereignGovernancePanel />
      </div>

      {/* Phase 17: Consensus Replication */}
      <div className="shrink-0 bg-bg-surface min-h-0">
        <ConsensusReplicationMonitor />
      </div>

      {/* Phase 17: Regional Coherence */}
      <div className="shrink-0 bg-bg-surface min-h-0">
        <RegionalCoherenceMap />
      </div>

      {/* Phase 16: Recovery state — failover orchestration progress */}
      <div className="shrink-0 bg-bg-surface">
        <RecoveryStateVisualizer />
      </div>

      {/* Sync state — collapsible stream health */}
      <div className="shrink-0 p-3 border-b border-border/50 bg-bg-surface">
        <SynchronizationStateOverlay />
      </div>

      {/* Risk escalation center — live risk exposures */}
      <div className="shrink-0 bg-bg-surface min-h-0">
        <RiskEscalationCenter />
      </div>

      {/* Phase 16: Temporal divergence — conflicting timeline recovery */}
      <div className="shrink-0 bg-bg-surface">
        <TemporalDivergenceMonitor />
      </div>

      {/* Phase 16: Provider failover transitions */}
      <div className="shrink-0 bg-bg-surface">
        <FailoverTransitionViewer />
      </div>

      {/* Execution fragment viewer — trace reconciliation state */}
      <div className="shrink-0 bg-bg-surface min-h-0">
        <ExecutionFragmentViewer />
      </div>

      {/* Thermal monitor */}
      <div className="shrink-0 bg-bg-surface min-h-0">
        <CognitiveThermalMonitor />
      </div>
    </div>
  );
}


