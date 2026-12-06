import { create } from 'zustand'

interface SidebarStore {
  collapsed: boolean
  setCollapsed: (value: boolean | ((prev: boolean) => boolean)) => void
}

export const useSidebarStore = create<SidebarStore>()((set) => ({
  collapsed: false,
  setCollapsed: (value) =>
    set(state => ({
      collapsed: typeof value === 'function' ? value(state.collapsed) : value,
    })),
}))
