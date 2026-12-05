import { create } from 'zustand'

export interface ToastAction {
  id: number
  message: string
  undoLabel?: string
  onUndo?: () => void
}

interface ToastState {
  toast: ToastAction | null
  show: (toast: Omit<ToastAction, 'id'>) => void
  dismiss: () => void
}

let nextToastId = 1

export const useToastStore = create<ToastState>()((set) => ({
  toast: null,
  show: (toast) => set({ toast: { ...toast, id: nextToastId++ } }),
  dismiss: () => set({ toast: null }),
}))
