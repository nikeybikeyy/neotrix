import React, { useState } from 'react';
import { KanbanBoard } from '@/features/tasks/components/kanban-board';
import { ApprovalsDashboard } from '@/features/approvals/approvals-dashboard';
import { LayoutGrid, ShieldAlert } from 'lucide-react';

export const TasksPage = () => {
    const [activeTab, setActiveTab] = useState<'board' | 'approvals'>('board');

    return (
        <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', background: 'var(--bg-primary)' }}>
            {/* Top Navigation Tabs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 24px', borderBottom: '1px solid var(--border)', background: 'var(--bg-elevated)' }}>
                <button 
                    onClick={() => setActiveTab('board')}
                    style={{
                        display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 'var(--radius)', fontSize: 14, fontWeight: 500, transition: 'all 0.2s', border: '1px solid',
                        ...(activeTab === 'board' 
                            ? { background: 'var(--violet-light)', color: 'var(--violet)', borderColor: 'var(--violet-light)' }
                            : { background: 'transparent', color: 'var(--text-muted)', borderColor: 'transparent', cursor: 'pointer' })
                    }}
                >
                    <LayoutGrid size={16} /> Board
                </button>
                <button 
                    onClick={() => setActiveTab('approvals')}
                    style={{
                        display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px', borderRadius: 'var(--radius)', fontSize: 14, fontWeight: 500, transition: 'all 0.2s', border: '1px solid',
                        ...(activeTab === 'approvals' 
                            ? { background: 'var(--amber-light)', color: 'var(--amber)', borderColor: 'var(--amber-light)' }
                            : { background: 'transparent', color: 'var(--text-muted)', borderColor: 'transparent', cursor: 'pointer' })
                    }}
                >
                    <ShieldAlert size={16} /> Waiting Approvals
                </button>
            </div>

            {/* Tab Content */}
            <div style={{ flex: 1, overflow: 'hidden' }}>
                {activeTab === 'board' ? <KanbanBoard /> : <ApprovalsDashboard />}
            </div>
        </div>
    );
};
