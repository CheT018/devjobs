import { useState } from 'react'
import { useApplication } from '../hooks/useApplication'
import { useToastStore } from '../store/toastStore'
import styles from './ApplyButton.module.css'

interface ApplyButtonProps {
  jobId: string
  label?: string
  className?: string
}

export function ApplyButton({ jobId, label = 'Aplicar', className = '' }: ApplyButtonProps) {
  const { hasApplied, apply, withdraw } = useApplication(jobId)
  const showToast = useToastStore((state) => state.show)
  // Recién aplicado, el ratón sigue encima: sin esto el botón pasaría a «Retirar» en el mismo clic
  const [justApplied, setJustApplied] = useState(false)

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
    setJustApplied(true)
    showToast({
      message: 'Candidatura guardada en este navegador.',
      undoLabel: 'Deshacer',
      onUndo: withdraw,
    })
  }

  // Los tres textos están siempre en el botón y solo se ve uno, para que no cambie de tamaño.
  // Ya aplicado, el nombre accesible es fijo y no depende del hover.
  return (
    <button
      type="button"
      className={`${hasApplied ? styles.applied : styles.apply} ${className}`}
      data-just-applied={justApplied || undefined}
      onClick={handleClick}
      onMouseLeave={() => setJustApplied(false)}
      onBlur={() => setJustApplied(false)}
      aria-label={hasApplied ? 'Aplicado, retirar candidatura' : undefined}
      title={hasApplied ? 'Retirar candidatura' : undefined}
    >
      <span className={styles.label} aria-hidden={hasApplied || undefined}>
        {label}
      </span>
      <span className={styles.state} aria-hidden="true">
        Aplicado
      </span>
      <span className={styles.action} aria-hidden="true">
        Retirar
      </span>
    </button>
  )
}
