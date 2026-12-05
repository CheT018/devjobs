import { useFavoritesStore } from '../store/favoritesStore'
import { useToastStore } from '../store/toastStore'
import styles from './FavoriteButton.module.css'

interface FavoriteButtonProps {
  jobId: string
  describedBy?: string
  showLabel?: boolean
  compactOnMobile?: boolean
}

export function FavoriteButton({
  jobId,
  describedBy,
  showLabel = false,
  compactOnMobile = false,
}: FavoriteButtonProps) {
  const isFavorite = useFavoritesStore((state) => state.favorites.includes(jobId))
  const toggleFavorite = useFavoritesStore((state) => state.toggleFavorite)
  const showToast = useToastStore((state) => state.show)

  const label = isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'

  const handleClick = () => {
    const wasFavorite = isFavorite
    toggleFavorite(jobId)
    if (wasFavorite) {
      showToast({
        message: 'Oferta quitada de favoritos.',
        undoLabel: 'Deshacer',
        onUndo: () => {
          if (!useFavoritesStore.getState().favorites.includes(jobId)) {
            useFavoritesStore.getState().toggleFavorite(jobId)
          }
        },
      })
      return
    }

    showToast({
      message: 'Oferta guardada en favoritos.',
      undoLabel: 'Deshacer',
      onUndo: () => {
        if (useFavoritesStore.getState().favorites.includes(jobId)) {
          useFavoritesStore.getState().toggleFavorite(jobId)
        }
      },
    })
  }

  const className = showLabel
    ? compactOnMobile
      ? `${styles.favorite} ${styles.withLabel} ${styles.compactOnMobile}`
      : `${styles.favorite} ${styles.withLabel}`
    : styles.favorite

  return (
    <button
      type="button"
      onClick={handleClick}
      className={className}
      aria-label={showLabel && !compactOnMobile ? undefined : label}
      aria-describedby={describedBy}
      aria-pressed={isFavorite}
      title={showLabel && !compactOnMobile ? undefined : label}
    >
      <svg
        aria-hidden="true"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572" />
      </svg>
      {showLabel && <span className={styles.label}>{label}</span>}
    </button>
  )
}
