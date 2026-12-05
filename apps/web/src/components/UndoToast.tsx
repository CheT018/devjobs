import { useEffect, useState, type FocusEvent } from 'react'
import { useToastStore } from '../store/toastStore'
import styles from './UndoToast.module.css'

const TOAST_DURATION_MS = 6000

export function UndoToast() {
  const toast = useToastStore((state) => state.toast)
  const dismiss = useToastStore((state) => state.dismiss)
  const [paused, setPaused] = useState(false)
  const [lastToastId, setLastToastId] = useState<number | null>(null)

  if ((toast?.id ?? null) !== lastToastId) {
    setLastToastId(toast?.id ?? null)
    setPaused(false)
  }

  useEffect(() => {
    if (!toast) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismiss()
    }
    window.addEventListener('keydown', onKeyDown)

    const timer = paused ? undefined : setTimeout(dismiss, TOAST_DURATION_MS)

    return () => {
      if (timer !== undefined) clearTimeout(timer)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [toast, paused, dismiss])

  const handleUndo = () => {
    toast?.onUndo?.()
    dismiss()
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setPaused(false)
    }
  }

  return (
    <div className={styles.region} aria-live="polite" aria-atomic="true">
      {toast && (
        <div
          className={styles.toast}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={handleBlur}
        >
          <p className={styles.message}>{toast.message}</p>

          <div className={styles.actions}>
            {toast.onUndo && (
              <button type="button" className={styles.undo} onClick={handleUndo}>
                {toast.undoLabel ?? 'Deshacer'}
              </button>
            )}
            <button
              type="button"
              className={styles.close}
              aria-label="Cerrar aviso"
              onClick={dismiss}
            >
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 6l-12 12" />
                <path d="M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
