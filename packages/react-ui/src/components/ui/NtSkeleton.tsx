// Base building block
export function SkeletonBox({
  w = '100%', h = 16, r = 6,
  style,
}: {
  w?: string | number
  h?: number
  r?: number
  style?: React.CSSProperties
}) {
  return (
    <div
      className="skeleton"
      style={{ width:w, height:`${h}px`, borderRadius:`${r}px`, flexShrink:0, ...style }}
    />
  )
}

// AgentCard Skeleton
export function AgentCardSkeleton() {
  return (
    <div style={{
      background:'var(--s1)', border:'1px solid var(--br)', borderRadius:'12px',
      padding:'20px', display:'flex', flexDirection:'column', gap:'12px',
    }}>
      <div style={{ display:'flex', gap:'12px', alignItems:'center' }}>
        <SkeletonBox w={48} h={48} r={12} />
        <div style={{ flex:1, display:'flex', flexDirection:'column', gap:'6px' }}>
          <SkeletonBox w="65%" h={14} />
          <SkeletonBox w="45%" h={11} />
        </div>
        <SkeletonBox w={8} h={8} r={4} />
      </div>
      <SkeletonBox w="80%" h={10} />
      <div style={{ display:'flex', gap:'6px' }}>
        <SkeletonBox w={64} h={22} r={11} />
        <SkeletonBox w={72} h={22} r={11} />
        <SkeletonBox w={56} h={22} r={11} />
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'8px' }}>
        {[0,1,2].map(i => (
          <div key={i} style={{ display:'flex', flexDirection:'column', gap:'4px', alignItems:'center' }}>
            <SkeletonBox w="60%" h={16} />
            <SkeletonBox w="80%" h={9} />
          </div>
        ))}
      </div>
      <SkeletonBox h={34} r={8} />
    </div>
  )
}

// Dashboard Skeletons
export function DashboardStatsSkeleton() {
  return (
    <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'12px' }}>
      {[0,1,2,3].map(i => (
        <div key={i} style={{
          background:'var(--s1)', border:'1px solid var(--br)',
          borderRadius:'12px', padding:'18px 20px',
          display:'flex', flexDirection:'column', gap:'10px',
        }}>
          <SkeletonBox w={80}  h={11} />
          <SkeletonBox w={100} h={28} />
          <SkeletonBox w={60}  h={9} />
        </div>
      ))}
    </div>
  )
}

export function DashboardSkeleton() {
  return (
    <div style={{ padding:'24px', display:'flex', flexDirection:'column', gap:'20px' }}>
      <DashboardStatsSkeleton />
      <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'12px' }}>
        {[0,1,2,3,4,5].map(i => <AgentCardSkeleton key={i} />)}
      </div>
    </div>
  )
}

// Chat Message Skeletons
export function AgentMessageSkeleton() {
  return (
    <div style={{ display:'flex', gap:'10px', alignItems:'flex-start', maxWidth:'80%' }}>
      <SkeletonBox w={28} h={28} r={14} />
      <div style={{ flex:1, display:'flex', flexDirection:'column', gap:'6px' }}>
        <div style={{
          background:'var(--s1)', border:'1px solid var(--br)', borderRadius:'4px 12px 12px 12px',
          padding:'14px 16px', display:'flex', flexDirection:'column', gap:'7px',
        }}>
          <SkeletonBox w="85%" h={12} />
          <SkeletonBox w="95%" h={12} />
          <SkeletonBox w="70%" h={12} />
        </div>
        <SkeletonBox w={120} h={9} />
      </div>
    </div>
  )
}

export function UserMessageSkeleton() {
  return (
    <div style={{ display:'flex', justifyContent:'flex-end' }}>
      <div style={{ maxWidth:'70%', display:'flex', flexDirection:'column', gap:'5px', alignItems:'flex-end' }}>
        <div style={{
          background:'rgba(123,47,190,0.25)', borderRadius:'12px 4px 12px 12px',
          padding:'12px 16px', display:'flex', flexDirection:'column', gap:'6px',
        }}>
          <SkeletonBox w={220} h={12} />
          <SkeletonBox w={160} h={12} />
        </div>
        <SkeletonBox w={60} h={9} />
      </div>
    </div>
  )
}

// Profile Page Skeleton
export function ProfilePageSkeleton() {
  return (
    <div>
      <SkeletonBox h={180} r={0} />
      <div style={{ padding:'0 24px' }}>
        <div style={{ display:'flex', alignItems:'flex-end', gap:'16px', marginTop:'-36px', marginBottom:'20px' }}>
          <SkeletonBox w={80} h={80} r={40} />
          <div style={{ display:'flex', flexDirection:'column', gap:'6px', paddingBottom:'4px' }}>
            <SkeletonBox w={160} h={18} />
            <SkeletonBox w={120} h={12} />
          </div>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>
          {[0,1,2,3].map(i => <SkeletonBox key={i} h={52} r={8} />)}
        </div>
      </div>
    </div>
  )
}
