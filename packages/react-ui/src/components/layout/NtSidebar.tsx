import { Link, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Bot, LayoutDashboard, Workflow, CheckSquare, Database,
  BarChart2, Puzzle, Users, Settings, CreditCard, BookOpen,
  ChevronLeft, ChevronRight, Plus, UserPlus, type LucideIcon,
  Sparkles
} from 'lucide-react'
import { useSidebarStore } from '@/stores/sidebar-store'
import { api } from '@/lib/api'

// ── Nav Item ─────────────────────────────────────────────────────────────
function NavItem({
  href, icon: Icon, label, badge, collapsed,
}: {
  href: string
  icon: LucideIcon
  label: string
  badge?: number
  collapsed: boolean
}) {
  const location = useLocation()
  const isActive = location.pathname === href || (href !== '/dashboard' && location.pathname.startsWith(href))

  return (
    <Link
      to={href}
      title={collapsed ? label : undefined}
      className={`group flex items-center h-9 mb-1 overflow-hidden whitespace-nowrap transition-all duration-200 
        ${collapsed ? 'justify-center px-0 rounded-xl' : 'justify-start px-3 rounded-xl'}
        ${isActive 
          ? 'bg-[var(--nt-accent-light)] text-[var(--nt-accent)] shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] border border-[var(--nt-accent-light)]' 
          : 'text-[var(--nt-text-muted)] hover:text-[var(--nt-text)] hover:bg-[var(--nt-bg-hover)] border border-transparent'
        }
      `}
    >
      <div className={`relative flex items-center justify-center ${collapsed ? 'w-full' : 'mr-3'} shrink-0`}>
        <Icon size={16} strokeWidth={isActive ? 2.5 : 2} className="transition-transform duration-300 group-hover:scale-110" />
      </div>
      
      {!collapsed && (
        <span className={`flex-1 font-syne font-semibold text-[13.5px] leading-none ${isActive ? 'text-[var(--nt-accent)]' : 'text-inherit'}`}>
          {label}
        </span>
      )}
      
      {!collapsed && badge !== undefined && badge > 0 && (
        <span className="shrink-0 min-w-[20px] h-[20px] rounded-full bg-[var(--nt-accent)] text-white font-syne font-bold text-[10px] flex items-center justify-center px-1.5 shadow-[0_0_8px_var(--nt-accent-light)]">
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </Link>
  )
}

function Divider() {
  return <div className="h-px bg-[var(--nt-border)] my-3 mx-1" />
}

function SectionLabel({ children, collapsed }: { children: string; collapsed: boolean }) {
  if (collapsed) return null
  return (
    <div className="font-syne font-extrabold text-[9px] text-[var(--nt-text-faint)] uppercase tracking-[0.15em] px-3 pt-3 pb-1.5">
      {children}
    </div>
  )
}

// ── Main Sidebar ───────────────────────────────────────────────────────────
export function NtSidebar() {
  const { collapsed, setCollapsed } = useSidebarStore()

  useEffect(() => {
    const stored = localStorage.getItem('neotrix:sidebar:collapsed')
    if (stored === 'true') setCollapsed(true)
  }, [setCollapsed])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault()
        setCollapsed((c) => {
          localStorage.setItem('neotrix:sidebar:collapsed', String(!c))
          return !c
        })
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [setCollapsed])

  const { data } = useQuery<any>({
    queryKey: ['nt-sidebar-agents'],
    queryFn: () => api.get<any>('/v1/neotrix/agents', { limit: 5 }),
    refetchInterval: 30_000,
    staleTime: 20_000,
  })
  const recentAgents: any[] = data?.agents ?? data?.data?.agents ?? []
  const agentCount: number = data?.total ?? data?.data?.total ?? 0

  return (
    <motion.aside 
      initial={false}
      animate={{ width: collapsed ? 64 : 260 }}
      transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.4 }}
      className="relative shrink-0 flex flex-col min-h-screen bg-[var(--nt-bg-base)] border-r border-[var(--nt-border)] z-10 overflow-visible"
    >
      {/* Collapse toggle button */}
      <button
        onClick={() => setCollapsed(c => {
          localStorage.setItem('neotrix:sidebar:collapsed', String(!c))
          return !c
        })}
        className="absolute top-4 -right-3 z-50 w-6 h-6 rounded-full bg-[var(--nt-bg-elevated)] border border-[var(--nt-border)] flex items-center justify-center text-[var(--nt-text-muted)] cursor-pointer transition-all hover:bg-[var(--nt-bg-hover)] hover:text-[var(--nt-text)] shadow-sm hover:scale-110"
      >
        {collapsed ? <ChevronRight size={12} strokeWidth={3} /> : <ChevronLeft size={12} strokeWidth={3} />}
      </button>

      <div className="flex-1 flex flex-col py-5 px-3 overflow-y-auto scrollbar-none overflow-x-hidden">

        {/* Logo / brand mark */}
        <div className="flex items-center gap-3 px-1 mb-5 h-8">
          <div className="relative w-[30px] h-[30px] rounded-[10px] bg-gradient-to-br from-[var(--nt-accent)] to-[var(--nt-teal)] flex items-center justify-center shrink-0 shadow-[0_0_15px_var(--nt-accent-light)]">
            <Sparkles size={16} className="text-white fill-white/20 animate-pulse" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.span 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10, transition: { duration: 0.1 } }}
                className="font-syne font-extrabold text-[17px] text-[var(--nt-text)] tracking-tight whitespace-nowrap"
              >
                Neotrix
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        {/* MY AI TEAM */}
        <SectionLabel collapsed={collapsed}>My Operations Team</SectionLabel>
        <NavItem href="/neotrix" icon={Bot} label="All Operators" badge={agentCount} collapsed={collapsed} />

        {/* Create agent shortcut */}
        <Link
          to="/neotrix/agents/create"
          className={`flex items-center h-9 mb-2 overflow-hidden whitespace-nowrap transition-all duration-200 
            ${collapsed ? 'justify-center px-0 rounded-xl' : 'justify-start px-3 rounded-xl'}
            bg-[var(--nt-teal-light)] border border-[rgba(0,229,204,0.15)] text-[var(--nt-teal)] hover:bg-[rgba(0,229,204,0.15)] hover:border-[rgba(0,229,204,0.3)]
          `}
        >
          <div className={`flex items-center justify-center ${collapsed ? 'w-full' : 'mr-3'} shrink-0`}>
            <Plus size={16} strokeWidth={2.5} className="drop-shadow-[0_0_8px_rgba(0,229,204,0.5)]" />
          </div>
          {!collapsed && (
             <span className="flex-1 font-syne font-bold text-[13px] text-[var(--nt-teal)] drop-shadow-sm">
               Deploy Operator
             </span>
          )}
        </Link>

        {/* Recruit Nova shortcut */}
        <NavItem href="/recruit" icon={UserPlus} label="Recruit Operator" collapsed={collapsed} />

        {/* Recent agents */}
        <AnimatePresence>
          {!collapsed && recentAgents.map((agent: any, i) => (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                to={`/neotrix/agents/${agent.id}/chat`}
                className="group flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg mb-0.5 no-underline overflow-hidden transition-all hover:bg-[var(--nt-bg-hover)]"
              >
                <div className="w-[20px] h-[20px] rounded-[6px] shrink-0 bg-gradient-to-br from-[var(--nt-bg-hover)] to-[var(--nt-bg-elevated)] border border-[var(--nt-border)] flex items-center justify-center font-syne font-extrabold text-[10px] text-[var(--nt-text-muted)] group-hover:text-white transition-colors">
                  {agent.name.charAt(0).toUpperCase()}
                </div>
                <span className="flex-1 text-[12.5px] font-space text-[var(--nt-text-faint)] group-hover:text-[var(--nt-text-muted)] overflow-hidden text-ellipsis whitespace-nowrap transition-colors">
                  {agent.name}
                </span>
                <div className={`w-[6px] h-[6px] rounded-full shrink-0 ${
                    agent.status === 'ACTIVE' ? 'bg-[var(--nt-teal)] shadow-[0_0_6px_var(--nt-teal)]' 
                  : agent.status === 'PAUSED' ? 'bg-[var(--nt-amber)]' 
                  : 'bg-[var(--nt-text-faint)]'
                }`} />
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>

        <Divider />

        {/* WORKSPACE */}
        <SectionLabel collapsed={collapsed}>Workspace</SectionLabel>
        <NavItem href="/dashboard"  icon={LayoutDashboard} label="Dashboard"  collapsed={collapsed} />
        <NavItem href="/flows"      icon={Workflow}         label="Missions"  collapsed={collapsed} />
        <NavItem href="/tasks"      icon={CheckSquare}      label="Tasks"      collapsed={collapsed} />
        <NavItem href="/crm"        icon={Database}         label="CRM"        collapsed={collapsed} />
        <NavItem href="/analytics"  icon={BarChart2}        label="Analytics"  collapsed={collapsed} />

        <Divider />

        {/* PLATFORM */}
        <SectionLabel collapsed={collapsed}>Platform</SectionLabel>
        <NavItem href="/connections" icon={Puzzle}     label="Integrations" collapsed={collapsed} />
        <NavItem href="/team"        icon={Users}      label="Team"         collapsed={collapsed} />
        <NavItem href="/settings"    icon={Settings}   label="Settings"     collapsed={collapsed} />
        <NavItem href="/billing"     icon={CreditCard} label="Billing"      collapsed={collapsed} />
        <NavItem href="/docs"        icon={BookOpen}   label="Docs"         collapsed={collapsed} />
      </div>
    </motion.aside>
  )
}
