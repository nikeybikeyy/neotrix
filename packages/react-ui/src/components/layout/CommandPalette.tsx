import { useState, useEffect, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Bot, LayoutDashboard, Workflow, CheckSquare,
         Database, BarChart2, Puzzle, Settings, Plus } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'

interface PaletteItem {
  id: string
  label: string
  subtitle?: string
  icon: React.ReactNode
  action: () => void
  group: 'agents' | 'pages' | 'actions'
}

const PAGES: PaletteItem[] = [
  { id:'p-dashboard',    label:'Dashboard',    subtitle:'Your AI team overview', icon:<LayoutDashboard size={16}/>, action:()=>{}, group:'pages' },
  { id:'p-agents',       label:'All Agents',   subtitle:'Manage AI employees',   icon:<Bot size={16}/>, action:()=>{}, group:'pages' },
  { id:'p-workflows',    label:'Workflows',    subtitle:'Automation flows',      icon:<Workflow size={16}/>, action:()=>{}, group:'pages' },
  { id:'p-tasks',        label:'Tasks',        subtitle:'Unified task board',    icon:<CheckSquare size={16}/>, action:()=>{}, group:'pages' },
  { id:'p-crm',          label:'CRM',          subtitle:'Records and pipelines', icon:<Database size={16}/>, action:()=>{}, group:'pages' },
  { id:'p-analytics',    label:'Analytics',    subtitle:'Performance metrics',   icon:<BarChart2 size={16}/>, action:()=>{}, group:'pages' },
  { id:'p-integrations', label:'Integrations', subtitle:'Connect your tools',    icon:<Puzzle size={16}/>, action:()=>{}, group:'pages' },
  { id:'p-settings',     label:'Settings',     subtitle:'Account and workspace', icon:<Settings size={16}/>, action:()=>{}, group:'pages' },
]

const QUICK_ACTIONS = [
  { id:'a-new-agent',    label:'Create New Agent', icon:<Plus size={16}/>,     action:()=>{}, group:'actions' as const },
  { id:'a-new-workflow', label:'New Workflow',     icon:<Workflow size={16}/>, action:()=>{}, group:'actions' as const },
]

function fuzzyMatch(query: string, text: string): boolean {
  if (!query) return true
  const q = query.toLowerCase()
  const t = text.toLowerCase()
  if (t.includes(q)) return true
  let qi = 0
  for (let i = 0; i < t.length && qi < q.length; i++) {
    if (t[i] === q[qi]) qi++
  }
  return qi === q.length
}

interface CommandPaletteProps {
  onClose: () => void
}

export function CommandPalette({ onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)

  const { data: agentsData } = useQuery({
    queryKey: ['agents','command-palette'],
    queryFn: () => api.get<any>('/v1/neotrix/agents', { limit: 8 }),
  })
  const agents: any[] = agentsData?.data?.agents ?? []

  const doNav = useCallback((path: string) => {
    navigate(path)
    onClose()
  }, [navigate, onClose])

  const agentItems: PaletteItem[] = agents.map(a => ({
    id: `agent-${a.id}`,
    label: a.name,
    subtitle: a.role,
    icon: (
      <div style={{ width:24, height:24, borderRadius:6, background:'linear-gradient(135deg,#7B2FBE,#00E5CC)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, color:'#fff', fontFamily:"'Syne',sans-serif", fontWeight:800 }}>
        {a.name.charAt(0).toUpperCase()}
      </div>
    ),
    action: () => doNav(`/agents/${a.id}/chat`),
    group: 'agents' as const,
  }))

  const pageItemsWithActions: PaletteItem[] = PAGES.map(p => ({
    ...p,
    action: () => doNav(p.id.replace('p-','/')),
  }))

  const actionItemsWithActions: PaletteItem[] = QUICK_ACTIONS.map(a => ({
    ...a,
    action: a.id==='a-new-agent' ? () => doNav('/agents/create') : () => doNav('/workflows'),
  }))

  const allItems = [...agentItems, ...pageItemsWithActions, ...actionItemsWithActions]
  const filtered = allItems.filter(item => fuzzyMatch(query, item.label + ' ' + (item.subtitle ?? '')))

  const groups = [
    { key:'agents',  label:'My AI Team',   items:filtered.filter(i=>i.group==='agents') },
    { key:'pages',   label:'Pages',        items:filtered.filter(i=>i.group==='pages') },
    { key:'actions', label:'Quick Actions',items:filtered.filter(i=>i.group==='actions') },
  ].filter(g => g.items.length > 0)

  const flatFiltered = groups.flatMap(g => g.items)

  useEffect(() => { setSelectedIndex(0) }, [query])

  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 50) }, [])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key==='ArrowDown') { e.preventDefault(); setSelectedIndex(i => Math.min(i+1, flatFiltered.length-1)) }
      if (e.key==='ArrowUp')   { e.preventDefault(); setSelectedIndex(i => Math.max(i-1, 0)) }
      if (e.key==='Enter' && flatFiltered[selectedIndex]) { flatFiltered[selectedIndex].action() }
      if (e.key==='Escape') onClose()
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [flatFiltered, selectedIndex, onClose])

  let itemIndex = 0

  return (
    <div
      onClick={e => { if (e.target===e.currentTarget) onClose() }}
      style={{
        position:'fixed', inset:0, zIndex:300,
        background:'rgba(4,3,10,0.78)', backdropFilter:'blur(12px)',
        display:'flex', alignItems:'flex-start', justifyContent:'center',
        padding:'80px 16px 16px',
      }}
    >
      <div
        className="bounce-in"
        style={{
          width:'100%', maxWidth:'580px',
          background:'var(--s1)', border:'1px solid var(--br2)',
          borderRadius:'14px', overflow:'hidden',
          boxShadow:'0 32px 80px rgba(0,0,0,0.72), 0 0 0 1px rgba(123,47,190,0.08)',
        }}
      >
        {/* Search input */}
        <div style={{ display:'flex', alignItems:'center', gap:'10px', padding:'0 16px', height:'52px', borderBottom:'1px solid var(--br)' }}>
          <Search size={16} style={{ color:'var(--mt)', flexShrink:0 }} />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search agents, pages, actions..."
            style={{
              flex:1, height:'52px', background:'transparent', border:'none',
              fontSize:'15px', fontFamily:"'Space Grotesk',sans-serif",
              color:'var(--tx)', outline:'none',
            }}
          />
          <kbd style={{
            fontFamily:"'JetBrains Mono',monospace", fontSize:'10px', color:'var(--mt2)',
            background:'var(--s3)', border:'1px solid var(--br)', borderRadius:'4px',
            padding:'2px 6px', flexShrink:0,
          }}>ESC</kbd>
        </div>

        {/* Results */}
        <div style={{ maxHeight:'400px', overflowY:'auto' }}>
          {flatFiltered.length === 0 ? (
            <div style={{ padding:'32px 16px', textAlign:'center', color:'var(--mt)', fontSize:'14px', fontFamily:"'Space Grotesk',sans-serif" }}>
              No results for "{query}"
            </div>
          ) : (
            groups.map(group => (
              <div key={group.key}>
                <div style={{ padding:'10px 16px 4px', fontSize:'10px', fontFamily:"'Syne',sans-serif", fontWeight:700, color:'var(--mt2)', textTransform:'uppercase', letterSpacing:'1.2px' }}>
                  {group.label}
                </div>
                {group.items.map(item => {
                  const isSelected = itemIndex === selectedIndex
                  const currentIndex = itemIndex++
                  return (
                    <div
                      key={item.id}
                      onClick={() => item.action()}
                      onMouseEnter={() => setSelectedIndex(currentIndex)}
                      style={{
                        display:'flex', alignItems:'center', gap:'12px',
                        padding:'9px 16px', cursor:'pointer',
                        background: isSelected ? 'var(--s2)' : 'transparent',
                        transition:'background 0.08s',
                      }}
                    >
                      <div style={{ color:'var(--mt)', display:'flex', flexShrink:0 }}>
                        {item.icon}
                      </div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:'13px', color:'var(--tx)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                          {item.label}
                        </div>
                        {item.subtitle && (
                          <div style={{ fontSize:'11px', color:'var(--mt)', fontFamily:"'Space Grotesk',sans-serif", overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                            {item.subtitle}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ))
          )}
        </div>

        {/* Footer hint */}
        <div style={{ padding:'8px 16px', borderTop:'1px solid var(--br)', display:'flex', gap:'12px', alignItems:'center' }}>
          {[['↑↓','navigate'],['↵','select'],['ESC','close']].map(([key,label]) => (
            <span key={key} style={{ display:'flex', alignItems:'center', gap:'4px', fontSize:'11px', color:'var(--mt2)', fontFamily:"'Space Grotesk',sans-serif" }}>
              <kbd style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:'9px', background:'var(--s3)', border:'1px solid var(--br)', borderRadius:'3px', padding:'1px 5px' }}>{key}</kbd>
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
