import { useCallback, useEffect, useRef, useState, type FocusEvent } from 'react'
import { useToastStore } from '../store/toastStore'
import skeleton from './Skeleton.module.css'
import styles from './UndoToast.module.css'

const INFO_TOAST_DURATION_MS = 6000
const UNDO_TOAST_DURATION_MS = 9000

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA'
}

export function UndoToast() {
  const toast = useToastStore((state) => state.toast)
  const dismiss = useToastStore((state) => state.dismiss)
  const [paused, setPaused] = useState(false)
  const [lastToastId, setLastToastId] = useState<number | null>(null)
  const toastRef = useRef<HTMLDivElement>(null)
  const undoButtonRef = useRef<HTMLButtonElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  if ((toast?.id ?? null) !== lastToastId) {
    setLastToastId(toast?.id ?? null)
    setPaused(false)
  }

  const restoreFocusIfInside = useCallback(() => {
    const previous = previousFocusRef.current
    previousFocusRef.current = null
    if (toastRef.current?.contains(document.activeElement) && previous?.isConnected) {
      previous.focus()
    }
  }, [])

  const handleDismiss = useCallback(() => {
    restoreFocusIfInside()
    dismiss()
  }, [dismiss, restoreFocusIfInside])

  const handleUndo = useCallback(() => {
    toast?.onUndo?.()
    handleDismiss()
  }, [toast, handleDismiss])

  useEffect(() => {
    if (!toast) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleDismiss()
        return
      }

      if (event.key === 'F6' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault()
        if (
          document.activeElement instanceof HTMLElement &&
          !toastRef.current?.contains(document.activeElement)
        ) {
          previousFocusRef.current = document.activeElement
        }
        ;(undoButtonRef.current ?? closeButtonRef.current)?.focus()
        return
      }

      if (
        toast.onUndo &&
        (event.ctrlKey || event.metaKey) &&
        !event.shiftKey &&
        !event.altKey &&
        event.key.toLowerCase() === 'z' &&
        !isEditableElement(event.target)
      ) {
        event.preventDefault()
        handleUndo()
      }
    }
    window.addEventListener('keydown', onKeyDown)

    const duration = toast.onUndo ? UNDO_TOAST_DURATION_MS : INFO_TOAST_DURATION_MS
    const timer = paused ? undefined : setTimeout(handleDismiss, duration)

    return () => {
      if (timer !== undefined) clearTimeout(timer)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [toast, paused, handleDismiss, handleUndo])

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setPaused(false)
    }
  }

  return (
    <div className={styles.region} aria-live="polite" aria-atomic="true">
      {toast && (
        <div role="region" aria-label="Aviso">
          <div
            ref={toastRef}
            className={styles.toast}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={handleBlur}
          >
            <p className={styles.message}>{toast.message}</p>
            <span className={skeleton.visuallyHidden}>
              {toast.onUndo
                ? 'Pulsa Control más Z para deshacer o F6 para enfocar el aviso.'
                : 'Pulsa F6 para enfocar el aviso o Escape para cerrarlo.'}
            </span>

            <div className={styles.actions}>
              {toast.onUndo && (
                <button
                  ref={undoButtonRef}
                  type="button"
                  className={styles.undo}
                  onClick={handleUndo}
                  aria-keyshortcuts="Control+Z Meta+Z"
                >
                  <span>{toast.undoLabel ?? 'Deshacer'}</span>
                  <kbd className={styles.shortcut} aria-hidden="true">
                    Ctrl+Z
                  </kbd>
                </button>
              )}
              <button
                ref={closeButtonRef}
                type="button"
                className={styles.close}
                aria-label="Cerrar aviso"
                aria-keyshortcuts="Escape"
                onClick={handleDismiss}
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
        </div>
      )}
    </div>
  )
}
