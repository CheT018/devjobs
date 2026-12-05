import { useApplication } from '../hooks/useApplication'
import { useToastStore } from '../store/toastStore'
import styles from './ApplyButton.module.css'

interface ApplyButtonProps {
  jobId: string
  label?: string
  variant?: 'primary' | 'tonal'
  className?: string
}

export function ApplyButton({
  jobId,
  label = 'Aplicar',
  variant = 'primary',
  className = '',
}: ApplyButtonProps) {
  const { hasApplied, apply, withdraw } = useApplication(jobId)
  const showToast = useToastStore((state) => state.show)

  const handleClick = () => {
    if (hasApplied) {
      withdraw()
      showToast({
        message: 'Candidatura retirada.',
        undoLabel: 'Deshacer',
        onUndo: apply,
      })
      return
    }
    apply()
    showToast({
      message: 'Candidatura guardada en este navegador.',
      undoLabel: 'Deshacer',
      onUndo: withdraw,
    })
  }

  if (hasApplied) {
    return (
      <button
        type="button"
        className={`${styles.applied} ${className}`}
        onClick={handleClick}
        aria-label="Aplicado, retirar candidatura"
        title="Retirar candidatura"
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
          <path d="M5 12l5 5l10 -10" />
        </svg>
        <span aria-hidden="true">Aplicado</span>
        <span className={styles.separator} aria-hidden="true">
          ·
        </span>
        <span className={styles.withdraw} aria-hidden="true">
          Retirar
        </span>
      </button>
    )
  }

  return (
    <button
      type="button"
      className={`${variant === 'tonal' ? styles.applyTonal : styles.apply} ${className}`}
      onClick={handleClick}
    >
      {label}
    </button>
  )
}
