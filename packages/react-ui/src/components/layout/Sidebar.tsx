import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  Bot, LayoutDashboard, Workflow, CheckSquare, Database,
  BarChart2, Puzzle, Users, Settings, CreditCard, BookOpen,
  ChevronLeft, ChevronRight, Plus
} from 'lucide-react'
import { useSidebarStore } from '@/stores/sidebar-store'

function NavItem({
  href, icon: Icon, label, badge, collapsed,
}: {
  href: string; icon: any; label: string; badge?: number; collapsed: boolean
}) {
  const { pathname } = useLocation()
  const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))

  return (
    <Link
      to={href}
      title={collapsed ? label : undefined}
      style={{
        display:'flex', alignItems:'center', gap:'10px',
        height:'34px', borderRadius:'8px', marginBottom:'3px',
        padding: collapsed ? '0 16px' : '0 12px',
        textDecoration:'none', overflow:'hidden', whiteSpace:'nowrap',
        transition:'all 0.12s',
        background: isActive ? 'rgba(123,47,190,0.14)' : 'transparent',
        border: `1px solid ${isActive ? 'rgba(123,47,190,0.22)' : 'transparent'}`,
        color: isActive ? 'var(--v3)' : 'var(--mt)',
        justifyContent: collapsed ? 'center' : 'flex-start',
      }}
      onMouseEnter={e => {
        if (!isActive) {
          e.currentTarget.style.background = 'var(--s2)'
          e.currentTarget.style.color = 'var(--tx)'
        }
      }}
      onMouseLeave={e => {
        if (!isActive) {
          e.currentTarget.style.background = 'transparent'
          e.currentTarget.style.color = 'var(--mt)'
        }
      }}
    >
      <Icon size={16} style={{ flexShrink:0, color:'inherit' }} />
      {!collapsed && (
        <>
          <span style={{ flex:1, fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:'13px', color:'inherit' }}>
            {label}
          </span>
          {badge !== undefined && badge > 0 && (
            <span style={{
              minWidth:'18px', height:'18px', borderRadius:'9px',
              background:'var(--v)', color:'#fff',
              fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:'10px',
              display:'flex', alignItems:'center', justifyContent:'center', padding:'0 4px',
            }}>
              {badge > 99 ? '99+' : badge}
            </span>
          )}
        </>
      )}
    </Link>
  )
}

function Divider() {
  return <div style={{ height:'1px', background:'var(--br)', margin:'10px 0' }} />
}

function SectionLabel({ children, collapsed }: { children: string; collapsed: boolean }) {
  if (collapsed) return null
  return (
    <div style={{
      fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:'9px',
      color:'var(--mt2)', textTransform:'uppercase', letterSpacing:'1.5px',
      padding:'8px 12px 4px',
    }}>
      {children}
    </div>
  )
}

export function Sidebar() {
  const { collapsed, setCollapsed } = useSidebarStore()

  useEffect(() => {
    const stored = localStorage.getItem('neotrix:sidebar:collapsed')
    if (stored === 'true') setCollapsed(true)
  }, [setCollapsed])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'b') {
        e.preventDefault()
        setCollapsed(c => {
          localStorage.setItem('neotrix:sidebar:collapsed', String(!c))
          return !c
        })
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [setCollapsed])

  const { data } = useQuery({
    queryKey: ['sidebar-agents'],
    queryFn: () => api.get<any>('/v1/neotrix/agents', { limit: 5 }),
    refetchInterval: 30_000,
    staleTime: 20_000,
  })
  const recentAgents: any[] = data?.agents ?? data?.data?.agents ?? []
  const agentCount: number = data?.total ?? data?.data?.total ?? 0

  const width = collapsed ? 56 : 240

  return (
    <aside style={{
      width, minHeight:'100vh', flexShrink:0,
      background:'var(--s1)', borderRight:'1px solid var(--br)',
      display:'flex', flexDirection:'column',
      transition:'width 220ms cubic-bezier(0.4,0,0.2,1)',
      position:'sticky', top:0, height:'100vh',
      overflowY:'auto', overflowX:'hidden', zIndex:10,
    }}>
      <button
        onClick={() => setCollapsed(c => {
          localStorage.setItem('neotrix:sidebar:collapsed', String(!c))
          return !c
        })}
        title={collapsed ? 'Expand sidebar (⌘B)' : 'Collapse sidebar (⌘B)'}
        style={{
          position:'absolute', top:'14px', right:'-13px', zIndex:20,
          width:'24px', height:'24px', borderRadius:'50%',
          background:'var(--s2)', border:'1px solid var(--br2)',
          display:'flex', alignItems:'center', justifyContent:'center',
          cursor:'pointer', color:'var(--mt)',
          transition:'all 0.12s',
        }}
        onMouseEnter={e => { e.currentTarget.style.background='var(--s3)'; e.currentTarget.style.color='var(--tx)' }}
        onMouseLeave={e => { e.currentTarget.style.background='var(--s2)'; e.currentTarget.style.color='var(--mt)' }}
      >
        {collapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
      </button>

      <div style={{ padding:'16px 10px', flex:1, display:'flex', flexDirection:'column' }}>

        <SectionLabel collapsed={collapsed}>My AI Team</SectionLabel>

        <NavItem href="/agents" icon={Bot} label="All Agents" badge={agentCount} collapsed={collapsed} />

        <Link
          to="/agents/create"
          title={collapsed ? 'Create Agent' : undefined}
          style={{
            display:'flex', alignItems:'center', gap:'10px',
            height:'34px', borderRadius:'8px', marginBottom:'8px',
            padding: collapsed ? '0 16px' : '0 12px',
            textDecoration:'none', overflow:'hidden', whiteSpace:'nowrap',
            transition:'all 0.12s',
            background:'rgba(0,229,204,0.07)', border:'1px solid rgba(0,229,204,0.15)',
            color:'var(--t2)', justifyContent: collapsed ? 'center' : 'flex-start',
          }}
          onMouseEnter={e => e.currentTarget.style.background='rgba(0,229,204,0.13)'}
          onMouseLeave={e => e.currentTarget.style.background='rgba(0,229,204,0.07)'}
        >
          <Plus size={16} style={{ flexShrink:0 }} />
          {!collapsed && (
            <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:'12px' }}>
              Create Agent
            </span>
          )}
        </Link>

        {!collapsed && recentAgents.map((agent: any) => (
          <Link
            key={agent.id}
            to={`/agents/${agent.id}/chat`}
            style={{
              display:'flex', alignItems:'center', gap:'8px',
              padding:'5px 10px', borderRadius:'7px', marginBottom:'2px',
              textDecoration:'none', overflow:'hidden',
              transition:'background 0.1s',
            }}
            onMouseEnter={e => e.currentTarget.style.background='var(--s2)'}
            onMouseLeave={e => e.currentTarget.style.background='transparent'}
          >
            <div style={{
              width:'22px', height:'22px', borderRadius:'6px', flexShrink:0,
              background:'linear-gradient(135deg,#7B2FBE,#00E5CC)',
              display:'flex', alignItems:'center', justifyContent:'center',
              fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:'10px', color:'#fff',
            }}>
              {agent.name.charAt(0).toUpperCase()}
            </div>
            <span style={{
              flex:1, fontSize:'12px', fontFamily:"'Space Grotesk',sans-serif",
              color:'var(--mt)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap',
            }}>
              {agent.name}
            </span>
            <div
              className={agent.status === 'ACTIVE' ? 'pulse-teal' : ''}
              style={{
                width:'6px', height:'6px', borderRadius:'50%', flexShrink:0,
                background: agent.status === 'ACTIVE' ? 'var(--t2)'
                          : agent.status === 'PAUSED'  ? 'var(--or2)'
                          : 'var(--mt2)',
              }}
            />
          </Link>
        ))}

        <Divider />

        <SectionLabel collapsed={collapsed}>Workspace</SectionLabel>
        <NavItem href="/dashboard"  icon={LayoutDashboard} label="Dashboard"  collapsed={collapsed} />
        <NavItem href="/workflows"  icon={Workflow}         label="Workflows"  collapsed={collapsed} />
        <NavItem href="/tasks"      icon={CheckSquare}      label="Tasks"      collapsed={collapsed} />
        <NavItem href="/crm"        icon={Database}         label="CRM"        collapsed={collapsed} />
        <NavItem href="/analytics"  icon={BarChart2}        label="Analytics"  collapsed={collapsed} />

        <Divider />

        <SectionLabel collapsed={collapsed}>Platform</SectionLabel>
        <NavItem href="/integrations" icon={Puzzle}     label="Integrations" collapsed={collapsed} />
        <NavItem href="/team"          icon={Users}      label="Team"         collapsed={collapsed} />
        <NavItem href="/settings"      icon={Settings}   label="Settings"     collapsed={collapsed} />
        <NavItem href="/billing"       icon={CreditCard} label="Billing"      collapsed={collapsed} />
        <NavItem href="/docs"          icon={BookOpen}   label="Docs"         collapsed={collapsed} />
      </div>

      {!collapsed && <SidebarUserInfo />}
    </aside>
  )
}

function SidebarUserInfo() {
  const navigate = useNavigate()
  const { data } = useQuery({
    queryKey: ['auth-me'],
    queryFn: () => api.get<any>('/api/auth/me'),
    staleTime: 300_000,
  })
  const user = data?.user

  if (!user) return null

  return (
    <div style={{
      padding:'10px 12px', borderTop:'1px solid var(--br)',
      display:'flex', alignItems:'center', gap:'8px',
    }}>
      {user.avatarUrl ? (
        <img src={user.avatarUrl} alt={user.name} style={{ width:30, height:30, borderRadius:'50%', objectFit:'cover' }} />
      ) : (
        <div style={{ width:30, height:30, borderRadius:'50%', background:'linear-gradient(135deg,#7B2FBE,#00E5CC)', display:'flex', alignItems:'center', justifyContent:'center', fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:'12px', color:'#fff' }}>
          {user.name.charAt(0).toUpperCase()}
        </div>
      )}
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:600, fontSize:'12px', color:'var(--tx)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
          {user.name}
        </div>
        <div style={{ fontSize:'10px', color:'var(--mt)', fontFamily:"'Space Grotesk',sans-serif" }}>
          {user.plan ?? 'Free Plan'}
        </div>
      </div>
      <button
        onClick={() => navigate('/settings')}
        style={{ background:'none', border:'none', cursor:'pointer', color:'var(--mt)', display:'flex', padding:'4px' }}
        title="Settings"
      >
        <Settings size={14} />
      </button>
    </div>
  )
}
