import { useEffect, useRef, type MouseEvent } from 'react'
import { Link } from 'react-router'
import { JobListings } from '../components/JobListings'
import { JobListingsSkeleton } from '../components/JobListingsSkeleton'
import { Pagination } from '../components/Pagination'
import skeleton from '../components/Skeleton.module.css'
import { StatusState } from '../components/StatusState'
import statusStyles from '../components/StatusState.module.css'
import { useSavedJobs, type SavedTab } from '../hooks/useSavedJobs'
import { useApplicationsStore } from '../store/applicationsStore'
import { useFavoritesStore } from '../store/favoritesStore'
import buttonStyles from '../styles/button.module.css'
import styles from './Saved.module.css'

const TABS: { value: SavedTab; label: string; empty: string }[] = [
  {
    value: 'favorites',
    label: 'Favoritos',
    empty: 'Aún no tienes favoritos. Marca una oferta con el corazón para verla aquí.',
  },
  {
    value: 'applications',
    label: 'Candidaturas',
    empty: 'Aún no has aplicado a ninguna oferta.',
  },
]

export default function SavedPage() {
  const { tab, currentPage, jobs, pageSize, totalPages, loading, isEmpty, failed, retry } =
    useSavedJobs()
  const favoritesCount = useFavoritesStore((state) => state.favorites.length)
  const applicationsCount = useApplicationsStore((state) => state.appliedJobIds.length)
  const counts: Record<SavedTab, number> = {
    favorites: favoritesCount,
    applications: applicationsCount,
  }
  const activeTab = TABS.find(({ value }) => value === tab)!
  const resultsRef = useRef<HTMLDivElement>(null)
  const emptyLinkRef = useRef<HTMLAnchorElement>(null)
  const pendingFocusIndexRef = useRef<number | null>(null)
  const prevJobCountRef = useRef(jobs.length)
  const prevTabRef = useRef(tab)

  // Cuando el usuario quita una oferta en Guardados, la tarjeta se desmonta: movemos el foco
  // a la tarjeta vecina o al enlace del estado vacío para que no quede huérfano en <body>.
  useEffect(() => {
    const prevCount = prevJobCountRef.current
    prevJobCountRef.current = jobs.length

    if (prevTabRef.current !== tab) {
      prevTabRef.current = tab
      pendingFocusIndexRef.current = null
      return
    }

    if (pendingFocusIndexRef.current === null) return
    if (jobs.length >= prevCount && !isEmpty) return

    const targetIndex = pendingFocusIndexRef.current
    pendingFocusIndexRef.current = null

    if (isEmpty) {
      emptyLinkRef.current?.focus()
      return
    }

    const articles = resultsRef.current?.querySelectorAll('article')
    if (!articles || articles.length === 0) return

    const clamped = Math.min(targetIndex, articles.length - 1)
    const focusTarget = articles[clamped]?.querySelector<HTMLElement>('a, button')
    focusTarget?.focus()
  }, [jobs.length, isEmpty, tab])

  const handleInteractionCapture = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement | null
    const button = target?.closest('button')
    if (!button) return

    // Solo registra foco pendiente cuando la acción pulsada desmonta la tarjeta de la pestaña activa
    const removesCard =
      tab === 'favorites'
        ? button.getAttribute('aria-pressed') === 'true'
        : Boolean(button.getAttribute('aria-label')?.startsWith('Aplicado'))
    if (!removesCard) return

    const article = button.closest('article')
    if (!article || !resultsRef.current) return

    const articles = Array.from(resultsRef.current.querySelectorAll('article'))
    const index = articles.indexOf(article)
    if (index >= 0) pendingFocusIndexRef.current = index
  }

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <title>{`${activeTab.label} - DevJobs`}</title>

      <h1 className={styles.heading}>Guardados</h1>
      <p className={styles.note}>
        Tus favoritos y candidaturas se guardan solo en este navegador, sin crear cuenta.
      </p>

      <nav className={styles.tabs} aria-label="Guardados">
        {TABS.map(({ value, label }) => (
          <Link
            key={value}
            to={`/saved?tab=${value}`}
            aria-current={value === tab ? 'page' : undefined}
          >
            {label}
            <span className={styles.tabCount}>{counts[value]}</span>
          </Link>
        ))}
      </nav>

      <h2 className={skeleton.visuallyHidden}>{activeTab.label}</h2>

      {failed ? (
        <StatusState
          role="alert"
          description="No se han podido cargar las ofertas. Inténtalo de nuevo."
          actions={
            <button type="button" className={buttonStyles.secondary} onClick={retry}>
              Reintentar
            </button>
          }
        />
      ) : isEmpty ? (
        <StatusState
          description={activeTab.empty}
          actions={
            <Link ref={emptyLinkRef} to="/search" className={statusStyles.tonalLink}>
              Buscar empleos
            </Link>
          }
        />
      ) : jobs.length === 0 ? (
        <JobListingsSkeleton count={pageSize} label="Cargando ofertas guardadas..." />
      ) : (
        <>
          <div className={styles.resultsFrame}>
            {loading && <div className={styles.progressBar} aria-hidden="true" />}
            <div
              ref={resultsRef}
              onClickCapture={handleInteractionCapture}
              className={loading ? styles.resultsLoading : styles.results}
              aria-busy={loading}
            >
              <JobListings jobs={jobs} />
            </div>
          </div>
          <Pagination currentPage={currentPage} totalPages={totalPages} />
        </>
      )}
    </main>
  )
}
