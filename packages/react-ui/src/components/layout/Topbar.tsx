import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, Plus, Search, Settings, CreditCard, LogOut, User } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { CommandPalette } from './CommandPalette'
import { useNotificationStore } from '@/stores/notification-store'
import { toast } from '@/lib/toast'

export function Topbar() {
  const [cmdOpen, setCmdOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const navigate = useNavigate()
  const unreadCount = useNotificationStore(s => s.unreadCount)

  const { data: meData } = useQuery({
    queryKey: ['auth-me'],
    queryFn: () => api.get<any>('/api/auth/me'),
    staleTime: 300_000,
  })
  const user = meData?.user

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCmdOpen(true)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  useEffect(() => {
    if (!userMenuOpen) return
    const handler = () => setUserMenuOpen(false)
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [userMenuOpen])

  const handleLogout = async () => {
    try {
      await api.post('/api/auth/logout')
      navigate('/sign-in')
    } catch {
      toast.error('Failed to sign out — please try again')
    }
  }

  return (
    <>
      <header style={{
        position:'sticky', top:0, zIndex:50,
        height:'48px', display:'flex', alignItems:'center', gap:'12px', padding:'0 20px',
        background:'rgba(4,3,10,0.92)', backdropFilter:'blur(20px) saturate(180%)',
        borderBottom:'1px solid var(--br)', flexShrink:0,
      }}>

        <button
          onClick={() => setCmdOpen(true)}
          style={{
            flex:1, maxWidth:'340px', height:'34px',
            display:'flex', alignItems:'center', gap:'8px',
            background:'var(--s2)', border:'1px solid var(--br)',
            borderRadius:'8px', padding:'0 12px', cursor:'pointer',
            color:'var(--mt)', transition:'border-color 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor='var(--br2)'}
          onMouseLeave={e => e.currentTarget.style.borderColor='var(--br)'}
        >
          <Search size={14} style={{ flexShrink:0 }} />
          <span style={{ flex:1, textAlign:'left', fontSize:'13px', fontFamily:"'Space Grotesk',sans-serif" }}>
            Search agents, tasks, records...
          </span>
          <kbd style={{
            fontFamily:"'JetBrains Mono',monospace", fontSize:'10px',
            color:'var(--mt2)', background:'var(--s3)', border:'1px solid var(--br)',
            borderRadius:'4px', padding:'1px 5px', flexShrink:0,
          }}>
            ⌘K
          </kbd>
        </button>

        <div style={{ marginLeft:'auto', display:'flex', alignItems:'center', gap:'8px' }}>

          <button
            onClick={() => navigate('/agents/create')}
            style={{
              height:'32px', display:'flex', alignItems:'center', gap:'6px',
              padding:'0 14px', borderRadius:'8px', border:'none', cursor:'pointer',
              background:'linear-gradient(135deg,#7B2FBE,#00E5CC)',
              color:'#fff', fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:'12px',
              transition:'opacity 0.15s', flexShrink:0,
            }}
            onMouseEnter={e => e.currentTarget.style.opacity='0.88'}
            onMouseLeave={e => e.currentTarget.style.opacity='1'}
          >
            <Plus size={14} />
            New Agent
          </button>

          <div style={{ position:'relative' }}>
            <button
              style={{
                width:'34px', height:'34px', borderRadius:'8px',
                border:'1px solid var(--br)', background:'transparent',
                display:'flex', alignItems:'center', justifyContent:'center',
                cursor:'pointer', color:'var(--mt)', transition:'all 0.12s',
              }}
              onMouseEnter={e => { e.currentTarget.style.background='var(--s2)'; e.currentTarget.style.color='var(--tx)' }}
              onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='var(--mt)' }}
              title="Notifications"
            >
              <Bell size={16} />
            </button>
            {unreadCount > 0 && (
              <span
                className="badge-pop"
                style={{
                  position:'absolute', top:'-4px', right:'-4px',
                  minWidth:'16px', height:'16px', borderRadius:'8px',
                  background:'var(--pk)', color:'#fff',
                  fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:'9px',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  padding:'0 3px', border:'2px solid var(--bg)',
                }}
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </div>

          <div style={{ position:'relative' }}>
            <button
              onClick={e => { e.stopPropagation(); setUserMenuOpen(o => !o) }}
              style={{
                width:'32px', height:'32px', borderRadius:'50%',
                overflow:'hidden', cursor:'pointer', border:'2px solid var(--br2)',
                transition:'border-color 0.15s', background:'none', padding:0,
              }}
              onMouseEnter={e => e.currentTarget.style.borderColor='var(--v)'}
              onMouseLeave={e => e.currentTarget.style.borderColor='var(--br2)'}
            >
              {user?.avatarUrl ? (
                <img src={user.avatarUrl} alt={user?.name ?? ''} style={{ width:'100%', height:'100%', objectFit:'cover' }} />
              ) : (
                <div style={{
                  width:'100%', height:'100%',
                  background:'linear-gradient(135deg,#7B2FBE,#00E5CC)',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:'13px', color:'#fff',
                }}>
                  {user?.name?.charAt(0)?.toUpperCase() ?? 'U'}
                </div>
              )}
            </button>

            {userMenuOpen && (
              <div
                className="fade-in"
                onClick={e => e.stopPropagation()}
                style={{
                  position:'absolute', top:'40px', right:0, zIndex:200,
                  background:'var(--s1)', border:'1px solid var(--br2)',
                  borderRadius:'12px', padding:'8px', minWidth:'200px',
                  boxShadow:'0 16px 40px rgba(0,0,0,0.5)',
                }}
              >
                <div style={{ padding:'8px 12px 10px', borderBottom:'1px solid var(--br)', marginBottom:'4px' }}>
                  <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:700, fontSize:'13px', color:'var(--tx)' }}>
                    {user?.name ?? 'User'}
                  </div>
                  <div style={{ fontSize:'11px', color:'var(--mt)', fontFamily:"'Space Grotesk',sans-serif" }}>
                    {user?.email ?? ''}
                  </div>
                </div>

                {[
                  { icon:<User size={14}/>,     label:'Profile',   href:'/settings?tab=profile' },
                  { icon:<Settings size={14}/>,  label:'Settings',  href:'/settings' },
                  { icon:<CreditCard size={14}/>, label:'Billing',  href:'/billing' },
                ].map(item => (
                  <button
                    key={item.label}
                    onClick={() => { navigate(item.href); setUserMenuOpen(false) }}
                    style={{
                      width:'100%', display:'flex', alignItems:'center', gap:'8px',
                      padding:'8px 12px', borderRadius:'7px', border:'none',
                      background:'transparent', cursor:'pointer', color:'var(--mt)',
                      fontFamily:"'Space Grotesk',sans-serif", fontSize:'13px',
                      textAlign:'left', transition:'all 0.1s',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background='var(--s2)'; e.currentTarget.style.color='var(--tx)' }}
                    onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='var(--mt)' }}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                ))}

                <div style={{ height:'1px', background:'var(--br)', margin:'4px 0' }} />

                <button
                  onClick={() => { handleLogout(); setUserMenuOpen(false) }}
                  style={{
                    width:'100%', display:'flex', alignItems:'center', gap:'8px',
                    padding:'8px 12px', borderRadius:'7px', border:'none',
                    background:'transparent', cursor:'pointer', color:'#FCA5A5',
                    fontFamily:"'Space Grotesk',sans-serif", fontSize:'13px',
                    textAlign:'left', transition:'all 0.1s',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background='rgba(239,68,68,0.08)' }}
                  onMouseLeave={e => { e.currentTarget.style.background='transparent' }}
                >
                  <LogOut size={14} />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {cmdOpen && <CommandPalette onClose={() => setCmdOpen(false)} />}
    </>
  )
}
