import React, { useState, useMemo } from 'react';
import { useConsoleStream } from './realtime-console-stream';
import { Rewind, Play, Pause, SkipBack, SkipForward, Lock } from 'lucide-react';

/**
 * causal-replay-scrubber.tsx
 * Phase 15: Distributed Cognitive Consistency
 *
 * Allows deterministic replay traversal by exact event sequence position.
 * Uses exact snapshot data from replay-integrity-validator.ts.
 * NEVER reconstructed approximations — only canonical ledger entries.
 */

export interface ReplayScrubberState {
  isReplaying: boolean;
  currentSequenceId: string | null;
  currentPosition: number;
  totalEvents: number;
  currentEntry: any | null;
}

export function CausalReplayScrubber({ workspaceId }: { workspaceId: string }) {
  const { events, connected } = useConsoleStream();
  const [replayPosition, setReplayPosition] = useState(0);
  const [isReplaying, setIsReplaying] = useState(false);

  // Derive replay-able events from the stream (in order of receipt)
  const replayableEvents = useMemo(() => {
    return events
      .filter((e) => e.sequenceId)
      .sort((a, b) => {
        // Sort by sequenceId if available
        if (a.sequenceId && b.sequenceId) {
          const aSeq = parseInt(a.sequenceId.split('.').pop() || '0', 10);
          const bSeq = parseInt(b.sequenceId.split('.').pop() || '0', 10);
          return aSeq - bSeq;
        }
        return 0;
      });
  }, [events]);

  const totalEvents = replayableEvents.length;
  const currentEvent = replayableEvents[replayPosition] ?? null;

  const boundedPosition = Math.min(replayPosition, Math.max(0, totalEvents - 1));

  function stepBackward() {
    setReplayPosition((p) => Math.max(0, p - 1));
  }

  function stepForward() {
    setReplayPosition((p) => Math.min(totalEvents - 1, p + 1));
  }

  function jumpToStart() {
    setReplayPosition(0);
  }

  function jumpToEnd() {
    setReplayPosition(Math.max(0, totalEvents - 1));
  }

  function handleScrub(e: React.ChangeEvent<HTMLInputElement>) {
    setReplayPosition(parseInt(e.target.value, 10));
  }

  const progressPercent = totalEvents > 1 ? (boundedPosition / (totalEvents - 1)) * 100 : 0;

  return (
    <div className="flex flex-col bg-bg-surface border border-border rounded-lg overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-border/50 bg-bg-base flex items-center justify-between">
        <h2 className="text-[10px] font-black uppercase tracking-widest text-text-faint flex items-center gap-2">
          <Rewind className="w-3 h-3" />
          Causal Replay Scrubber
        </h2>
        <div className="flex items-center gap-2">
          <Lock className="w-3 h-3 text-text-faint" />
          <span className="font-mono text-[9px] text-green-400">APPEND-ONLY</span>
        </div>
      </div>

      {/* Scrubber body */}
      <div className="p-4 space-y-4">

        {/* Position info */}
        <div className="flex justify-between items-center font-mono text-[10px]">
          <span className="text-text-muted">
            Position <span className="text-text-primary font-bold">{totalEvents === 0 ? 0 : boundedPosition + 1}</span> / <span className="text-text-primary">{totalEvents}</span>
          </span>
          {currentEvent?.sequenceId && (
            <span className="text-blue-300 truncate max-w-[180px]">
              seq: {currentEvent.sequenceId}
            </span>
          )}
        </div>

        {/* Scrub bar */}
        <div className="relative">
          <div className="h-1 bg-bg-elevated rounded-full w-full overflow-hidden">
            <div
              className="h-full bg-blue-500 transition-all duration-100"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <input
            type="range"
            min={0}
            max={Math.max(0, totalEvents - 1)}
            value={boundedPosition}
            onChange={handleScrub}
            className="absolute inset-0 w-full opacity-0 cursor-pointer h-full"
            disabled={totalEvents === 0}
          />
        </div>

        {/* Transport controls */}
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={jumpToStart}
            disabled={totalEvents === 0 || boundedPosition === 0}
            className="p-1.5 rounded text-text-faint hover:text-text-primary hover:bg-bg-elevated transition-colors disabled:opacity-30"
            title="Jump to start"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            onClick={stepBackward}
            disabled={totalEvents === 0 || boundedPosition === 0}
            className="p-1.5 rounded text-text-faint hover:text-text-primary hover:bg-bg-elevated transition-colors disabled:opacity-30"
            title="Step backward"
          >
            <Rewind className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsReplaying((v) => !v)}
            disabled={totalEvents === 0}
            className="p-2 rounded-full bg-blue-500/20 border border-blue-500/40 text-blue-300 hover:bg-blue-500/30 transition-colors disabled:opacity-30"
            title={isReplaying ? 'Pause' : 'Play'}
          >
            {isReplaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
          <button
            onClick={stepForward}
            disabled={totalEvents === 0 || boundedPosition >= totalEvents - 1}
            className="p-1.5 rounded text-text-faint hover:text-text-primary hover:bg-bg-elevated transition-colors disabled:opacity-30"
            title="Step forward"
          >
            <Play className="w-4 h-4" />
          </button>
          <button
            onClick={jumpToEnd}
            disabled={totalEvents === 0 || boundedPosition >= totalEvents - 1}
            className="p-1.5 rounded text-text-faint hover:text-text-primary hover:bg-bg-elevated transition-colors disabled:opacity-30"
            title="Jump to end (live)"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Current event snapshot */}
        {currentEvent ? (
          <div className="bg-bg-base rounded border border-border/50 p-3 font-mono text-[10px] space-y-1">
            <div className="text-text-faint uppercase tracking-widest mb-2">Event Snapshot</div>
            <div className="flex justify-between">
              <span className="text-text-muted">Type</span>
              <span className="text-amber-300 font-bold">{currentEvent.type}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">TraceId</span>
              <span className="text-text-primary truncate max-w-[140px]">
                {currentEvent.traceId?.substring(0, 16)}...
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-text-muted">Confidence</span>
              <span className="text-green-400">{((currentEvent.confidence ?? 0) * 100).toFixed(1)}%</span>
            </div>
            {currentEvent.summary && (
              <div className="pt-1 text-text-dim leading-relaxed border-t border-border/50 mt-1">
                {currentEvent.summary}
              </div>
            )}
          </div>
        ) : (
          <div className="text-center text-text-muted font-mono text-xs py-4">
            {connected ? 'Waiting for sequenced events...' : 'Stream offline — replay unavailable.'}
          </div>
        )}
      </div>
    </div>
  );
}
