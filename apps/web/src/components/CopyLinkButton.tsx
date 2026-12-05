import { useToastStore } from '../store/toastStore'
import styles from './CopyLinkButton.module.css'

interface CopyLinkButtonProps {
  label?: string
  compactOnMobile?: boolean
}

export function CopyLinkButton({
  label = 'Copiar enlace',
  compactOnMobile = false,
}: CopyLinkButtonProps) {
  const showToast = useToastStore((state) => state.show)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      showToast({ message: 'Enlace copiado al portapapeles.' })
    } catch {
      showToast({ message: 'No se pudo copiar el enlace automáticamente.' })
    }
  }

  return (
    <button
      type="button"
      className={compactOnMobile ? `${styles.button} ${styles.compactOnMobile}` : styles.button}
      onClick={handleCopy}
      aria-label={compactOnMobile ? label : undefined}
      title={compactOnMobile ? label : undefined}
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
        <path d="M9 15l6 -6" />
        <path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464" />
        <path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463" />
      </svg>
      <span className={styles.label}>{label}</span>
    </button>
  )
}
