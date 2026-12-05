import { Link, useSearchParams } from 'react-router'
import { JobListings } from '../components/JobListings'
import { JobListingsSkeleton } from '../components/JobListingsSkeleton'
import { Pagination } from '../components/Pagination'
import { SearchFormSection } from '../components/SearchFormSection'
import { RESULTS_PER_PAGE } from '../constants/filters'
import { useJobSearch } from '../hooks/useJobSearch'
import buttonStyles from '../styles/button.module.css'
import styles from './Search.module.css'

function formatResultsSummary(total: number, currentPage: number, count: number): string {
  if (total === 0) return '0 ofertas encontradas'
  if (total === 1) return '1 oferta encontrada'
  if (total <= RESULTS_PER_PAGE) return `${total} ofertas encontradas`

  const start = (currentPage - 1) * RESULTS_PER_PAGE + 1
  const end = Math.min(start + count - 1, total)
  return `Mostrando ${start}–${end} de ${total} ofertas`
}

export default function SearchPage() {
  const [searchParams] = useSearchParams()
  const {
    text,
    filters,
    currentPage,
    jobs,
    total,
    totalPages,
    hasActiveSearch,
    isPageOutOfRange,
    loading,
    failed,
    retry,
    setText,
    setFilters,
    clearAll,
  } = useJobSearch()

  const isFirstLoad = loading && jobs.length === 0

  const title = loading
    ? 'Cargando... - DevJobs'
    : `Resultados: ${total}, Página ${currentPage} - DevJobs`

  const lastValidPageUrl = (() => {
    const params = new URLSearchParams(searchParams)
    if (totalPages > 1) params.set('page', String(totalPages))
    else params.delete('page')
    const query = params.toString()
    return query ? `/search?${query}` : '/search'
  })()

  return (
    <main id="main-content" tabIndex={-1}>
      <title>{title}</title>
      <meta
        name="description"
        content="Explora ofertas de empleo del sector tecnológico y filtra por tecnología, ubicación, modalidad y nivel de experiencia."
      />

      <SearchFormSection
        text={text}
        filters={filters}
        onTextChange={setText}
        onFiltersChange={setFilters}
        onReset={clearAll}
      />

      <section className={styles.section}>
        <header className={styles.resultsHeader}>
          <h2 className={styles.heading}>Resultados de búsqueda</h2>

          {!failed && !isFirstLoad && !isPageOutOfRange && (
            <p className={styles.summary} aria-live="polite" aria-atomic="true">
              {formatResultsSummary(total, currentPage, jobs.length)}
            </p>
          )}
        </header>

        {failed ? (
          <div className={styles.message} role="alert">
            <p>No se han podido cargar los empleos. Inténtalo de nuevo.</p>
            <button type="button" className={buttonStyles.secondary} onClick={retry}>
              Reintentar
            </button>
          </div>
        ) : isFirstLoad ? (
          <div className={styles.results}>
            <JobListingsSkeleton count={RESULTS_PER_PAGE} label="Buscando empleos..." />
          </div>
        ) : isPageOutOfRange ? (
          <div className={styles.message}>
            <p>
              La página {currentPage} está fuera de rango (hay {totalPages}{' '}
              {totalPages === 1 ? 'página' : 'páginas'}).
            </p>
            <Link to={lastValidPageUrl} className={styles.recoveryLink}>
              Ir a la página {totalPages}
            </Link>
          </div>
        ) : (
          <div className={styles.resultsFrame}>
            {loading && <div className={styles.progressBar} aria-hidden="true" />}
            <div className={loading ? styles.resultsLoading : styles.results} aria-busy={loading}>
              <JobListings jobs={jobs} onClearFilters={hasActiveSearch ? clearAll : undefined} />
            </div>
          </div>
        )}

        {!failed && !isPageOutOfRange && (
          <Pagination currentPage={currentPage} totalPages={totalPages} />
        )}
      </section>
    </main>
  )
}
