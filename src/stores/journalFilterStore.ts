import { create } from 'zustand'
import type { JournalFilter } from '@/utils/journal'

interface JournalFilterState {
  filter: JournalFilter
  setFilter: (patch: JournalFilter) => void
  clearFilter: () => void
}

/** Kept in memory only. In the URL, searches and moods would end up in the browser history and its sync. */
export const useJournalFilter = create<JournalFilterState>()((set) => ({
  filter: {},
  setFilter: (patch) => set(({ filter }) => ({ filter: { ...filter, ...patch } })),
  clearFilter: () => set({ filter: {} }),
}))
