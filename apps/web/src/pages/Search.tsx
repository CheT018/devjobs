import { Link, useSearchParams } from 'react-router'
import { CopyLinkButton } from '../components/CopyLinkButton'
import { JobListings, type RelaxableCriterion } from '../components/JobListings'
import { JobListingsSkeleton } from '../components/JobListingsSkeleton'
import { Pagination } from '../components/Pagination'
import { SearchFormSection } from '../components/SearchFormSection'
import { StatusState } from '../components/StatusState'
import statusStyles from '../components/StatusState.module.css'
import {
  formatTechnologyLabel,
  getLabel,
  LEVEL_OPTIONS,
  MODALITY_OPTIONS,
  RESULTS_PER_PAGE,
} from '../constants/filters'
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
    setFilter,
    clearAll,
  } = useJobSearch()

  const isFirstLoad = loading && jobs.length === 0
  const resultsSummary =
    !failed && !isFirstLoad && !isPageOutOfRange
      ? formatResultsSummary(total, currentPage, jobs.length)
      : ''

  const criteriaLabels = [
    text ? `«${text}»` : '',
    filters.technology ? formatTechnologyLabel(filters.technology) : '',
    filters.location,
    filters.modality ? getLabel(MODALITY_OPTIONS, filters.modality) : '',
    filters.level ? getLabel(LEVEL_OPTIONS, filters.level) : '',
  ].filter(Boolean)

  const pageSuffix = currentPage > 1 ? `, Página ${currentPage}` : ''
  const title = loading
    ? 'Cargando... - DevJobs'
    : criteriaLabels.length > 0
      ? `${criteriaLabels.join(' · ')} (${total})${pageSuffix} - DevJobs`
      : `Empleos (${total})${pageSuffix} - DevJobs`

  const activeCriteria: RelaxableCriterion[] = []
  if (text) activeCriteria.push({ key: 'text', label: `«${text}»`, onRemove: () => setText('') })
  if (filters.technology) {
    activeCriteria.push({
      key: 'technology',
      label: formatTechnologyLabel(filters.technology),
      onRemove: () => setFilter('technology', ''),
    })
  }
  if (filters.location) {
    activeCriteria.push({
      key: 'location',
      label: filters.location,
      onRemove: () => setFilter('location', ''),
    })
  }
  if (filters.modality) {
    activeCriteria.push({
      key: 'modality',
      label: getLabel(MODALITY_OPTIONS, filters.modality),
      onRemove: () => setFilter('modality', ''),
    })
  }
  if (filters.level) {
    activeCriteria.push({
      key: 'level',
      label: getLabel(LEVEL_OPTIONS, filters.level),
      onRemove: () => setFilter('level', ''),
    })
  }

  const hasOnlyText = Boolean(
    text && !filters.technology && !filters.location && !filters.modality && !filters.level,
  )
  const clearLabel = hasOnlyText ? 'Limpiar búsqueda' : 'Limpiar todo'
  const isRemoteCityConflict = Boolean(
    filters.modality === 'remote' &&
      filters.location &&
      filters.location.trim().toLowerCase() !== 'remoto',
  )
  const emptyDescription = isRemoteCityConflict
    ? 'Las ofertas remotas del catálogo no están asociadas a una ciudad fija. Quita «Ubicación» o «Modalidad: Remoto» para ver resultados.'
    : undefined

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
        onFilterChange={setFilter}
        onReset={clearAll}
      />

      <section id="search-results" className={styles.section}>
        <header className={styles.resultsHeader}>
          <div className={styles.resultsMeta}>
            <h2 className={styles.heading}>Resultados de búsqueda</h2>

            <p className={styles.summary} aria-live="polite" aria-atomic="true">
              {resultsSummary}
            </p>
          </div>

          <CopyLinkButton compactOnMobile />
        </header>

        {failed ? (
          <StatusState
            role="alert"
            description="No se han podido cargar los empleos. Inténtalo de nuevo."
            actions={
              <button type="button" className={buttonStyles.secondary} onClick={retry}>
                Reintentar
              </button>
            }
          />
        ) : isFirstLoad ? (
          <div className={styles.results}>
            <JobListingsSkeleton count={RESULTS_PER_PAGE} label="Buscando empleos..." />
          </div>
        ) : isPageOutOfRange ? (
          <StatusState
            description={`La página ${currentPage} está fuera de rango (hay ${totalPages} ${totalPages === 1 ? 'página' : 'páginas'}).`}
            actions={
              <Link to={lastValidPageUrl} className={statusStyles.tonalLink}>
                Ir a la página {totalPages}
              </Link>
            }
          />
        ) : (
          <div className={styles.resultsFrame}>
            {loading && <div className={styles.progressBar} aria-hidden="true" />}
            <div className={loading ? styles.resultsLoading : styles.results} aria-busy={loading}>
              <JobListings
                jobs={jobs}
                activeCriteria={activeCriteria.length > 1 ? activeCriteria : []}
                emptyDescription={emptyDescription}
                clearLabel={clearLabel}
                onClearFilters={hasActiveSearch ? clearAll : undefined}
              />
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
