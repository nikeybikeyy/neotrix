export type ThemeCode =
  | 'command' | 'meridian' | 'matrix' | 'atlas'
  | 'pulse' | 'summit' | 'forge' | 'aurora'

export interface DashboardTheme {
  code: ThemeCode
  name: string
  tagline: string
  bestFor: string[]
  fonts: {
    display: string
    body: string
    data: string
    googleFontsUrl?: string
    fontshareUrl?: string
  }
  colors: {
    accent: string
    accentSecondary: string
    accentMuted: string
    text: string
    textMuted: string
    panelBg: string
    panelBorder: string
    panelBorderActive: string
    headerBg: string
  }
  layout: {
    columns: 1 | 2 | 3
    density: 'compact' | 'balanced' | 'airy'
    cardRadius: string
    cardPadding: string
    sectionGap: string
  }
  card: {
    background: string
    border: string
    borderRadius: string
    shadow: string
    headerBorder: string
    accentStrip?: string
  }
  animation: {
    duration: string
    easing: string
  }
  charts: {
    primaryColor: string
    secondaryColor: string
    strokeWidth: number
    curve: 'linear' | 'monotone' | 'step'
    fillOpacity: number
    showGrid: boolean
    showAxes: boolean
    fontSize: number
  }
  cssVariables: Record<string, string>
}

export const THEMES: Record<ThemeCode, DashboardTheme> = {
  command: {
    code: 'command', name: 'Command',
    tagline: 'Mission control. Dense. Precise.',
    bestFor: ['sales','operations','sdr','growth'],
    fonts: {
      display: 'Syne', body: 'Space Grotesk', data: 'JetBrains Mono'
    },
    colors: {
      accent: '#00E5CC', accentSecondary: '#7B2FBE',
      accentMuted: 'rgba(0,229,204,0.12)', text: '#F0EEFF',
      textMuted: '#5A5480', panelBg: 'var(--s1)',
      panelBorder: 'rgba(0,229,204,0.12)',
      panelBorderActive: 'rgba(0,229,204,0.4)',
      headerBg: 'rgba(4,3,10,0.95)',
    },
    layout: { columns:3, density:'compact', cardRadius:'4px', cardPadding:'16px', sectionGap:'12px' },
    card: { background:'var(--s1)', border:'1px solid rgba(0,229,204,0.12)', borderRadius:'4px', shadow:'none', headerBorder:'none', accentStrip:'borderTop:2px solid #00E5CC' },
    animation: { duration:'50ms', easing:'linear' },
    charts: { primaryColor:'#00E5CC', secondaryColor:'#7B2FBE', strokeWidth:1.5, curve:'linear', fillOpacity:0.12, showGrid:false, showAxes:false, fontSize:10 },
    cssVariables: {
      '--theme-accent':'#00E5CC', '--theme-font-display':'Syne',
      '--theme-font-body':'"Space Grotesk"', '--theme-font-data':'"JetBrains Mono"',
      '--theme-radius':'4px', '--theme-panel-bg':'var(--s1)',
      '--theme-border':'rgba(0,229,204,0.12)', '--theme-density':'16px',
    },
  },
  meridian: {
    code: 'meridian', name: 'Meridian',
    tagline: 'Clean lines. Editorial. Breathing room.',
    bestFor: ['content','research','executive','assistant'],
    fonts: {
      display: 'Playfair Display', body: 'DM Sans', data: 'DM Mono',
      googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500&family=DM+Mono:wght@300;400&display=swap',
    },
    colors: {
      accent: '#C9A96E', accentSecondary: '#8B6914',
      accentMuted: 'rgba(201,169,110,0.1)', text: '#F5F0E8',
      textMuted: 'rgba(245,240,232,0.4)', panelBg: 'rgba(255,255,255,0.02)',
      panelBorder: 'rgba(201,169,110,0.12)',
      panelBorderActive: 'rgba(201,169,110,0.4)',
      headerBg: 'rgba(4,3,10,0.98)',
    },
    layout: { columns:2, density:'airy', cardRadius:'2px', cardPadding:'28px', sectionGap:'24px' },
    card: { background:'rgba(255,255,255,0.02)', border:'1px solid rgba(201,169,110,0.12)', borderRadius:'2px', shadow:'none', headerBorder:'none' },
    animation: { duration:'400ms', easing:'ease' },
    charts: { primaryColor:'#C9A96E', secondaryColor:'#8B6914', strokeWidth:1, curve:'monotone', fillOpacity:0, showGrid:false, showAxes:false, fontSize:11 },
    cssVariables: {
      '--theme-accent':'#C9A96E', '--theme-font-display':'"Playfair Display"',
      '--theme-font-body':'"DM Sans"', '--theme-font-data':'"DM Mono"',
      '--theme-radius':'2px', '--theme-panel-bg':'rgba(255,255,255,0.02)',
      '--theme-border':'rgba(201,169,110,0.12)', '--theme-density':'28px',
    },
  },
  matrix: {
    code: 'matrix', name: 'Matrix',
    tagline: 'Terminal energy. Raw data. Power user.',
    bestFor: ['devops','developer','security','code'],
    fonts: {
      display: 'IBM Plex Mono', body: 'IBM Plex Mono', data: 'IBM Plex Mono',
      googleFontsUrl: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;600&display=swap',
    },
    colors: {
      accent: '#00FF41', accentSecondary: '#00CC33',
      accentMuted: 'rgba(0,255,65,0.08)', text: '#00FF41',
      textMuted: 'rgba(0,255,65,0.45)', panelBg: 'transparent',
      panelBorder: 'rgba(0,255,65,0.2)',
      panelBorderActive: 'rgba(0,255,65,0.6)',
      headerBg: '#010A01',
    },
    layout: { columns:3, density:'compact', cardRadius:'0px', cardPadding:'14px', sectionGap:'8px' },
    card: { background:'transparent', border:'1px solid rgba(0,255,65,0.2)', borderRadius:'0px', shadow:'none', headerBorder:'none' },
    animation: { duration:'0ms', easing:'linear' },
    charts: { primaryColor:'#00FF41', secondaryColor:'#00CC33', strokeWidth:1, curve:'step', fillOpacity:0.06, showGrid:true, showAxes:true, fontSize:9 },
    cssVariables: {
      '--theme-accent':'#00FF41', '--theme-font-display':'"IBM Plex Mono"',
      '--theme-font-body':'"IBM Plex Mono"', '--theme-font-data':'"IBM Plex Mono"',
      '--theme-radius':'0px', '--theme-panel-bg':'transparent',
      '--theme-border':'rgba(0,255,65,0.2)', '--theme-density':'14px',
      '--theme-bg-override':'#010A01',
    },
  },
  atlas: {
    code: 'atlas', name: 'Atlas',
    tagline: 'Spatial. Map-like. Connected.',
    bestFor: ['crm','sales','relationship','account'],
    fonts: {
      display: 'Cabinet Grotesk', body: 'Satoshi', data: 'Fira Code',
      fontshareUrl: 'https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@800,700,500&f[]=satoshi@400,500&display=swap',
      googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Fira+Code:wght@300;400&display=swap',
    },
    colors: {
      accent: '#6366F1', accentSecondary: '#0EA5E9',
      accentMuted: 'rgba(99,102,241,0.1)', text: '#F0EEFF',
      textMuted: '#6B6E8B',
      panelBg: 'linear-gradient(145deg,rgba(99,102,241,0.06),rgba(14,165,233,0.03))',
      panelBorder: 'rgba(99,102,241,0.2)',
      panelBorderActive: 'rgba(99,102,241,0.5)',
      headerBg: 'rgba(4,3,10,0.95)',
    },
    layout: { columns:3, density:'balanced', cardRadius:'16px', cardPadding:'20px', sectionGap:'16px' },
    card: {
      background: 'linear-gradient(145deg,rgba(99,102,241,0.06),rgba(14,165,233,0.03))',
      border: '1px solid rgba(99,102,241,0.2)', borderRadius: '16px',
      shadow: '0 4px 24px rgba(0,0,0,0.4),0 0 0 1px rgba(99,102,241,0.08)',
      headerBorder: 'none',
    },
    animation: { duration:'350ms', easing:'cubic-bezier(0.34,1.56,0.64,1)' },
    charts: { primaryColor:'#6366F1', secondaryColor:'#0EA5E9', strokeWidth:2, curve:'monotone', fillOpacity:0.15, showGrid:false, showAxes:false, fontSize:11 },
    cssVariables: {
      '--theme-accent':'#6366F1', '--theme-font-display':'"Cabinet Grotesk"',
      '--theme-font-body':'Satoshi', '--theme-font-data':'"Fira Code"',
      '--theme-radius':'16px', '--theme-panel-bg':'linear-gradient(145deg,rgba(99,102,241,0.06),rgba(14,165,233,0.03))',
      '--theme-border':'rgba(99,102,241,0.2)', '--theme-density':'20px',
    },
  },
  pulse: {
    code: 'pulse', name: 'Pulse',
    tagline: 'Live. Moving. Always breathing.',
    bestFor: ['whatsapp','social','communications','support'],
    fonts: {
      display: 'Plus Jakarta Sans', body: 'Plus Jakarta Sans', data: 'Roboto Mono',
      googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Roboto+Mono:wght@300;400&display=swap',
    },
    colors: {
      accent: '#FF006E', accentSecondary: '#FF6B35',
      accentMuted: 'rgba(255,0,110,0.1)', text: '#FFFFFF',
      textMuted: 'rgba(255,255,255,0.45)', panelBg: 'var(--s1)',
      panelBorder: 'rgba(255,0,110,0.15)',
      panelBorderActive: 'rgba(255,0,110,0.5)',
      headerBg: 'rgba(4,3,10,0.95)',
    },
    layout: { columns:2, density:'balanced', cardRadius:'12px', cardPadding:'16px', sectionGap:'12px' },
    card: { background:'var(--s1)', border:'none', borderRadius:'0 12px 12px 0', shadow:'none', headerBorder:'none', accentStrip:'borderLeft:3px solid #FF006E' },
    animation: { duration:'150ms', easing:'cubic-bezier(0.34,1.56,0.64,1)' },
    charts: { primaryColor:'#FF006E', secondaryColor:'#FF6B35', strokeWidth:2, curve:'monotone', fillOpacity:0.2, showGrid:false, showAxes:false, fontSize:10 },
    cssVariables: {
      '--theme-accent':'#FF006E', '--theme-font-display':'"Plus Jakarta Sans"',
      '--theme-font-body':'"Plus Jakarta Sans"', '--theme-font-data':'"Roboto Mono"',
      '--theme-radius':'12px', '--theme-panel-bg':'var(--s1)',
      '--theme-border':'rgba(255,0,110,0.15)', '--theme-density':'16px',
    },
  },
  summit: {
    code: 'summit', name: 'Summit',
    tagline: 'Executive. Confident. High-signal.',
    bestFor: ['executive','finance','billing','c-suite'],
    fonts: {
      display: 'Fraunces', body: 'General Sans', data: 'Inconsolata',
      fontshareUrl: 'https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600&display=swap',
      googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,600;9..144,700&family=Inconsolata:wght@300;400&display=swap',
    },
    colors: {
      accent: '#E8E8E8', accentSecondary: 'rgba(232,232,232,0.5)',
      accentMuted: 'rgba(232,232,232,0.06)', text: '#FFFFFF',
      textMuted: 'rgba(255,255,255,0.38)', panelBg: 'var(--s1)',
      panelBorder: 'rgba(255,255,255,0.06)',
      panelBorderActive: 'rgba(255,255,255,0.2)',
      headerBg: 'rgba(4,3,10,0.99)',
    },
    layout: { columns:2, density:'airy', cardRadius:'0px', cardPadding:'32px 0', sectionGap:'0px' },
    card: { background:'transparent', border:'none', borderRadius:'0px', shadow:'none', headerBorder:'none', accentStrip:'borderBottom:1px solid rgba(255,255,255,0.06)' },
    animation: { duration:'600ms', easing:'ease-out' },
    charts: { primaryColor:'#E8E8E8', secondaryColor:'rgba(232,232,232,0.4)', strokeWidth:1, curve:'monotone', fillOpacity:0, showGrid:false, showAxes:false, fontSize:11 },
    cssVariables: {
      '--theme-accent':'#E8E8E8', '--theme-font-display':'Fraunces',
      '--theme-font-body':'"General Sans"', '--theme-font-data':'Inconsolata',
      '--theme-radius':'0px', '--theme-panel-bg':'transparent',
      '--theme-border':'rgba(255,255,255,0.06)', '--theme-density':'32px',
    },
  },
  forge: {
    code: 'forge', name: 'Forge',
    tagline: 'Industrial. Built to work. No-nonsense.',
    bestFor: ['workflow','automation','devops','tasks'],
    fonts: {
      display: 'Barlow Condensed', body: 'Barlow', data: 'Share Tech Mono',
      googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700;800&family=Barlow:wght@400;500&family=Share+Tech+Mono&display=swap',
    },
    colors: {
      accent: '#F97316', accentSecondary: '#EF4444',
      accentMuted: 'rgba(249,115,22,0.1)', text: '#F0EEFF',
      textMuted: '#6B6E8B', panelBg: 'var(--s1)',
      panelBorder: 'rgba(249,115,22,0.15)',
      panelBorderActive: 'rgba(249,115,22,0.45)',
      headerBg: 'rgba(4,3,10,0.95)',
    },
    layout: { columns:3, density:'compact', cardRadius:'6px', cardPadding:'16px', sectionGap:'12px' },
    card: { background:'var(--s1)', border:'1px solid var(--br)', borderRadius:'6px', shadow:'none', headerBorder:'2px solid #F97316' },
    animation: { duration:'200ms', easing:'linear' },
    charts: { primaryColor:'#F97316', secondaryColor:'#EF4444', strokeWidth:2, curve:'step', fillOpacity:0.15, showGrid:true, showAxes:true, fontSize:10 },
    cssVariables: {
      '--theme-accent':'#F97316', '--theme-font-display':'"Barlow Condensed"',
      '--theme-font-body':'Barlow', '--theme-font-data':'"Share Tech Mono"',
      '--theme-radius':'6px', '--theme-panel-bg':'var(--s1)',
      '--theme-border':'rgba(249,115,22,0.15)', '--theme-density':'16px',
    },
  },
  aurora: {
    code: 'aurora', name: 'Aurora',
    tagline: 'Luminous. Gradient-rich. Expressive.',
    bestFor: ['creative','marketing','brand','social'],
    fonts: {
      display: 'Clash Display', body: 'Switzer', data: 'Space Mono',
      fontshareUrl: 'https://api.fontshare.com/v2/css?f[]=clash-display@600,700&f[]=switzer@400,500&display=swap',
      googleFontsUrl: 'https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&display=swap',
    },
    colors: {
      accent: 'hsl(270,80%,65%)', accentSecondary: 'hsl(195,90%,55%)',
      accentMuted: 'rgba(163,109,247,0.1)', text: '#FFFFFF',
      textMuted: 'rgba(255,255,255,0.45)', panelBg: 'rgba(255,255,255,0.03)',
      panelBorder: 'rgba(255,255,255,0.07)',
      panelBorderActive: 'rgba(163,109,247,0.4)',
      headerBg: 'rgba(4,3,10,0.95)',
    },
    layout: { columns:3, density:'balanced', cardRadius:'20px', cardPadding:'20px', sectionGap:'16px' },
    card: { background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'20px', shadow:'0 0 40px rgba(163,109,247,0.08)', headerBorder:'none' },
    animation: { duration:'300ms', easing:'cubic-bezier(0.34,1.56,0.64,1)' },
    charts: { primaryColor:'hsl(270,80%,65%)', secondaryColor:'hsl(195,90%,55%)', strokeWidth:2, curve:'monotone', fillOpacity:0.18, showGrid:false, showAxes:false, fontSize:11 },
    cssVariables: {
      '--theme-accent':'hsl(270,80%,65%)', '--theme-font-display':'"Clash Display"',
      '--theme-font-body':'Switzer', '--theme-font-data':'"Space Mono"',
      '--theme-radius':'20px', '--theme-panel-bg':'rgba(255,255,255,0.03)',
      '--theme-border':'rgba(255,255,255,0.07)', '--theme-density':'20px',
    },
  },
}

export function getTheme(code: ThemeCode): DashboardTheme {
  return THEMES[code] ?? THEMES.command
}

export function getThemeCSSVars(code: ThemeCode): Record<string, string> {
  return THEMES[code]?.cssVariables ?? THEMES.command.cssVariables
}
