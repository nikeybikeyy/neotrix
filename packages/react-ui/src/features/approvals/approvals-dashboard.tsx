import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useSocket } from '@/components/socket-provider';
import { 
    AlertTriangle, Check, CheckCircle2, ChevronRight, Clock, Fingerprint,
    Loader2, MessageSquareText, Play, ShieldAlert, User, X
} from 'lucide-react';
import { toast } from 'sonner';

interface PendingApproval {
    id: string;
    agentId: string;
    status: string;
    waitingPayload: {
        question: string;
        options?: string[];
        requiresApproval?: boolean;
    };
    agent: {
        id: string;
        name: string;
        role: string;
        avatarUrl?: string;
    };
    updated: string;
}

export const ApprovalsDashboard = () => {
    const [approvals, setApprovals] = useState<PendingApproval[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRun, setSelectedRun] = useState<PendingApproval | null>(null);

    const [submitting, setSubmitting] = useState(false);
    const [feedback, setFeedback] = useState('');
    const socket = useSocket();

    const fetchApprovals = async () => {
        setLoading(true);
        try {
            const data = await api.get<PendingApproval[]>('/v1/approvals/pending');
            setApprovals(data || []);
        } catch (error) {
            toast.error('Failed to load pending approvals');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchApprovals();
    }, []);

    // Enterprise Live Reloading: Auto-fetch approvals if any run hits the 'waiting' state
    useEffect(() => {
        if (!socket) return;
        const reload = () => fetchApprovals();
        socket.on('AGENT_TASK_EXECUTION', reload);
        socket.on('AGENT_TASK_UPDATED', reload);
        return () => {
            socket.off('AGENT_TASK_EXECUTION', reload);
            socket.off('AGENT_TASK_UPDATED', reload);
        };
    }, [socket]);

    const handleSubmit = async (decision: 'approve' | 'reject', option?: string) => {
        if (!selectedRun) return;
        setSubmitting(true);
        try {
            await api.post(`/v1/runs/${selectedRun.id}/resume`, {
                decision,
                payload: { feedback, selectedOption: option },
                idempotencyKey: `hitl_${Date.now()}`
            });
            toast.success(`Run successfully ${decision}d`);
            setApprovals(prev => prev.filter(r => r.id !== selectedRun.id));
            setSelectedRun(null);
            setFeedback('');
        } catch (error) {
            toast.error('Failed to submit decision');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center h-full w-full">
                <Loader2 className="w-8 h-8 text-violet-500 animate-spin" />
            </div>
        );
    }

    if (approvals.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center h-full w-full text-zinc-500">
                <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-1">You're all caught up!</h3>
                <p className="text-sm">No agents are currently blocked awaiting your input.</p>
            </div>
        );
    }

    return (
        <div className="flex h-[calc(100vh-64px)] w-full overflow-hidden">
            {/* Left Hand List */}
            <div className="w-[350px] shrink-0 border-r border-white/5 flex flex-col bg-zinc-900/30">
                <div className="px-5 py-4 border-b border-white/5 flex items-center justify-between">
                    <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-amber-400" /> Action Required
                    </h2>
                    <span className="text-[10px] uppercase font-bold text-black bg-amber-400 px-2 py-0.5 rounded-full">
                        {approvals.length} pending
                    </span>
                </div>
                
                <div className="flex-1 overflow-y-auto p-3 space-y-2 relative scrollbar-thin scrollbar-thumb-white/10">
                    {approvals.map(approval => (
                        <div 
                            key={approval.id}
                            onClick={() => setSelectedRun(approval)}
                            className={`p-4 rounded-xl border cursor-pointer transition-all ${
                                selectedRun?.id === approval.id 
                                    ? 'bg-violet-900/20 border-violet-500/50 ring-1 ring-violet-500/30 shadow-[0_0_20px_rgba(139,92,246,0.1)]' 
                                    : 'bg-zinc-800/40 border-white/5 hover:border-white/10 hover:bg-zinc-800/60'
                            }`}
                        >
                            <div className="flex items-start gap-3">
                                <div className="relative">
                                    {approval.agent.avatarUrl ? (
                                        <img src={approval.agent.avatarUrl} className="w-10 h-10 rounded-full object-cover border border-white/10" />
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center border border-white/10">
                                            <span className="text-white font-bold">{approval.agent.name.substring(0, 2).toUpperCase()}</span>
                                        </div>
                                    )}
                                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-amber-500 rounded-full flex items-center justify-center ring-2 ring-zinc-900 shadow">
                                        <Loader2 className="w-3 h-3 text-white animate-spin" />
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-sm font-semibold text-white truncate">{approval.agent.name}</h3>
                                    <p className="text-[10px] text-amber-400 font-medium">Awaiting input</p>
                                    <p className="text-[11px] text-zinc-500 mt-1 line-clamp-1">{approval.waitingPayload?.question}</p>
                                    <div className="flex items-center gap-2 mt-2">
                                        <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                                            <Clock className="w-3 h-3" /> {new Date(approval.updated).toLocaleTimeString()}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Right Hand Detail / Inspector */}
            <div className="flex-1 flex flex-col bg-zinc-950/20 relative overflow-hidden">
                {!selectedRun ? (
                    <div className="flex-1 flex items-center justify-center text-zinc-600">
                        Select a pending approval from the queue to view details.
                    </div>
                ) : (
                    <div className="flex-1 flex flex-col">
                        <div className="px-8 pt-8 pb-6 border-b border-white/5 bg-gradient-to-b from-violet-500/5 to-transparent">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="bg-amber-500/20 text-amber-400 p-2 rounded-xl">
                                    <ShieldAlert className="w-6 h-6" />
                                </div>
                                <div>
                                    <h1 className="text-xl font-bold text-white">Agent Paused Execution</h1>
                                    <p className="text-sm text-zinc-400">{selectedRun.agent.name} requires your input to continue</p>
                                </div>
                            </div>

                            <div className="bg-zinc-900/60 border border-white/10 rounded-2xl p-6 relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-1 h-full bg-amber-500 rounded-l-2xl" />
                                <h3 className="text-lg font-medium text-white flex items-center gap-2">
                                    Ask from Agent:
                                </h3>
                                <p className="mt-3 text-zinc-300 leading-relaxed text-sm">
                                    {selectedRun.waitingPayload.question}
                                </p>
                            </div>
                        </div>

                        <div className="flex-1 p-8 overflow-y-auto w-full max-w-4xl mx-auto">
                            {/* Options if provided */}
                            {selectedRun.waitingPayload.options && selectedRun.waitingPayload.options.length > 0 && (
                                <div className="mb-8">
                                    <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4">Select an Option</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                        {selectedRun.waitingPayload.options.map((opt, i) => (
                                            <button 
                                                key={i}
                                                onClick={() => handleSubmit('approve', opt)}
                                                disabled={submitting}
                                                className="flex items-center justify-between p-4 rounded-xl border border-white/10 bg-white/[0.02] hover:bg-violet-500/10 hover:border-violet-500/50 transition-all group text-left"
                                            >
                                                <span className="text-sm font-medium text-white">{opt}</span>
                                                <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-violet-400 transition-colors" />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Standard Approve / Reject if explicitly a boolean request */}
                            {selectedRun.waitingPayload.requiresApproval && (!selectedRun.waitingPayload.options || selectedRun.waitingPayload.options.length === 0) && (
                                <div className="mb-8">
                                    <div className="flex gap-4">
                                        <button 
                                            onClick={() => handleSubmit('reject')}
                                            disabled={submitting}
                                            className="flex-1 py-3 px-4 bg-red-500/5 border border-red-500/20 hover:bg-red-500/10 text-red-500 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2"
                                        >
                                            <X className="w-4 h-4" /> REJECT
                                        </button>
                                        <button 
                                            onClick={() => handleSubmit('approve')}
                                            disabled={submitting}
                                            className="flex-1 py-3 px-4 bg-emerald-500 hover:bg-emerald-400 text-black rounded-xl font-bold text-sm shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all flex items-center justify-center gap-2"
                                        >
                                            <Check className="w-4 h-4" /> APPROVE
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Open-ended Feedback */}
                            {(!selectedRun.waitingPayload.requiresApproval && (!selectedRun.waitingPayload.options || selectedRun.waitingPayload.options.length === 0)) && (
                                <div className="mb-8">
                                    <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider mb-4">Provide Input</h4>
                                    <textarea
                                        value={feedback}
                                        onChange={e => setFeedback(e.target.value)}
                                        placeholder="Type your response to the agent here..."
                                        className="w-full bg-zinc-900 border border-white/10 rounded-xl p-4 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-violet-500 min-h-[120px] resize-none"
                                    />
                                    <div className="flex justify-end mt-4">
                                        <button 
                                            onClick={() => handleSubmit('approve')}
                                            disabled={submitting || !feedback.trim()}
                                            className="px-6 py-2.5 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:hover:bg-violet-600 text-white text-sm font-bold rounded-lg shadow-[0_0_15px_rgba(139,92,246,0.3)] transition-all flex items-center gap-2"
                                        >
                                            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                                            Resume Execution
                                        </button>
                                    </div>
                                </div>
                            )}

                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
