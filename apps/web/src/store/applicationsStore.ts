import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface ApplicationsState {
  appliedJobIds: string[]
  apply: (jobId: string) => void
  withdraw: (jobId: string) => void
}

export const useApplicationsStore = create<ApplicationsState>()(
  persist(
    (set) => ({
      appliedJobIds: [],
      apply: (jobId) =>
        set((state) => ({
          appliedJobIds: state.appliedJobIds.includes(jobId)
            ? state.appliedJobIds
            : [...state.appliedJobIds, jobId],
        })),
      withdraw: (jobId) =>
        set((state) => ({
          appliedJobIds: state.appliedJobIds.filter((id) => id !== jobId),
        })),
    }),
    { name: 'devjobs-applications' },
  ),
)
