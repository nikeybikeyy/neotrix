import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useSocket } from '@/components/socket-provider';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import {
    Plus, Search, LayoutGrid, LayoutList, ChevronDown, 
    Clock, Zap, CheckCircle2, XCircle, Sparkles,
    ArrowUp, ArrowRight, ArrowDown, Play, Eye, MoreHorizontal, Loader2,
    Activity, Timer, Cpu, AlertTriangle, Terminal
} from 'lucide-react';

// ─── Types ───────────────────────────────────────────────────────────
type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'COMPLETED' | 'CANCELED';
type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';
type DensityMode = 'compact' | 'comfortable';

interface AgentTask {
    id: string;
    projectId: string;
    agentId: string;
    title: string;
    description?: string;
    status: TaskStatus;
    priority: TaskPriority;
    inputData?: any;
    outputData?: any;
    linkedRunId?: string;
    created: string;
    updated: string;
    dueDate?: string;
}

interface ExecutionEvent {
    type: string;
    timestamp: string;
    step?: string;
    tool?: string;
    args?: any;
    result?: string;
    content?: string;
    error?: string;
    selected?: string;
    reason?: string;
    estimatedCost?: number;
}

interface TaskExecutionState {
    events: ExecutionEvent[];
    model?: string;
    status: 'idle' | 'running' | 'success' | 'failed';
    stepCount: number;
    startTime?: number;
    lastEventTime?: number;
}

interface ActivityEntry {
    id: string;
    type: string;
    taskTitle?: string;
    taskId?: string;
    detail: string;
    timestamp: string;
}

interface Column {
    id: TaskStatus;
    label: string;
    icon: React.ReactNode;
    color: string;
    glow: string;
}

// ─── Constants ───────────────────────────────────────────────────────
const COLUMNS: Column[] = [
    { id: 'TODO',        label: 'To Do',        icon: <Clock className="w-3.5 h-3.5" />,         color: 'from-zinc-500/20 to-zinc-600/10',  glow: 'rgba(161,161,170,0.15)' },
    { id: 'IN_PROGRESS', label: 'In Progress',  icon: <Zap className="w-3.5 h-3.5" />,           color: 'from-amber-500/20 to-orange-600/10', glow: 'rgba(245,158,11,0.15)' },
    { id: 'IN_REVIEW',   label: 'In Review',    icon: <Eye className="w-3.5 h-3.5" />,           color: 'from-blue-500/20 to-cyan-600/10',  glow: 'rgba(59,130,246,0.15)' },
    { id: 'COMPLETED',   label: 'Done',         icon: <CheckCircle2 className="w-3.5 h-3.5" />,  color: 'from-emerald-500/20 to-green-600/10', glow: 'rgba(16,185,129,0.15)' },
    { id: 'CANCELED',    label: 'Canceled',     icon: <XCircle className="w-3.5 h-3.5" />,       color: 'from-red-500/20 to-rose-600/10',   glow: 'rgba(239,68,68,0.15)' },
];

const PRIORITY_ICON: Record<TaskPriority, React.ReactNode> = {
    HIGH:   <ArrowUp   className="w-3 h-3 text-red-400" />,
    MEDIUM: <ArrowRight className="w-3 h-3 text-amber-400" />,
    LOW:    <ArrowDown className="w-3 h-3 text-blue-400" />,
};

const EVENT_ICONS: Record<string, React.ReactNode> = {
    llm_step:        <Cpu className="w-2.5 h-2.5 text-violet-400" />,
    tool_call:       <Terminal className="w-2.5 h-2.5 text-amber-400" />,
    tool_result:     <CheckCircle2 className="w-2.5 h-2.5 text-emerald-400" />,
    execution_error: <AlertTriangle className="w-2.5 h-2.5 text-red-400" />,
    model_routing:   <Activity className="w-2.5 h-2.5 text-blue-400" />,
    final_output:    <Sparkles className="w-2.5 h-2.5 text-violet-400" />,
};

function getSpeedIndicator(latencyMs: number) {
    if (latencyMs < 2000) return { label: '⚡', cls: 'text-emerald-400', tooltip: 'Fast' };
    if (latencyMs < 8000) return { label: '⏱', cls: 'text-amber-400', tooltip: 'Medium' };
    return { label: '🐢', cls: 'text-red-400', tooltip: 'Slow' };
}

function getEventLabel(ev: ExecutionEvent) {
    if (ev.type === 'llm_step') return ev.step || ev.content?.substring(0, 40) || 'LLM processing…';
    if (ev.type === 'tool_call') return `→ ${ev.tool}()`;
    if (ev.type === 'tool_result') return `✓ ${ev.tool} returned`;
    if (ev.type === 'execution_error') return `✕ ${ev.error?.substring(0, 40)}`;
    if (ev.type === 'model_routing') return `Router → ${ev.selected}`;
    if (ev.type === 'final_output') return 'Execution complete';
    return ev.type;
}

let globalAgentId = '';

// ═══════════════════════════════════════════════════════════════════════
// KANBAN BOARD - Execution-Aware (Phase 10.5)
// ═══════════════════════════════════════════════════════════════════════
export const KanbanBoard: React.FC = () => {
    // ─── State ───────────────────────────────────────────────────────
    const [tasks, setTasks] = useState<AgentTask[]>([]);
    const [loading, setLoading] = useState(true);
    const [agents, setAgents] = useState<any[]>([]);
    const [selectedAgentId, setSelectedAgentId] = useState('');
    const [density, setDensity] = useState<DensityMode>('comfortable');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTaskIds, setSelectedTaskIds] = useState<Set<string>>(new Set());
    const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
    const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(null);
    const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
    const [editingField, setEditingField] = useState<'title' | 'description' | null>(null);
    const [editValue, setEditValue] = useState('');
    const [showCreateInColumn, setShowCreateInColumn] = useState<TaskStatus | null>(null);
    const [newTaskTitle, setNewTaskTitle] = useState('');
    const [newTaskPriority, setNewTaskPriority] = useState<TaskPriority>('MEDIUM');
    const [inspectorTask, setInspectorTask] = useState<AgentTask | null>(null);
    const [showActivityFeed, setShowActivityFeed] = useState(true);

    // Execution tracking per taskId
    const [execState, setExecState] = useState<Record<string, TaskExecutionState>>({});
    const [activityFeed, setActivityFeed] = useState<ActivityEntry[]>([]);

    const socket = useSocket();
    const boardRef = useRef<HTMLDivElement>(null);
    const createInputRef = useRef<HTMLInputElement>(null);
    const editInputRef = useRef<HTMLInputElement>(null);
    const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

    // ─── Fetch Agents ────────────────────────────────────────────────
    useEffect(() => {
        (async () => {
            try {
                const data = await api.get<any[]>('/v1/neotrix/agents');
                setAgents(data || []);
                if (data?.length && !selectedAgentId) {
                    setSelectedAgentId(data[0].id);
                    globalAgentId = data[0].id;
                }
            } catch { /* silent */ }
        })();
    }, []);

    // ─── Fetch Tasks ─────────────────────────────────────────────────
    useEffect(() => {
        if (!selectedAgentId) return;
        globalAgentId = selectedAgentId;
        setLoading(true);
        (async () => {
            try {
                const data = await api.get<AgentTask[]>(`/v1/neotrix/tasks?agentId=${selectedAgentId}`);
                setTasks(data || []);
            } catch { setTasks([]); }
            finally { setLoading(false); }
        })();
    }, [selectedAgentId]);

    // ─── WebSocket: Task CRUD ────────────────────────────────────────
    useEffect(() => {
        if (!socket) return;
        const onCreated = (task: AgentTask) => {
            setTasks(prev => prev.find(t => t.id === task.id) ? prev : [...prev, task]);
            addActivity('task_created', task.title, task.id, `Task "${task.title}" created`);
        };
        const onUpdated = (task: AgentTask) => {
            setTasks(prev => prev.map(t => t.id === task.id ? task : t));
            addActivity('task_updated', task.title, task.id, `Task moved to ${task.status}`);
        };
        socket.on('AGENT_TASK_CREATED', onCreated);
        socket.on('AGENT_TASK_UPDATED', onUpdated);
        return () => {
            socket.off('AGENT_TASK_CREATED', onCreated);
            socket.off('AGENT_TASK_UPDATED', onUpdated);
        };
    }, [socket]);

    // ─── WebSocket: Execution Events (PHASE 10.5) ────────────────────
    useEffect(() => {
        if (!socket) return;
        const onExecEvent = (data: any) => {
            const { taskId, runId, type, timestamp, ...rest } = data;
            if (!taskId) return;

            const ev: ExecutionEvent = { type, timestamp, ...rest };

            setExecState(prev => {
                const state = prev[taskId] || { events: [], status: 'idle', stepCount: 0 };
                const events = [...state.events, ev].slice(-20); // Keep last 20
                const stepCount = state.stepCount + 1;
                const startTime = state.startTime || Date.now();
                const lastEventTime = Date.now();

                let status: TaskExecutionState['status'] = 'running';
                let model = state.model;

                if (type === 'model_routing') model = rest.selected;
                if (type === 'final_output') status = 'success';
                if (type === 'execution_error') status = 'failed';

                return { ...prev, [taskId]: { events, model, status, stepCount, startTime, lastEventTime } };
            });

            // Activity feed
            const task = tasks.find(t => t.id === taskId);
            if (type === 'tool_call') {
                addActivity('tool_call', task?.title, taskId, `Tool ${rest.tool}() invoked`);
            } else if (type === 'tool_result') {
                addActivity('tool_result', task?.title, taskId, `Tool ${rest.tool} returned`);
            } else if (type === 'execution_error') {
                addActivity('execution_error', task?.title, taskId, `Error: ${(rest.error || '').substring(0, 50)}`);
            } else if (type === 'final_output') {
                addActivity('final_output', task?.title, taskId, `Execution completed`);
            }

            // Auto-scroll to the card
            setTimeout(() => {
                const cardEl = cardRefs.current[taskId];
                if (cardEl) cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 100);
        };

        socket.on('AGENT_TASK_EXECUTION', onExecEvent);
        return () => { socket.off('AGENT_TASK_EXECUTION', onExecEvent); };
    }, [socket, tasks]);

    // ─── Activity Feed Helper ────────────────────────────────────────
    const addActivity = useCallback((type: string, taskTitle?: string, taskId?: string, detail: string = '') => {
        setActivityFeed(prev => [
            { id: `${Date.now()}-${Math.random()}`, type, taskTitle, taskId, detail, timestamp: new Date().toISOString() },
            ...prev
        ].slice(0, 50));
    }, []);

    // ─── Filtered Tasks ──────────────────────────────────────────────
    const filteredTasks = useMemo(() => {
        if (!searchQuery.trim()) return tasks;
        const q = searchQuery.toLowerCase();
        return tasks.filter(t => t.title.toLowerCase().includes(q) || (t.description || '').toLowerCase().includes(q));
    }, [tasks, searchQuery]);

    const tasksByColumn = useMemo(() => {
        const map: Record<TaskStatus, AgentTask[]> = { TODO: [], IN_PROGRESS: [], IN_REVIEW: [], COMPLETED: [], CANCELED: [] };
        filteredTasks.forEach(t => { if (map[t.status]) map[t.status].push(t); });
        return map;
    }, [filteredTasks]);

    // ─── Optimistic Update ───────────────────────────────────────────
    const updateTaskOptimistic = useCallback(async (taskId: string, patch: Partial<AgentTask>) => {
        const prevTasks = [...tasks];
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...patch } : t));
        try { await api.patch(`/v1/neotrix/tasks/${taskId}`, patch); }
        catch { setTasks(prevTasks); toast.error('Update failed — rolled back'); }
    }, [tasks]);

    // ─── Create Task ─────────────────────────────────────────────────
    const createTask = useCallback(async (status: TaskStatus) => {
        if (!newTaskTitle.trim()) return;
        const optimisticTask: AgentTask = {
            id: `temp-${Date.now()}`, projectId: '', agentId: globalAgentId, title: newTaskTitle.trim(),
            status, priority: newTaskPriority, created: new Date().toISOString(), updated: new Date().toISOString(),
        };
        setTasks(prev => [...prev, optimisticTask]);
        setNewTaskTitle(''); setShowCreateInColumn(null);
        try {
            const created = await api.post<AgentTask>(`/v1/neotrix/tasks`, { agentId: globalAgentId, title: optimisticTask.title, priority: optimisticTask.priority, status });
            setTasks(prev => prev.map(t => t.id === optimisticTask.id ? created : t));
        } catch { setTasks(prev => prev.filter(t => t.id !== optimisticTask.id)); toast.error('Failed to create task'); }
    }, [newTaskTitle, newTaskPriority]);

    // ─── DnD ─────────────────────────────────────────────────────────
    const handleDragStart = (e: React.DragEvent, taskId: string) => { setDraggedTaskId(taskId); e.dataTransfer.effectAllowed = 'move'; };
    const handleDragOver = (e: React.DragEvent, colId: TaskStatus) => { e.preventDefault(); setDragOverColumn(colId); };
    const handleDragLeave = () => setDragOverColumn(null);
    const handleDrop = async (e: React.DragEvent, targetCol: TaskStatus) => {
        e.preventDefault(); setDragOverColumn(null);
        if (!draggedTaskId) return;
        const task = tasks.find(t => t.id === draggedTaskId);
        if (task && task.status !== targetCol) await updateTaskOptimistic(draggedTaskId, { status: targetCol });
        setDraggedTaskId(null);
    };

    // ─── Inline Edit ─────────────────────────────────────────────────
    const startEdit = (task: AgentTask, field: 'title' | 'description') => {
        setEditingTaskId(task.id); setEditingField(field);
        setEditValue(field === 'title' ? task.title : (task.description || ''));
        setTimeout(() => editInputRef.current?.focus(), 50);
    };
    const commitEdit = async () => {
        if (!editingTaskId || !editingField) return;
        await updateTaskOptimistic(editingTaskId, { [editingField]: editValue });
        setEditingTaskId(null); setEditingField(null);
    };
    const cancelEdit = () => { setEditingTaskId(null); setEditingField(null); };

    // ─── Multi-Select ────────────────────────────────────────────────
    const toggleSelect = (taskId: string, additive: boolean) => {
        setSelectedTaskIds(prev => { const next = new Set(additive ? prev : []); if (next.has(taskId)) next.delete(taskId); else next.add(taskId); return next; });
    };
    const bulkUpdateStatus = async (status: TaskStatus) => {
        for (const id of Array.from(selectedTaskIds)) await updateTaskOptimistic(id, { status });
        setSelectedTaskIds(new Set());
    };

    // ─── Keyboard Shortcuts ──────────────────────────────────────────
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;
            if (e.key === 'c' || e.key === 'C') { e.preventDefault(); setShowCreateInColumn('TODO'); setTimeout(() => createInputRef.current?.focus(), 100); }
            if (e.key === 'Escape') { setShowCreateInColumn(null); cancelEdit(); setSelectedTaskIds(new Set()); setInspectorTask(null); }
            if (e.key === '1') setDensity('compact');
            if (e.key === '2') setDensity('comfortable');
            if (e.key === 'a' || e.key === 'A') setShowActivityFeed(prev => !prev);
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    const isCompact = density === 'compact';

    return (
        <div ref={boardRef} className="flex flex-col h-full w-full overflow-hidden select-none" style={{ background: 'var(--bg-primary)' }}>
            {/* ══════ TOP BAR ══════ */}
            <div className="shrink-0 px-6 pt-5 pb-4 flex items-center gap-4" style={{ borderBottom: '1px solid var(--border)' }}>
                <div className="flex-1 min-w-0">
                    <h1 className="text-xl font-bold tracking-tight flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                        <Sparkles className="w-5 h-5 text-violet-400" /> Agent Tasks
                    </h1>
                    <p className="text-xs text-zinc-500 mt-0.5">
                        {tasks.length} tasks · {tasks.filter(t => t.status === 'IN_PROGRESS').length} active
                        {Object.values(execState).filter(e => e.status === 'running').length > 0 &&
                            <span className="ml-2 text-amber-400 animate-pulse">● {Object.values(execState).filter(e => e.status === 'running').length} executing</span>
                        }
                    </p>
                </div>

                <select value={selectedAgentId} onChange={e => setSelectedAgentId(e.target.value)}
                    className="appearance-none bg-zinc-800/60 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-zinc-300 pr-7 focus:outline-none focus:ring-1 focus:ring-violet-500/50">
                    {agents.map(a => <option key={a.id} value={a.id}>{a.name || a.role || 'Agent'}</option>)}
                </select>

                <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                    <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Search tasks…"
                        className="bg-zinc-800/60 border border-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-300 w-48 focus:outline-none focus:ring-1 focus:ring-violet-500/50 placeholder:text-zinc-600" />
                </div>

                <div className="flex items-center gap-1 bg-zinc-800/40 rounded-lg border border-white/5 p-0.5">
                    <button onClick={() => setDensity('compact')} className={`p-1.5 rounded-md transition-all ${isCompact ? 'bg-violet-600/20 text-violet-400' : 'text-zinc-500 hover:text-zinc-300'}`} title="Compact (1)">
                        <LayoutList className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => setDensity('comfortable')} className={`p-1.5 rounded-md transition-all ${!isCompact ? 'bg-violet-600/20 text-violet-400' : 'text-zinc-500 hover:text-zinc-300'}`} title="Comfortable (2)">
                        <LayoutGrid className="w-3.5 h-3.5" />
                    </button>
                </div>

                <button onClick={() => setShowActivityFeed(p => !p)}
                    className={`p-1.5 rounded-lg border transition-all ${showActivityFeed ? 'bg-violet-600/20 border-violet-500/30 text-violet-400' : 'border-white/5 text-zinc-500 hover:text-zinc-300'}`}
                    title="Activity Feed (A)">
                    <Activity className="w-3.5 h-3.5" />
                </button>

                {selectedTaskIds.size > 0 && (
                    <div className="flex items-center gap-2 bg-violet-900/30 border border-violet-500/20 rounded-lg px-3 py-1.5">
                        <span className="text-xs text-violet-300 font-medium">{selectedTaskIds.size} selected</span>
                        <button onClick={() => bulkUpdateStatus('COMPLETED')} className="text-xs text-emerald-400 hover:text-emerald-300 font-medium">✓ Done</button>
                        <button onClick={() => bulkUpdateStatus('CANCELED')} className="text-xs text-red-400 hover:text-red-300 font-medium">✕ Cancel</button>
                        <button onClick={() => setSelectedTaskIds(new Set())} className="text-xs text-zinc-400 hover:text-white ml-1">Clear</button>
                    </div>
                )}
            </div>

            {/* ══════ MAIN CONTENT ══════ */}
            <div className="flex-1 flex overflow-hidden">
                {/* Board Columns */}
                {loading ? (
                    <div className="flex-1 flex items-center justify-center"><Loader2 className="w-8 h-8 text-violet-400 animate-spin" /></div>
                ) : (
                    <div className="flex-1 flex gap-4 overflow-x-auto p-5 pb-6">
                        {COLUMNS.map(col => {
                            const colTasks = tasksByColumn[col.id];
                            const isOver = dragOverColumn === col.id;
                            return (
                                <div key={col.id}
                                    className={`flex flex-col min-w-[280px] w-[280px] shrink-0 rounded-xl border transition-all duration-200 ${isOver ? 'border-violet-500/40 bg-violet-900/10 scale-[1.01]' : 'border-white/5 bg-zinc-900/30'}`}
                                    style={isOver ? { boxShadow: `0 0 24px ${col.glow}` } : undefined}
                                    onDragOver={e => handleDragOver(e, col.id)} onDragLeave={handleDragLeave} onDrop={e => handleDrop(e, col.id)}>

                                    {/* Column Header */}
                                    <div className={`flex items-center justify-between px-3 py-2.5 border-b border-white/5 rounded-t-xl bg-gradient-to-r ${col.color}`}>
                                        <div className="flex items-center gap-2 text-zinc-300">
                                            {col.icon}
                                            <span className="text-xs font-semibold uppercase tracking-wider">{col.label}</span>
                                            <span className="text-[10px] bg-white/10 text-zinc-400 px-1.5 py-0.5 rounded-full font-medium">{colTasks.length}</span>
                                        </div>
                                        <button onClick={() => { setShowCreateInColumn(col.id); setTimeout(() => createInputRef.current?.focus(), 100); }}
                                            className="p-1 rounded-md text-zinc-500 hover:text-violet-400 hover:bg-violet-500/10 transition-all"><Plus className="w-3.5 h-3.5" /></button>
                                    </div>

                                    {/* Column Body */}
                                    <div className="flex-1 overflow-y-auto p-2 space-y-1.5 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/5">
                                        {/* Inline Create */}
                                        {showCreateInColumn === col.id && (
                                            <div className="bg-zinc-800/80 border border-violet-500/30 rounded-lg p-2.5 space-y-2">
                                                <input ref={createInputRef} value={newTaskTitle} onChange={e => setNewTaskTitle(e.target.value)}
                                                    onKeyDown={e => { if (e.key === 'Enter') createTask(col.id); if (e.key === 'Escape') setShowCreateInColumn(null); }}
                                                    placeholder="Task title…" autoFocus
                                                    className="w-full bg-zinc-900/60 border border-white/10 rounded-md px-2.5 py-1.5 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:ring-1 focus:ring-violet-500/50" />
                                                <div className="flex items-center gap-2">
                                                    <select value={newTaskPriority} onChange={e => setNewTaskPriority(e.target.value as TaskPriority)}
                                                        className="bg-zinc-900/60 border border-white/10 rounded-md px-2 py-1 text-[10px] text-zinc-400 focus:outline-none">
                                                        <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option>
                                                    </select>
                                                    <div className="flex-1" />
                                                    <button onClick={() => setShowCreateInColumn(null)} className="text-[10px] text-zinc-500 hover:text-zinc-300">Cancel</button>
                                                    <button onClick={() => createTask(col.id)} className="text-[10px] text-violet-400 hover:text-violet-300 font-semibold">Create</button>
                                                </div>
                                            </div>
                                        )}

                                        {/* Task Cards */}
                                        {colTasks.map(task => {
                                            const isSelected = selectedTaskIds.has(task.id);
                                            const isDragging = draggedTaskId === task.id;
                                            const isEditing = editingTaskId === task.id;
                                            const exec = execState[task.id];
                                            const isExecuting = exec?.status === 'running';
                                            const execDone = exec?.status === 'success';
                                            const execFailed = exec?.status === 'failed';
                                            const latency = exec?.startTime && exec?.lastEventTime ? exec.lastEventTime - exec.startTime : 0;
                                            const speed = latency > 0 ? getSpeedIndicator(latency) : null;
                                            const recentEvents = (exec?.events || []).slice(-3);

                                            return (
                                                <div key={task.id}
                                                    ref={el => { cardRefs.current[task.id] = el; }}
                                                    draggable onDragStart={e => handleDragStart(e, task.id)} onDragEnd={() => setDraggedTaskId(null)}
                                                    onClick={e => { if (e.ctrlKey || e.metaKey) toggleSelect(task.id, true); else setInspectorTask(task); }}
                                                    className={`group relative rounded-lg border transition-all duration-150 cursor-grab active:cursor-grabbing ${
                                                        isDragging ? 'opacity-40 scale-95' :
                                                        isSelected ? 'border-violet-500/50 bg-violet-900/15 ring-1 ring-violet-500/20' :
                                                        isExecuting ? 'border-amber-500/30 bg-amber-900/5' :
                                                        execFailed ? 'border-red-500/30 bg-red-900/5 animate-[shake_0.3s_ease-in-out]' :
                                                        execDone ? 'border-emerald-500/20 bg-emerald-900/5' :
                                                        'border-white/5 bg-zinc-800/50 hover:border-white/10 hover:bg-zinc-800/70'
                                                    } ${isCompact ? 'px-2.5 py-1.5' : 'px-3 py-2.5'}`}>

                                                    {/* Execution Progress Bar */}
                                                    {isExecuting && (
                                                        <div className="absolute top-0 left-0 right-0 h-[2px] rounded-t-lg overflow-hidden bg-zinc-700/30">
                                                            <div className="h-full bg-gradient-to-r from-amber-400 via-orange-400 to-amber-400 animate-[progress_2s_ease-in-out_infinite] rounded-full"
                                                                style={{ width: `${Math.min(95, (exec?.stepCount || 1) * 15)}%`, transition: 'width 0.5s ease-out' }} />
                                                        </div>
                                                    )}
                                                    {execDone && <div className="absolute top-0 left-0 right-0 h-[2px] bg-emerald-500 rounded-t-lg" />}
                                                    {execFailed && <div className="absolute top-0 left-0 right-0 h-[2px] bg-red-500 rounded-t-lg" />}

                                                    {/* Running Pulse Bar */}
                                                    {isExecuting && <div className="absolute -left-px top-2 bottom-2 w-[3px] rounded-full bg-amber-400 animate-pulse" />}

                                                    <div className="flex items-start gap-2">
                                                        <div className="mt-0.5 shrink-0">{PRIORITY_ICON[task.priority]}</div>
                                                        <div className="flex-1 min-w-0">
                                                            {isEditing && editingField === 'title' ? (
                                                                <input ref={editInputRef} value={editValue} onChange={e => setEditValue(e.target.value)}
                                                                    onKeyDown={e => { if (e.key === 'Enter') commitEdit(); if (e.key === 'Escape') cancelEdit(); }}
                                                                    onBlur={commitEdit} autoFocus
                                                                    className="w-full bg-transparent border-b border-violet-500/50 text-xs text-white focus:outline-none py-0.5" />
                                                            ) : (
                                                                <p className={`text-xs font-medium text-zinc-200 leading-snug truncate ${isCompact ? '' : 'mb-0.5'}`}
                                                                    onDoubleClick={() => startEdit(task, 'title')}>{task.title}</p>
                                                            )}
                                                        </div>

                                                        {/* Model + Speed Badges */}
                                                        <div className="shrink-0 flex items-center gap-1">
                                                            {exec?.model && (
                                                                <span className="text-[8px] bg-blue-500/10 text-blue-400 px-1 py-0.5 rounded font-mono truncate max-w-[60px]"
                                                                    title={exec.model}>{exec.model.split('/').pop()}</span>
                                                            )}
                                                            {speed && <span className="text-[10px]" title={speed.tooltip}>{speed.label}</span>}
                                                        </div>
                                                    </div>

                                                    {/* Mini Timeline (last 2-3 events) */}
                                                    {!isCompact && recentEvents.length > 0 && (
                                                        <div className="mt-2 space-y-0.5">
                                                            {recentEvents.map((ev, i) => (
                                                                <div key={i} className="flex items-center gap-1.5 text-[9px] text-zinc-500">
                                                                    {EVENT_ICONS[ev.type] || <Activity className="w-2.5 h-2.5 text-zinc-600" />}
                                                                    <span className="truncate">{getEventLabel(ev)}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {/* Card Footer */}
                                                    {!isCompact && (
                                                        <div className="flex items-center gap-2 mt-2 pt-1.5 border-t border-white/[0.03]">
                                                            {isExecuting && (
                                                                <span className="text-[9px] text-amber-400 font-medium flex items-center gap-1 animate-pulse">
                                                                    <Loader2 className="w-2.5 h-2.5 animate-spin" /> Running
                                                                </span>
                                                            )}
                                                            {execDone && <span className="text-[9px] text-emerald-400 font-medium">✓ Complete</span>}
                                                            {execFailed && <span className="text-[9px] text-red-400 font-medium">✕ Failed</span>}
                                                            {exec?.stepCount && exec.stepCount > 0 && (
                                                                <span className="text-[9px] text-zinc-600">{exec.stepCount} steps</span>
                                                            )}
                                                            {task.linkedRunId && !exec && (
                                                                <span className="text-[9px] bg-violet-500/10 text-violet-400 px-1.5 py-0.5 rounded-full font-medium flex items-center gap-1">
                                                                    <Play className="w-2.5 h-2.5" /> Linked
                                                                </span>
                                                            )}
                                                            <span className="text-[9px] text-zinc-600 ml-auto">
                                                                {new Date(task.updated).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}

                                        {colTasks.length === 0 && !showCreateInColumn && (
                                            <div className="flex flex-col items-center justify-center py-8 text-zinc-600">
                                                <div className="w-10 h-10 rounded-xl bg-zinc-800/50 border border-white/5 flex items-center justify-center mb-2">{col.icon}</div>
                                                <span className="text-[10px]">No tasks</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* ══════ ACTIVITY FEED SIDEBAR ══════ */}
                {showActivityFeed && (
                    <div className="w-[280px] shrink-0 border-l border-white/5 bg-zinc-900/40 flex flex-col overflow-hidden">
                        <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2">
                            <Activity className="w-3.5 h-3.5 text-violet-400" />
                            <span className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">Activity</span>
                            <span className="text-[10px] bg-white/10 text-zinc-400 px-1.5 py-0.5 rounded-full ml-auto">{activityFeed.length}</span>
                        </div>
                        <div className="flex-1 overflow-y-auto p-3 space-y-2">
                            {activityFeed.length === 0 && (
                                <div className="text-center py-8 text-zinc-600 text-[10px]">No activity yet</div>
                            )}
                            {activityFeed.map(entry => (
                                <div key={entry.id} className="flex gap-2 text-[10px]">
                                    <div className="shrink-0 mt-0.5">
                                        {EVENT_ICONS[entry.type] || <Activity className="w-2.5 h-2.5 text-zinc-600" />}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-zinc-400 leading-snug">{entry.detail}</p>
                                        {entry.taskTitle && <p className="text-zinc-600 truncate">{entry.taskTitle}</p>}
                                        <p className="text-zinc-700 mt-0.5">{new Date(entry.timestamp).toLocaleTimeString()}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* ══════ INSPECTOR DRAWER ══════ */}
            {inspectorTask && (
                <div className="fixed inset-y-0 right-0 w-[420px] z-50 bg-zinc-900/95 backdrop-blur-xl border-l border-white/10 shadow-2xl flex flex-col animate-in slide-in-from-right duration-200"
                    onClick={e => e.stopPropagation()}>
                    <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
                        <h2 className="text-sm font-bold text-white truncate">{inspectorTask.title}</h2>
                        <button onClick={() => setInspectorTask(null)} className="text-zinc-500 hover:text-white p-1 rounded-lg hover:bg-white/5"><XCircle className="w-4 h-4" /></button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-5 space-y-5">
                        <div>
                            <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Status</label>
                            <select value={inspectorTask.status}
                                onChange={async e => { const ns = e.target.value as TaskStatus; await updateTaskOptimistic(inspectorTask.id, { status: ns }); setInspectorTask({ ...inspectorTask, status: ns }); }}
                                className="mt-1 w-full bg-zinc-800/60 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:ring-1 focus:ring-violet-500/50">
                                {COLUMNS.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Priority</label>
                            <select value={inspectorTask.priority}
                                onChange={async e => { const p = e.target.value as TaskPriority; await updateTaskOptimistic(inspectorTask.id, { priority: p }); setInspectorTask({ ...inspectorTask, priority: p }); }}
                                className="mt-1 w-full bg-zinc-800/60 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:ring-1 focus:ring-violet-500/50">
                                <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Description</label>
                            <textarea defaultValue={inspectorTask.description || ''}
                                onBlur={async e => { if (e.target.value !== (inspectorTask.description || '')) await updateTaskOptimistic(inspectorTask.id, { description: e.target.value }); }}
                                className="mt-1 w-full bg-zinc-800/60 border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-300 min-h-[80px] focus:outline-none focus:ring-1 focus:ring-violet-500/50 resize-none"
                                placeholder="Add details…" />
                        </div>

                        {/* Full Execution Timeline */}
                        {execState[inspectorTask.id] && (
                            <div>
                                <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Execution Timeline</label>
                                <div className="mt-1 space-y-1 max-h-[300px] overflow-y-auto">
                                    {execState[inspectorTask.id].events.map((ev, i) => (
                                        <div key={i} className="flex items-start gap-2 text-[10px] bg-zinc-800/40 rounded-md px-2 py-1.5 border border-white/[0.03]">
                                            <div className="shrink-0 mt-0.5">{EVENT_ICONS[ev.type] || <Activity className="w-2.5 h-2.5 text-zinc-500" />}</div>
                                            <div className="flex-1 min-w-0">
                                                <span className="text-zinc-300">{getEventLabel(ev)}</span>
                                                <span className="text-zinc-600 ml-2">{new Date(ev.timestamp).toLocaleTimeString()}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {inspectorTask.linkedRunId && (
                            <div>
                                <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Linked Execution</label>
                                <div className="mt-1 bg-zinc-800/60 border border-violet-500/20 rounded-lg px-3 py-2.5 flex items-center gap-2">
                                    <Play className="w-3.5 h-3.5 text-violet-400" />
                                    <span className="text-xs text-violet-300 font-mono truncate">{inspectorTask.linkedRunId}</span>
                                </div>
                            </div>
                        )}
                        {inspectorTask.outputData && (
                            <div>
                                <label className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold">Output Data</label>
                                <pre className="mt-1 bg-zinc-800/60 border border-white/10 rounded-lg px-3 py-2 text-[10px] text-emerald-400 font-mono overflow-auto max-h-48">
                                    {JSON.stringify(inspectorTask.outputData, null, 2)}
                                </pre>
                            </div>
                        )}
                        <div className="flex gap-4 text-[10px] text-zinc-600">
                            <span>Created {new Date(inspectorTask.created).toLocaleDateString()}</span>
                            <span>Updated {new Date(inspectorTask.updated).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Keyboard Hint */}
            <div className="shrink-0 px-6 py-2 border-t border-white/5 flex items-center gap-4 text-[10px] text-zinc-600">
                <span><kbd className="px-1.5 py-0.5 bg-zinc-800 border border-white/10 rounded text-zinc-400 font-mono">C</kbd> Create</span>
                <span><kbd className="px-1.5 py-0.5 bg-zinc-800 border border-white/10 rounded text-zinc-400 font-mono">Esc</kbd> Close</span>
                <span><kbd className="px-1.5 py-0.5 bg-zinc-800 border border-white/10 rounded text-zinc-400 font-mono">A</kbd> Activity</span>
                <span><kbd className="px-1.5 py-0.5 bg-zinc-800 border border-white/10 rounded text-zinc-400 font-mono">1</kbd>/<kbd className="px-1.5 py-0.5 bg-zinc-800 border border-white/10 rounded text-zinc-400 font-mono">2</kbd> Density</span>
                <span>Double-click to edit · <kbd className="px-1.5 py-0.5 bg-zinc-800 border border-white/10 rounded text-zinc-400 font-mono">Ctrl+Click</kbd> Multi-select</span>
            </div>

            {/* CSS Animation Keyframes */}
            <style>{`
                @keyframes progress {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
                @keyframes shake {
                    0%, 100% { transform: translateX(0); }
                    25% { transform: translateX(-3px); }
                    75% { transform: translateX(3px); }
                }
            `}</style>
        </div>
    );
};
